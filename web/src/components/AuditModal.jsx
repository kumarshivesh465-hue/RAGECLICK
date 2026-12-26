import React, { useEffect, useState } from 'react';
import { computeResilienceScore, gradeTone } from '../utils/scoring.js';
import {
  X,
  Play,
  Loader2,
  ShieldCheck,
  AlertTriangle,
  ShoppingBag,
  RotateCcw,
  CheckCircle2,
  Zap,
  XCircle,
  Clock
} from 'lucide-react';

const ALL_ATTACKS = [
  { id: 'doubleClick', label: 'Double-Click', core: true },
  { id: 'backMidSubmit', label: 'Back Mid-Submit', core: true },
  { id: 'networkDrop', label: 'Offline Drop', core: true },
  { id: 'sessionExpiry', label: 'Session Expiry', core: true },
  { id: 'inputFuzz', label: 'Input Fuzz', core: true },
  { id: 'slow3gRace', label: 'Slow 3G Race', core: false },
  { id: 'rageRefresh', label: 'Rage Refresh (F5)', core: false },
  { id: 'mobileViewport', label: 'Mobile & Tap', core: false },
  { id: 'multiTabConflict', label: 'Multi-Tab Sync', core: false },
  { id: 'badFormatChaos', label: 'Bad-Format Chaos', core: false },
  { id: 'pwaOffline', label: 'PWA Offline', core: false }
];

const DEMO_BASE = (import.meta.env.VITE_DEMO_URL || 'http://localhost:4174').replace(/\/+$/, '');
const RUNNER_URL = (import.meta.env.VITE_RUNNER_URL || 'http://localhost:8787').replace(/\/+$/, '');

const DEMO_TARGETS = [
  {
    id: 'good',
    name: 'VaultPay',
    grade: 'GOOD',
    desc: 'Hardened — passes all 5 attacks',
    url: `${DEMO_BASE}/good`,
    style: 'border-emerald-500/35 bg-emerald-500/10 text-emerald-300 hover:border-emerald-400',
    icon: CheckCircle2
  },
  {
    id: 'medium',
    name: 'SwiftBill',
    grade: 'MEDIUM',
    desc: 'Partial — needs offline & fuzz fixes',
    url: `${DEMO_BASE}/medium`,
    style: 'border-amber-500/35 bg-amber-500/10 text-amber-300 hover:border-amber-400',
    icon: Zap
  },
  {
    id: 'bad',
    name: 'NovaCart',
    grade: 'VERY BAD',
    desc: 'Broken — fails/warns every attack',
    url: `${DEMO_BASE}/bad`,
    style: 'border-red-500/35 bg-red-500/10 text-red-300 hover:border-red-400',
    icon: XCircle
  }
];

export default function AuditModal({ open, onClose, onReportReady }) {
  const [tab, setTab] = useState('runner');
  const [url, setUrl] = useState(`${DEMO_BASE}/bad`);
  const [owned, setOwned] = useState(true);
  const [selected, setSelected] = useState(ALL_ATTACKS.map((a) => a.id));
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState('');
  const [liveResults, setLiveResults] = useState([]);
  const [error, setError] = useState('');

  const [orders, setOrders] = useState(0);
  const [sandboxPaying, setSandboxPaying] = useState(false);
  const [sandboxMsg, setSandboxMsg] = useState('');

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const toggleAttack = (id) => {
    setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleRun = async (e) => {
    e.preventDefault();
    setError('');
    setLiveResults([]);
    setLoading(true);
    setStatus(`Contacting Playwright runner at ${RUNNER_URL}…`);
    try {
      const res = await fetch(`${RUNNER_URL}/api/run`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url, confirmedOwned: owned, attacks: selected })
      });
      const data = await res.json();
      if (!data.ok) throw new Error(data.error || 'Runner rejected request');

      setStatus('Chromium launched — running Recon Pass…');
      for (let i = 0; i < 120; i++) {
        await new Promise((r) => setTimeout(r, 1500));
        const poll = await fetch(`${RUNNER_URL}/api/jobs/${data.jobId}`).then((r) => r.json());
        if (poll.job?.progress) setStatus(poll.job.progress);
        if (Array.isArray(poll.job?.results)) setLiveResults(poll.job.results);
        if (poll.job?.status === 'completed') {
          const normalized = {
            ...poll.job,
            score: poll.job.score || computeResilienceScore(poll.job.results),
            results: poll.job.results.map((r) => ({
              ...r,
              videoUrl: r.videoUrl ? `${RUNNER_URL}${r.videoUrl}` : null
            }))
          };
          onReportReady(normalized);
          setLoading(false);
          onClose();
          document.getElementById('showcase')?.scrollIntoView({ behavior: 'smooth' });
          return;
        }
        if (poll.job?.status === 'error') {
          throw new Error(poll.job.error || 'Audit failed');
        }
      }
      throw new Error('Timed out waiting for Playwright runner.');
    } catch (err) {
      setError(
        `Live Playwright runner is offline at ${RUNNER_URL}. Start it locally with Docker/Node for live Chromium runs, or explore the pre-recorded 3-tier Playwright replays (VaultPay / SwiftBill / NovaCart) and Inline Buggy Sandbox right here.`
      );
      setLoading(false);
    }
  };

  const handleSandboxPay = () => {
    setSandboxPaying(true);
    setSandboxMsg('Processing ₹999 (button intentionally NOT disabled)…');
    setTimeout(() => {
      setOrders((o) => o + 1);
      setSandboxPaying(false);
      setSandboxMsg('Order created! Click rapidly to trigger a duplicate charge.');
    }, 650);
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/82 p-4 backdrop-blur-md sm:p-6"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-[2rem] border border-white/18 bg-[#0c0c13] p-8 shadow-[0_40px_140px_rgba(124,58,237,0.35)] sm:p-10"
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute right-6 top-6 z-20 flex h-10 w-10 items-center justify-center rounded-full border border-white/15 text-zinc-300 transition hover:bg-white/10 hover:text-white"
          aria-label="Close"
        >
          <X className="h-5 w-5" />
        </button>

        <h3 className="text-3xl font-semibold tracking-tight text-white">Launch Chaos Audit</h3>
        <p className="mt-2 text-base text-zinc-400">
          Pick one of our 3 demo apps below (Good / Medium / Very Bad) or enter your own URL.
        </p>

        <div className="mt-6 inline-flex rounded-2xl border border-white/12 bg-black/60 p-1.5 text-sm">
          <button
            onClick={() => setTab('runner')}
            className={`rounded-xl px-5 py-2.5 font-medium transition ${
              tab === 'runner' ? 'bg-white text-black shadow' : 'text-zinc-400 hover:text-white'
            }`}
          >
            Playwright Live Runner
          </button>
          <button
            onClick={() => setTab('sandbox')}
            className={`rounded-xl px-5 py-2.5 font-medium transition ${
              tab === 'sandbox' ? 'bg-white text-black shadow' : 'text-zinc-400 hover:text-white'
            }`}
          >
            Inline Buggy Sandbox
          </button>
        </div>

        {tab === 'runner' ? (
          <form onSubmit={handleRun} className="mt-6 space-y-6">
            {/* One-Click Good / Medium / Very Bad Demo Target Selector */}
            <div>
              <label className="mb-2.5 block text-sm font-medium text-zinc-300">
                Quick Demo Targets (Compare Scores Live)
              </label>
              <div className="grid gap-3 sm:grid-cols-3">
                {DEMO_TARGETS.map((t) => {
                  const Icon = t.icon;
                  const active = url === t.url;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setUrl(t.url)}
                      className={`flex flex-col items-start rounded-2xl border p-4 text-left transition ${t.style} ${
                        active ? 'ring-2 ring-white/80' : ''
                      }`}
                    >
                      <div className="flex w-full items-center justify-between">
                        <span className="font-mono text-xs font-bold tracking-wider">
                          {t.grade}
                        </span>
                        <Icon className="h-4 w-4" />
                      </div>
                      <div className="mt-1.5 text-base font-semibold text-white">{t.name}</div>
                      <div className="mt-0.5 text-xs text-zinc-300/85">{t.desc}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-zinc-300">
                Target Web App URL
              </label>
              <input
                type="url"
                required
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="http://localhost:4174/good"
                className="w-full rounded-2xl border border-white/18 bg-black/65 px-5 py-3.5 font-mono text-base text-white outline-none focus:border-violet-400"
              />
            </div>

            <div>
              <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                <label className="text-sm font-medium text-zinc-300">
                  Attacks to Execute ({selected.length}/{ALL_ATTACKS.length})
                </label>
                <div className="flex gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => setSelected(ALL_ATTACKS.filter((a) => a.core).map((a) => a.id))}
                    className="rounded-lg border border-white/15 bg-white/5 px-2.5 py-1 text-zinc-300 hover:text-white"
                  >
                    Core 5
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelected(ALL_ATTACKS.map((a) => a.id))}
                    className="rounded-lg border border-violet-400/40 bg-violet-500/15 px-2.5 py-1 text-violet-200 hover:bg-violet-500/25"
                  >
                    All 11
                  </button>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                {ALL_ATTACKS.map((a) => {
                  const on = selected.includes(a.id);
                  return (
                    <button
                      type="button"
                      key={a.id}
                      onClick={() => toggleAttack(a.id)}
                      className={`rounded-full border px-3.5 py-1.5 text-sm font-medium transition ${
                        on
                          ? 'border-violet-400/80 bg-violet-500/25 text-white'
                          : 'border-white/12 text-zinc-400 hover:text-zinc-200'
                      }`}
                    >
                      {a.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <label className="flex cursor-pointer items-center gap-3 text-sm text-zinc-200">
              <input
                type="checkbox"
                checked={owned}
                onChange={(e) => setOwned(e.target.checked)}
                className="h-4 w-4 accent-violet-500"
              />
              <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-400" />
              I confirm I own this app or it is an authorized demo target.
            </label>

            {status && (() => {
              const liveSummary = computeResilienceScore(liveResults);
              const tone = gradeTone(liveSummary.grade);
              const pct = selected.length > 0 ? Math.min(Math.round((liveResults.length / selected.length) * 100), 100) : 0;
              return (
                <div className="space-y-3 rounded-2xl border border-violet-500/35 bg-violet-500/[0.08] p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 font-mono text-xs text-violet-200 sm:text-sm">
                      {loading && <Loader2 className="h-4 w-4 shrink-0 animate-spin" />}
                      <span>{status}</span>
                    </div>
                    {liveResults.length > 0 && (
                      <span className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-0.5 font-mono text-xs font-bold ${tone.badge}`}>
                        Grade {liveSummary.grade} · {liveSummary.score}/100
                      </span>
                    )}
                  </div>

                  {loading && (
                    <div className="space-y-1">
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-violet-500 to-fuchsia-400 transition-all duration-300"
                          style={{ width: `${Math.max(pct, liveResults.length === 0 ? 6 : pct)}%` }}
                        />
                      </div>
                      <div className="flex justify-between font-mono text-[10px] text-zinc-400">
                        <span>{liveResults.length} / {selected.length} attacks completed</span>
                        <span>{pct}%</span>
                      </div>
                    </div>
                  )}

                  {(loading || liveResults.length > 0) && (
                    <div className="grid max-h-44 gap-1.5 overflow-y-auto pr-1 sm:grid-cols-2">
                      {selected.map((id, idx) => {
                        const meta = ALL_ATTACKS.find((a) => a.id === id);
                        const res = liveResults.find((r) => r.id === id);
                        const isNext = !res && loading && idx === liveResults.length;
                        return (
                          <div
                            key={id}
                            className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-1.5 font-mono text-[11px] ${
                              res?.status === 'fail'
                                ? 'border-red-500/35 bg-red-500/10 text-red-200'
                                : res?.status === 'warn'
                                ? 'border-amber-500/35 bg-amber-500/10 text-amber-200'
                                : res?.status === 'pass'
                                ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-200'
                                : isNext
                                ? 'border-violet-400/50 bg-violet-500/15 text-white'
                                : 'border-white/10 bg-black/30 text-zinc-500'
                            }`}
                          >
                            <span className="flex items-center gap-1.5 truncate">
                              {res?.status === 'pass' ? (
                                <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                              ) : res?.status === 'warn' ? (
                                <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-amber-400" />
                              ) : res?.status === 'fail' ? (
                                <XCircle className="h-3.5 w-3.5 shrink-0 text-red-400" />
                              ) : isNext ? (
                                <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin text-violet-300" />
                              ) : (
                                <Clock className="h-3.5 w-3.5 shrink-0 text-zinc-600" />
                              )}
                              <span className="truncate">{meta?.label || id}</span>
                            </span>
                            <span className="shrink-0 text-[10px] uppercase opacity-80">
                              {res ? res.status : isNext ? 'running' : 'queued'}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })()}

            {error && (
              <div className="space-y-3 rounded-2xl border border-amber-500/35 bg-amber-500/10 p-4 text-sm text-amber-100">
                <div className="flex items-start gap-2.5">
                  <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" />
                  <span>{error}</span>
                </div>
                <div className="flex flex-wrap gap-2.5 pl-7">
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      document.getElementById('showcase')?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="rounded-xl bg-white px-4 py-2 text-xs font-semibold text-black transition hover:bg-zinc-200"
                  >
                    Open Recorded Playwright Replays
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setError('');
                      setTab('sandbox');
                    }}
                    className="rounded-xl border border-white/25 bg-black/40 px-4 py-2 text-xs font-medium text-white transition hover:bg-white/10"
                  >
                    Try Inline Buggy Sandbox
                  </button>
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={loading || !owned || selected.length === 0}
              className="flex w-full items-center justify-center gap-2.5 rounded-2xl bg-white py-4 text-base font-semibold text-black transition hover:bg-zinc-200 disabled:opacity-50"
            >
              {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : <Play className="h-5 w-5" />}
              {loading ? 'Running Chaos Audit…' : 'Start Impatient Audit'}
            </button>
          </form>
        ) : (
          <div className="mt-6 rounded-2xl border border-white/12 bg-black/55 p-7">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5 text-lg font-medium text-white">
                <ShoppingBag className="h-5 w-5 text-violet-400" />
                Mini NovaCart Checkout
              </div>
              <button
                onClick={() => {
                  setOrders(0);
                  setSandboxMsg('');
                  setSandboxPaying(false);
                }}
                className="flex items-center gap-1.5 text-sm text-zinc-400 hover:text-white"
              >
                <RotateCcw className="h-4 w-4" /> Reset
              </button>
            </div>
            <p className="mt-2 text-sm text-zinc-400">
              Click <strong className="text-white">Pay ₹999</strong> 3 times rapidly to feel the
              double-charge bug firsthand.
            </p>
            <button
              type="button"
              onClick={handleSandboxPay}
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-2xl bg-white py-4 text-base font-semibold text-black hover:bg-zinc-200 active:scale-[0.99]"
            >
              {sandboxPaying && <Loader2 className="h-5 w-5 animate-spin" />}
              {sandboxPaying ? 'Processing… (still clickable!)' : 'Pay ₹999'}
            </button>
            <div className="mt-5 flex items-center justify-between font-mono text-base">
              <span className="text-zinc-400">Orders created:</span>
              <span className={orders > 1 ? 'font-semibold text-red-400' : 'text-white'}>
                {orders} order{orders === 1 ? '' : 's'} (₹{orders * 999} billed)
              </span>
            </div>
            {orders > 1 && (
              <div className="mt-4 rounded-xl border border-red-500/40 bg-red-500/15 p-4 text-sm text-red-200">
                BUG REPRODUCED: You were charged ₹{orders * 999} for a single ₹999 order!
              </div>
            )}
            {sandboxMsg && <p className="mt-3 text-xs text-zinc-500">{sandboxMsg}</p>}
          </div>
        )}
      </div>
    </div>
  );
}
