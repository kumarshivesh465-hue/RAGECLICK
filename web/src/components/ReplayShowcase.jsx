import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAutoAnimate } from '@formkit/auto-animate/react';
import BlurFade from './BlurFade.jsx';
import { computeResilienceScore, gradeTone } from '../utils/scoring.js';
import { downloadHtmlReport, downloadMarkdownReport } from '../utils/exportReport.js';
import {
  Play,
  Pause,
  Copy,
  Check,
  Download,
  FileText,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Terminal,
  RotateCcw,
  ShieldCheck,
  ArrowRight,
  Zap
} from 'lucide-react';

/**
 * Animated simulated replay canvas used whenever a real Playwright WebM video
 * isn't attached yet (so recruiters on static hosts still experience a vivid
 * frame-accurate chaos replay with playhead + red failure pins).
 */
function SimulatedAttackScreen({ attack, progress }) {
  const pct = Math.min(Math.max(progress, 0), 1);
  const clicked = pct > 0.3;
  const failed = pct > 0.52;

  return (
    <div className="relative flex h-full w-full flex-col justify-between overflow-hidden rounded-2xl border border-white/10 bg-[#07070b] p-5">
      <div className="flex items-center justify-between border-b border-white/10 pb-3">
        <div className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-red-500/80" />
          <span className="h-2.5 w-2.5 rounded-full bg-amber-500/80" />
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-500/80" />
          <span className="ml-2 rounded-md bg-white/5 px-2.5 py-0.5 font-mono text-[10px] text-zinc-400">
            novacart-demo.local/{attack.id === 'inputFuzz' ? 'profile' : attack.id === 'sessionExpiry' ? 'billing' : 'checkout'}
          </span>
        </div>
        <span className="font-mono text-[10px] text-violet-300">Chromium · 1280×720</span>
      </div>

      <div className="relative flex flex-1 flex-col items-center justify-center py-4">
        <div className="w-full max-w-sm rounded-2xl border border-white/10 bg-[#0e0e14] p-5 text-center">
          <div className="font-mono text-xs text-violet-300">{attack.title}</div>
          <p className="mt-2 text-xs text-zinc-300">{attack.actual}</p>
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-white/10 pt-2.5 font-mono text-[10px] text-zinc-500">
        <span>Target: {attack.target}</span>
        <span className={failed ? 'text-red-400' : 'text-zinc-400'}>
          {failed ? 'FAILURE PINNED' : 'OBSERVING…'}
        </span>
      </div>
    </div>
  );
}

const TIER_TABS = [
  { key: 'good', label: 'VaultPay', tag: 'GOOD', icon: ShieldCheck, accent: 'emerald' },
  { key: 'medium', label: 'SwiftBill', tag: 'MEDIUM', icon: Zap, accent: 'amber' },
  { key: 'novacart', label: 'NovaCart', tag: 'VERY BAD', icon: XCircle, accent: 'red' }
];

const PROOF_IDS = [
  { id: 'doubleClick', label: 'Double-Click Pay' },
  { id: 'networkDrop', label: 'Offline Drop' },
  { id: 'sessionExpiry', label: 'Session Expiry (401)' },
  { id: 'inputFuzz', label: 'Unicode / RTL Fuzz' }
];

export default function ReplayShowcase({
  report,
  activeTier = 'novacart',
  onSelectTier,
  hasLiveReport = false,
  tierReports = {},
  onOpenAudit
}) {
  const results = report?.results || [];
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [currentTime, setCurrentTime] = useState(0);
  const [mediaDuration, setMediaDuration] = useState(null);
  const [copied, setCopied] = useState(false);
  const [viewMode, setViewMode] = useState('replay'); // 'replay' | 'prompt'
  const videoRef = useRef(null);
  const [attackListRef] = useAutoAnimate({ duration: 240 });
  const [eventLogRef] = useAutoAnimate({ duration: 260 });

  useEffect(() => {
    setSelectedIdx(0);
  }, [activeTier, report?.id]);

  const attack = results[selectedIdx] || results[0];
  const fallbackDuration = attack?.durationSec || 4.2;
  const duration = Math.max(mediaDuration || 0, fallbackDuration);

  useEffect(() => {
    setCurrentTime(0);
    setMediaDuration(null);
    setPlaying(true);
    setCopied(false);
  }, [selectedIdx, report]);

  useEffect(() => {
    if (!playing || attack?.videoUrl) return;
    const id = setInterval(() => {
      setCurrentTime((t) => {
        const next = t + 0.06;
        return next >= duration ? 0 : next;
      });
    }, 60);
    return () => clearInterval(id);
  }, [playing, duration, attack?.videoUrl]);

  if (!attack) return null;

  const formatTime = (sec) => {
    const safe = Number.isFinite(sec) && sec > 0 ? sec : 0;
    const mins = Math.floor(safe / 60);
    const rem = safe % 60;
    return `${String(mins).padStart(2, '0')}:${rem < 10 ? '0' : ''}${rem.toFixed(1)}`;
  };

  const progress = Math.min(Math.max(duration > 0 ? currentTime / duration : 0, 0), 1);
  const summary = computeResilienceScore(results);
  const tone = gradeTone(summary.grade);

  const handleCopyPrompt = async () => {
    await navigator.clipboard.writeText(attack.fixPrompt || '');
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const statusBadge = (status) => {
    if (status === 'fail') {
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-red-500/15 px-2.5 py-0.5 font-mono text-[10px] font-medium text-red-300 ring-1 ring-red-500/30">
          <XCircle className="h-3 w-3" /> FAIL
        </span>
      );
    }
    if (status === 'warn') {
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2.5 py-0.5 font-mono text-[10px] font-medium text-amber-300 ring-1 ring-amber-500/30">
          <AlertTriangle className="h-3 w-3" /> WARN
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 font-mono text-[10px] font-medium text-emerald-300 ring-1 ring-emerald-500/30">
        <CheckCircle2 className="h-3 w-3" /> PASS
      </span>
    );
  };

  const statusDot = (status) =>
    status === 'fail'
      ? 'bg-red-400'
      : status === 'warn'
      ? 'bg-amber-400'
      : 'bg-emerald-400';

  const brokenReport = tierReports.novacart;
  const goodReport = tierReports.good;
  const brokenScore = brokenReport ? computeResilienceScore(brokenReport.results) : null;
  const goodScore = goodReport ? computeResilienceScore(goodReport.results) : null;

  return (
    <section id="showcase" className="relative bg-black py-28">
      <div className="section-shell">
        <BlurFade className="mb-8 text-center" yOffset={36}>
          <span className="section-pill">Black-Box Replay Studio</span>
          <h2 className="mt-5 text-3xl font-medium tracking-[-0.03em] sm:text-5xl">
            <span className="text-zinc-500">Explore the</span>{' '}
            <span className="text-white">RAGECLICK Replay Studio</span>
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-base text-zinc-400">
            Compare all 3 real Playwright demo audits below — zero server required — or inspect your own live run.
            Target: <span className="font-mono text-zinc-100">{report.url}</span>
          </p>
        </BlurFade>

        {/* 3-Tier Recorded Showcase Switcher (GOOD / MEDIUM / VERY BAD + optional Live Run) */}
        {onSelectTier && (
          <div className="mb-6 flex flex-wrap items-center justify-center gap-2.5">
            {TIER_TABS.map((t) => {
              const Icon = t.icon;
              const active = activeTier === t.key;
              const tr = tierReports[t.key];
              const sc = tr ? computeResilienceScore(tr.results) : null;
              const activeRing =
                t.accent === 'emerald'
                  ? 'border-emerald-400/70 bg-emerald-500/15 text-emerald-200'
                  : t.accent === 'amber'
                  ? 'border-amber-400/70 bg-amber-500/15 text-amber-200'
                  : 'border-red-400/70 bg-red-500/15 text-red-200';
              return (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => onSelectTier(t.key)}
                  className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-medium transition sm:text-sm ${
                    active
                      ? activeRing
                      : 'border-white/12 bg-white/[0.03] text-zinc-400 hover:border-white/25 hover:text-white'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{t.label}</span>
                  <span className="font-mono text-[10px] opacity-80">
                    {sc ? `${sc.grade} · ${sc.score}` : t.tag}
                  </span>
                </button>
              );
            })}
            {hasLiveReport && (
              <button
                type="button"
                onClick={() => onSelectTier('live')}
                className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-medium transition sm:text-sm ${
                  activeTier === 'live'
                    ? 'border-violet-400/80 bg-violet-500/20 text-violet-100'
                    : 'border-white/12 bg-white/[0.03] text-zinc-400 hover:border-white/25 hover:text-white'
                }`}
              >
                <Terminal className="h-3.5 w-3.5" />
                <span>Live Audit</span>
              </button>
            )}
          </div>
        )}

        {/* Resilience Score & Grade Verdict Strip */}
        <motion.div
          initial={{ opacity: 0, y: 28, scale: 0.98 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: false, amount: 0.25 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className={`mb-10 flex flex-wrap items-center justify-between gap-5 rounded-2xl border px-6 py-5 sm:px-8 ${tone.banner}`}
        >
          <div className="flex items-center gap-4">
            <div
              data-testid="resilience-grade"
              className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border font-mono text-3xl font-extrabold ${tone.badge}`}
            >
              {summary.grade}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="font-mono text-base font-bold tracking-wider sm:text-lg">
                  {summary.label}
                </span>
                <span className="rounded-full border border-white/15 bg-black/40 px-2.5 py-0.5 font-mono text-xs text-white">
                  {summary.score}/100
                </span>
              </div>
              <div className="mt-1.5 flex items-center gap-3">
                <div className="h-1.5 w-36 overflow-hidden rounded-full bg-black/40 sm:w-48">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${tone.bar}`}
                    style={{ width: `${summary.score}%` }}
                  />
                </div>
                {summary.capReason && (
                  <span className="font-mono text-[11px] opacity-85">{summary.capReason}</span>
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-5 font-mono text-sm">
            <span className="text-emerald-300">PASS: {summary.passes}</span>
            <span className="text-amber-300">WARN: {summary.warns}</span>
            <span className="text-red-300">FAIL: {summary.fails}</span>
            <button
              type="button"
              onClick={() => downloadHtmlReport(report)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/25 bg-white px-3.5 py-2 text-xs font-semibold text-black transition hover:bg-zinc-200"
            >
              <FileText className="h-3.5 w-3.5" />
              Export Report (.html)
            </button>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 50, scale: 0.97 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: false, amount: 0.12 }}
          transition={{ duration: 0.65, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
          className="grid items-start gap-8 lg:grid-cols-12"
        >
          {/* Left vertical tick-ruler progress indicator */}
          <div className="hidden flex-col items-center gap-3 pt-4 lg:col-span-1 lg:flex">
            {Array.from({ length: 18 }).map((_, i) => {
              const targetIdx = Math.floor((i / 18) * results.length);
              const isDot = i === Math.floor((selectedIdx / Math.max(results.length - 1, 1)) * 17);
              return (
                <button
                  key={i}
                  onClick={() => setSelectedIdx(Math.min(targetIdx, results.length - 1))}
                  className={`transition-all ${
                    isDot
                      ? 'h-2.5 w-2.5 rounded-full bg-white shadow-[0_0_12px_rgba(255,255,255,0.9)]'
                      : 'h-px w-3 bg-white/25 hover:bg-violet-400'
                  }`}
                  aria-label={`Jump to attack ${targetIdx + 1}`}
                />
              );
            })}
          </div>

          {/* Center-Left: Glowing Pedestal Replay Player */}
          <div className="lg:col-span-6">
            <div className="relative rounded-3xl border border-white/10 bg-[#0b0b10] p-4 shadow-[0_40px_120px_-20px_rgba(124,58,237,0.35)]">
              <div
                className="pointer-events-none absolute -bottom-16 left-1/2 h-32 w-4/5 -translate-x-1/2"
                style={{
                  background:
                    'radial-gradient(ellipse at center, rgba(139,92,246,0.34) 0%, rgba(0,0,0,0) 72%)'
                }}
              />

              <div className="relative aspect-video w-full overflow-hidden rounded-2xl bg-black">
                {attack.videoUrl ? (
                  <video
                    ref={videoRef}
                    key={attack.videoUrl}
                    src={attack.videoUrl}
                    controls
                    autoPlay
                    loop
                    muted
                    playsInline
                    onLoadedMetadata={(e) => {
                      const d = e.currentTarget.duration;
                      if (Number.isFinite(d) && d > 0) setMediaDuration(d);
                    }}
                    onDurationChange={(e) => {
                      const d = e.currentTarget.duration;
                      if (Number.isFinite(d) && d > 0) setMediaDuration(d);
                    }}
                    onTimeUpdate={(e) => {
                      const t = e.currentTarget.currentTime;
                      setCurrentTime(t);
                      const d = e.currentTarget.duration;
                      if (Number.isFinite(d) && d > 0 && d !== mediaDuration) {
                        setMediaDuration(d);
                      }
                    }}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <SimulatedAttackScreen attack={attack} progress={progress} />
                )}
              </div>

              {/* Custom Timeline Scrubber with Failure Pins */}
              <div className="mt-4 rounded-2xl border border-white/10 bg-black/70 px-4 py-3">
                <div className="mb-2 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        if (attack.videoUrl && videoRef.current) {
                          if (videoRef.current.paused) videoRef.current.play();
                          else videoRef.current.pause();
                        }
                        setPlaying((p) => !p);
                      }}
                      className="flex h-7 w-7 items-center justify-center rounded-full bg-white text-black transition hover:bg-zinc-200"
                      aria-label={playing ? 'Pause' : 'Play'}
                    >
                      {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="ml-0.5 h-3.5 w-3.5" />}
                    </button>
                    <button
                      onClick={() => {
                        setCurrentTime(0);
                        if (videoRef.current) videoRef.current.currentTime = 0;
                      }}
                      className="flex h-7 w-7 items-center justify-center rounded-full border border-white/15 text-zinc-300 hover:bg-white/10"
                      aria-label="Restart"
                    >
                      <RotateCcw className="h-3 w-3" />
                    </button>
                    <span className="ml-1 font-mono text-[11px] text-zinc-300">
                      {formatTime(currentTime)} / {formatTime(duration)}
                    </span>
                  </div>
                  <span className="font-mono text-[10px] text-zinc-500">
                    {attack.failureTimestamps?.length || 0} failure pin(s)
                  </span>
                </div>

                <div
                  className="relative h-2 w-full cursor-pointer rounded-full bg-white/10"
                  onClick={(e) => {
                    const rect = e.currentTarget.getBoundingClientRect();
                    const pct = Math.min(Math.max((e.clientX - rect.left) / rect.width, 0), 1);
                    setCurrentTime(pct * duration);
                    if (videoRef.current) videoRef.current.currentTime = pct * duration;
                  }}
                >
                  <div className="h-full w-full overflow-hidden rounded-full">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-violet-500 to-fuchsia-300"
                      style={{ width: `${Math.min(progress * 100, 100)}%` }}
                    />
                  </div>
                  {(attack.failureTimestamps || []).map((ft, idx) => (
                    <span
                      key={idx}
                      style={{ left: `${Math.min(Math.max((ft / duration) * 100, 2), 98)}%` }}
                      title={`Failure at ${ft}s`}
                      className={`absolute top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-black ${
                        attack.status === 'warn'
                          ? 'bg-amber-400 shadow-[0_0_12px_#fbbf24]'
                          : 'bg-red-500 shadow-[0_0_12px_#ef4444]'
                      }`}
                    />
                  ))}
                </div>
              </div>

              {/* Attack Selector Strip (all 11 attacks with status dots) */}
              <div ref={attackListRef} className="mt-4 flex flex-wrap gap-2">
                {results.map((r, i) => (
                  <button
                    key={r.id}
                    onClick={() => setSelectedIdx(i)}
                    className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 font-mono text-[11px] transition ${
                      i === selectedIdx
                        ? 'border-violet-400/70 bg-violet-500/20 text-white'
                        : 'border-white/10 bg-white/[0.03] text-zinc-400 hover:border-white/25 hover:text-white'
                    }`}
                  >
                    <span className={`h-1.5 w-1.5 rounded-full ${statusDot(r.status)}`} />
                    {r.title}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right: Diagnostic Card + Fix Prompt Switcher */}
          <div className="min-w-0 lg:col-span-5">
            <AnimatePresence mode="wait">
              <motion.div
                key={`${activeTier}-${attack.id}`}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.25 }}
                className="obsidian-card min-w-0 p-5 sm:p-7"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    {statusBadge(attack.status)}
                    <span className="rounded-full border border-white/10 px-2.5 py-0.5 font-mono text-[10px] uppercase text-zinc-400">
                      {attack.severity}
                    </span>
                  </div>

                  <div className="inline-flex rounded-lg border border-white/10 bg-black/50 p-0.5 text-[11px]">
                    <button
                      onClick={() => setViewMode('replay')}
                      className={`rounded-md px-2.5 py-1 transition ${
                        viewMode === 'replay' ? 'bg-white font-medium text-black' : 'text-zinc-400'
                      }`}
                    >
                      Timeline
                    </button>
                    <button
                      onClick={() => setViewMode('prompt')}
                      className={`rounded-md px-2.5 py-1 transition ${
                        viewMode === 'prompt' ? 'bg-white font-medium text-black' : 'text-zinc-400'
                      }`}
                    >
                      Fix Prompt
                    </button>
                  </div>
                </div>

                <h3 className="mt-4 text-2xl font-medium tracking-tight text-white">
                  {attack.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-zinc-300">{attack.actual}</p>
                <p className="mt-2 text-xs text-zinc-500">
                  <span className="font-medium text-zinc-400">Expected:</span> {attack.expected}
                </p>

                {viewMode === 'replay' ? (
                  <div className="mt-5 space-y-2 rounded-2xl border border-white/10 bg-black/50 p-4">
                    <div className="mb-2 flex items-center justify-between font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                      <span>Synchronized Events</span>
                      <span>Network / Console</span>
                    </div>
                    <div ref={eventLogRef} className="space-y-2">
                      {(attack.events || []).map((ev, i) => {
                        const activeEv = currentTime >= ev.t - 0.15;
                        return (
                          <div
                            key={`${attack.id}-${ev.t}-${ev.label}-${i}`}
                            className={`flex items-start gap-3 rounded-lg px-2.5 py-1.5 font-mono text-[11px] transition ${
                              ev.status === 'fail'
                                ? 'bg-red-500/12 text-red-200 ring-1 ring-red-500/30'
                                : activeEv
                                ? 'bg-white/[0.04] text-zinc-200'
                                : 'text-zinc-500'
                            }`}
                          >
                            <span className="shrink-0 text-zinc-500">{formatTime(ev.t)}</span>
                            <div className="min-w-0">
                              <div>{ev.label}</div>
                              {ev.detail && (
                                <div className="truncate text-[10px] text-zinc-500">{ev.detail}</div>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ) : (
                  <div className="mt-5 min-w-0 overflow-hidden rounded-2xl border border-violet-500/30 bg-black/70 p-4">
                    <div className="mb-2 flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-violet-300">
                      <Terminal className="h-3 w-3 shrink-0" /> Ready for Coding Agent
                    </div>
                    <pre className="max-h-56 overflow-x-auto overflow-y-auto whitespace-pre-wrap break-words font-mono text-[11px] leading-relaxed text-zinc-200">
                      {attack.fixPrompt}
                    </pre>
                  </div>
                )}

                <div className="mt-6 flex flex-wrap gap-2.5">
                  <button
                    onClick={handleCopyPrompt}
                    className="inline-flex min-w-[140px] flex-1 items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 text-xs font-semibold text-black transition hover:bg-zinc-200"
                  >
                    {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                    {copied ? 'Copied!' : 'Copy Fix Prompt'}
                  </button>
                  <button
                    onClick={() => downloadMarkdownReport(report)}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.04] px-3.5 py-2.5 text-xs font-medium text-white transition hover:bg-white/10"
                  >
                    <Download className="h-3.5 w-3.5" />
                    .md
                  </button>
                  <button
                    onClick={() => downloadHtmlReport(report)}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-violet-400/35 bg-violet-500/12 px-3.5 py-2.5 text-xs font-medium text-violet-200 transition hover:bg-violet-500/20"
                  >
                    <FileText className="h-3.5 w-3.5" />
                    .html
                  </button>
                </div>

                <button
                  onClick={onOpenAudit}
                  className="mt-3 w-full rounded-xl border border-dashed border-violet-500/30 py-2 text-center text-xs text-violet-300 transition hover:bg-violet-500/10"
                >
                  Run this audit live against your own URL →
                </button>
              </motion.div>
            </AnimatePresence>
          </div>
        </motion.div>

        {/* Before -> After Fix Proof Comparison Card */}
        {brokenReport && goodReport && (
          <motion.div
            initial={{ opacity: 0, y: 36 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: false, amount: 0.15 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="obsidian-card mt-12 p-6 sm:p-8"
          >
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
              <div>
                <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-violet-300">
                  Verified Fix Proof
                </span>
                <h3 className="mt-1 text-2xl font-medium tracking-tight text-white">
                  Before &amp; After: NovaCart → VaultPay
                </h3>
                <p className="mt-1 text-sm text-zinc-400">
                  Real Playwright evidence captured against the broken and hardened checkout apps.
                </p>
              </div>
              <div className="inline-flex items-center gap-3 rounded-2xl border border-white/12 bg-black/50 px-5 py-3 font-mono text-sm">
                <span className="text-red-300">
                  {brokenScore.grade} ({brokenScore.score})
                </span>
                <ArrowRight className="h-4 w-4 text-zinc-500" />
                <span className="font-bold text-emerald-300">
                  {goodScore.grade} ({goodScore.score})
                </span>
              </div>
            </div>

            <div className="mt-6 grid gap-3 md:grid-cols-2">
              {PROOF_IDS.map((item) => {
                const before = brokenReport.results.find((r) => r.id === item.id);
                const after = goodReport.results.find((r) => r.id === item.id);
                if (!before || !after) return null;
                return (
                  <div
                    key={item.id}
                    className="rounded-2xl border border-white/10 bg-black/45 p-4"
                  >
                    <div className="mb-3 flex items-center justify-between">
                      <span className="text-sm font-medium text-white">{item.label}</span>
                      <div className="flex items-center gap-1.5 font-mono text-[10px]">
                        <span className="rounded bg-red-500/15 px-2 py-0.5 text-red-300">
                          {before.status.toUpperCase()}
                        </span>
                        <ArrowRight className="h-3 w-3 text-zinc-600" />
                        <span className="rounded bg-emerald-500/15 px-2 py-0.5 text-emerald-300">
                          {after.status.toUpperCase()}
                        </span>
                      </div>
                    </div>
                    <div className="grid gap-2 text-xs sm:grid-cols-2">
                      <div className="rounded-xl border border-red-500/25 bg-red-500/[0.06] p-2.5">
                        <div className="font-mono text-[10px] uppercase text-red-300">Before · NovaCart</div>
                        <div className="mt-1 leading-relaxed text-zinc-300">{before.evidenceSummary}</div>
                      </div>
                      <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/[0.06] p-2.5">
                        <div className="font-mono text-[10px] uppercase text-emerald-300">After · VaultPay</div>
                        <div className="mt-1 leading-relaxed text-zinc-300">{after.evidenceSummary}</div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.div>
        )}
      </div>
    </section>
  );
}
