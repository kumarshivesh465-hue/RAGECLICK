import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAutoAnimate } from '@formkit/auto-animate/react';
import BlurFade from './BlurFade.jsx';
import {
  Play,
  Pause,
  Copy,
  Check,
  Download,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Terminal,
  RotateCcw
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
      {/* Mock browser chrome */}
      <div className="flex items-center justify-between border-b border-white/10 pb-3">
        <div className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-red-500/80" />
          <span className="h-2.5 w-2.5 rounded-full bg-amber-500/80" />
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-500/80" />
          <span className="ml-2 rounded-md bg-white/5 px-2.5 py-0.5 font-mono text-[10px] text-zinc-400">
            novacart-demo.local/{attack.id === 'inputFuzz' ? 'profile' : attack.id === 'sessionExpiry' ? 'billing' : 'checkout'}
          </span>
        </div>
        <span className="font-mono text-[10px] text-violet-300">
          Chromium · 1280×720
        </span>
      </div>

      {/* Interactive animated state per attack */}
      <div className="relative flex flex-1 flex-col items-center justify-center py-4">
        {attack.id === 'doubleClick' && (
          <div className="w-full max-w-sm rounded-2xl border border-white/10 bg-[#0e0e14] p-5">
            <div className="flex justify-between text-xs text-zinc-400">
              <span>NovaCart Pro Annual</span>
              <span className="font-mono text-white">₹999</span>
            </div>
            <motion.div
              animate={clicked && !failed ? { scale: [1, 0.94, 1, 0.94, 1] } : { scale: 1 }}
              transition={{ duration: 0.45 }}
              className="mt-4 rounded-xl bg-white py-2.5 text-center text-xs font-semibold text-black"
            >
              {clicked ? 'Processing Payment… (NOT DISABLED)' : 'Pay ₹999'}
            </motion.div>
            <div className="mt-3 space-y-1.5 font-mono text-[10px]">
              {clicked && (
                <div className="flex justify-between rounded bg-white/5 px-2 py-1 text-zinc-300">
                  <span>POST /api/orders</span>
                  <span className="text-emerald-400">200 OK · ₹999</span>
                </div>
              )}
              {failed && (
                <>
                  <div className="flex justify-between rounded border border-red-500/40 bg-red-500/15 px-2 py-1 text-red-200">
                    <span>POST /api/orders (#2 DUP)</span>
                    <span className="text-red-400">200 OK · ₹999</span>
                  </div>
                  <div className="flex justify-between rounded border border-red-500/40 bg-red-500/15 px-2 py-1 text-red-200">
                    <span>POST /api/orders (#3 DUP)</span>
                    <span className="text-red-400">200 OK · ₹999</span>
                  </div>
                </>
              )}
            </div>
          </div>
        )}

        {attack.id === 'networkDrop' && (
          <div className="w-full max-w-sm rounded-2xl border border-white/10 bg-[#0e0e14] p-5 text-center">
            <div
              className={`mx-auto mb-3 inline-flex rounded-full px-3 py-1 font-mono text-[10px] ${
                clicked ? 'bg-red-500/20 text-red-300 ring-1 ring-red-500/40' : 'bg-emerald-500/15 text-emerald-300'
              }`}
            >
              {clicked ? 'CDP NETWORK: OFFLINE' : 'CDP NETWORK: ONLINE'}
            </div>
            <div className="mx-auto my-3 h-7 w-7 animate-spin rounded-full border-2 border-violet-400 border-t-transparent" />
            <p className="text-xs text-zinc-300">Processing Payment…</p>
            {failed && (
              <p className="mt-3 rounded-lg border border-red-500/40 bg-red-500/15 p-2 font-mono text-[10px] text-red-200">
                TypeError: Failed to fetch · Spinner frozen forever
              </p>
            )}
          </div>
        )}

        {attack.id === 'sessionExpiry' && (
          <div className="w-full max-w-sm rounded-2xl border border-white/10 bg-[#0e0e14] p-5">
            <div className="mb-3 font-mono text-[10px] text-amber-300">
              {clicked ? 'localStorage.novacart_token → CLEARED' : 'Session token active'}
            </div>
            <div className="rounded-lg border border-white/10 bg-black/50 p-2.5 text-xs text-zinc-300">
              Acme Labs · 42 Indiranagar Rd
            </div>
            {failed && (
              <div className="mt-3 rounded-lg border border-red-500/40 bg-red-500/15 p-2.5 font-mono text-[10px] text-red-200">
                HTTP 401 Unauthorized — Silent fail, no re-login prompt
              </div>
            )}
          </div>
        )}

        {attack.id === 'backMidSubmit' && (
          <div className="w-full max-w-sm rounded-2xl border border-white/10 bg-[#0e0e14] p-5 text-center">
            <p className="font-mono text-[10px] text-violet-300">
              {!clicked ? 'POST /api/orders in-flight (650ms)' : !failed ? 'history.back() → history.forward()' : 'WARNING: Form unlocked again'}
            </p>
            <div className="mt-4 rounded-xl border border-amber-500/30 bg-amber-500/10 py-2.5 text-xs font-medium text-amber-200">
              {failed ? 'Stale Submit Button Still Active' : 'Navigating mid-request…'}
            </div>
          </div>
        )}

        {attack.id === 'inputFuzz' && (
          <div className="w-full max-w-sm overflow-hidden rounded-2xl border border-white/10 bg-[#0e0e14] p-5">
            <p className="mb-2 font-mono text-[10px] text-zinc-400">Live Public Profile Card</p>
            <div
              className={`rounded-xl border p-3 font-mono text-[11px] transition-all ${
                failed
                  ? 'border-red-500/50 bg-red-500/10 text-red-200'
                  : 'border-white/10 bg-black/50 text-zinc-200'
              }`}
            >
              <div className="whitespace-nowrap">
                {clicked
                  ? 'Aarav🚀🔥_Aarav🚀🔥_SuperLongUnbrokenIdentifierWithZeroSpaces_O\'Brien_<script>...'
                  : 'Aarav Mehta · aarav@acmelabs.in'}
              </div>
            </div>
            {failed && (
              <p className="mt-3 font-mono text-[10px] text-red-400">
                OVERFLOW DETECTED: scrollWidth (+680px) &gt; clientWidth
              </p>
            )}
          </div>
        )}

        {/* Simulated animated cursor */}
        <motion.div
          animate={{
            x: clicked ? [0, 12, -8, 6, 0] : -60,
            y: clicked ? [0, -6, 4, 0] : 25
          }}
          transition={{ duration: 0.6 }}
          className="pointer-events-none absolute right-14 top-1/2 flex items-center gap-1"
        >
          <span className="h-3 w-3 rounded-full bg-violet-400 shadow-[0_0_16px_#a78bfa]" />
          <span className="rounded bg-violet-500/90 px-1.5 py-0.5 font-mono text-[9px] font-semibold text-white">
            BOT
          </span>
        </motion.div>
      </div>

      {/* Bottom status strip */}
      <div className="flex items-center justify-between border-t border-white/10 pt-2.5 font-mono text-[10px] text-zinc-500">
        <span>Target: {attack.target}</span>
        <span className={failed ? 'text-red-400' : 'text-zinc-400'}>
          {failed ? 'FAILURE PINNED' : 'OBSERVING…'}
        </span>
      </div>
    </div>
  );
}

export default function ReplayShowcase({ report, onOpenAudit }) {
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

  const attack = results[selectedIdx] || results[0];
  const fallbackDuration = attack?.durationSec || 4.2;
  const duration = Math.max(mediaDuration || 0, fallbackDuration);

  useEffect(() => {
    setCurrentTime(0);
    setMediaDuration(null);
    setPlaying(true);
    setCopied(false);
  }, [selectedIdx, report]);

  // Smooth simulated playhead when no real video element is driving time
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

  const handleCopyPrompt = async () => {
    await navigator.clipboard.writeText(attack.fixPrompt || '');
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleExportMarkdown = () => {
    const md = [
      `# RAGECLICK Chaos Audit Report`,
      `- Target: ${report.url}`,
      `- Generated: ${report.createdAt}`,
      ``,
      ...results.map(
        (r) =>
          `## [${r.status.toUpperCase()}] ${r.title} (${r.severity})\n- **Actual:** ${r.actual}\n- **Expected:** ${r.expected}\n- **Evidence:** ${r.evidenceSummary}\n\n\`\`\`\n${r.fixPrompt}\n\`\`\`\n`
      )
    ].join('\n');
    const blob = new Blob([md], { type: 'text/markdown' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `rageclick-report.md`;
    a.click();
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

  return (
    <section id="showcase" className="relative bg-black py-28">
      <div className="section-shell">
        <BlurFade className="mb-10 text-center" yOffset={36}>
          <span className="section-pill">Black-Box Replay Studio</span>
          <h2 className="mt-5 text-3xl font-medium tracking-[-0.03em] sm:text-5xl">
            <span className="text-zinc-500">Explore the</span>{' '}
            <span className="text-white">RAGECLICK Replay Studio</span>
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-base text-zinc-400">
            Audit report on <span className="font-mono text-zinc-100">{report.url}</span>.
            Click any attack below to inspect exact failure timestamps &amp; copy the fix prompt.
          </p>
        </BlurFade>

        {/* Big Clear Audit Verdict Strip (GOOD / NEEDS FIXES / CRITICAL) */}
        {(() => {
          const fails = results.filter((r) => r.status === 'fail').length;
          const warns = results.filter((r) => r.status === 'warn').length;
          const passes = results.filter((r) => r.status === 'pass').length;
          const verdict =
            fails === 0 && warns === 0
              ? { label: 'GOOD · PRODUCTION READY', tone: 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300' }
              : fails <= 2 && fails > 0
              ? { label: 'NEEDS WORK · MODERATE RISK', tone: 'border-amber-500/40 bg-amber-500/10 text-amber-300' }
              : fails > 2
              ? { label: 'VERY BAD · CRITICAL ISSUES', tone: 'border-red-500/40 bg-red-500/10 text-red-300' }
              : { label: 'MINOR WARNINGS', tone: 'border-amber-500/40 bg-amber-500/10 text-amber-300' };
          return (
            <motion.div
              initial={{ opacity: 0, y: 32, scale: 0.97 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: false, amount: 0.25 }}
              transition={{ duration: 0.55, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
              className={`mb-10 flex flex-wrap items-center justify-between gap-4 rounded-2xl border px-7 py-5 ${verdict.tone}`}
            >
              <div className="font-mono text-base font-bold tracking-wider sm:text-lg">
                {verdict.label}
              </div>
              <div className="flex flex-wrap items-center gap-6 font-mono text-sm">
                <span className="text-emerald-300">PASS: {passes}</span>
                <span className="text-amber-300">WARN: {warns}</span>
                <span className="text-red-300">FAIL: {fails}</span>
              </div>
            </motion.div>
          );
        })()}

        <motion.div
          initial={{ opacity: 0, y: 60, scale: 0.96 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: false, amount: 0.12 }}
          transition={{ duration: 0.7, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
          className="grid items-start gap-8 lg:grid-cols-12"
        >
          {/* Left vertical tick-ruler progress indicator (exact WORLD3 motif) */}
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
              {/* Zero-cost violet under-glow pedestal */}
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

              {/* Custom Timeline Scrubber with Red/Amber Failure Pins */}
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
                      {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5 ml-0.5" />}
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
                  {/* Failure Pin Markers */}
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

              {/* Attack Selector Strip (AutoAnimate) */}
              <div ref={attackListRef} className="mt-4 flex flex-wrap gap-2">
                {results.map((r, i) => (
                  <button
                    key={r.id}
                    onClick={() => setSelectedIdx(i)}
                    className={`rounded-xl border px-3 py-1.5 font-mono text-[11px] transition ${
                      i === selectedIdx
                        ? 'border-violet-400/70 bg-violet-500/20 text-white'
                        : 'border-white/10 bg-white/[0.03] text-zinc-400 hover:border-white/25 hover:text-white'
                    }`}
                  >
                    {r.title}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right: Sticky Diagnostic Card + Fix Prompt Switcher */}
          <div className="min-w-0 lg:col-span-5">
            <AnimatePresence mode="wait">
              <motion.div
                key={attack.id}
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
                        viewMode === 'replay' ? 'bg-white text-black font-medium' : 'text-zinc-400'
                      }`}
                    >
                      Timeline
                    </button>
                    <button
                      onClick={() => setViewMode('prompt')}
                      className={`rounded-md px-2.5 py-1 transition ${
                        viewMode === 'prompt' ? 'bg-white text-black font-medium' : 'text-zinc-400'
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
                          <span className="shrink-0 text-zinc-500">00:0{ev.t.toFixed(1)}</span>
                          <div className="min-w-0">
                            <div>{ev.label}</div>
                            {ev.detail && <div className="truncate text-[10px] text-zinc-500">{ev.detail}</div>}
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
                    className="inline-flex min-w-[150px] flex-1 items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 text-xs font-semibold text-black transition hover:bg-zinc-200"
                  >
                    {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                    {copied ? 'Copied Fix Prompt!' : 'Copy Fix Prompt'}
                  </button>
                  <button
                    onClick={handleExportMarkdown}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.04] px-4 py-2.5 text-xs font-medium text-white transition hover:bg-white/10"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Export .md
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
      </div>
    </section>
  );
}
