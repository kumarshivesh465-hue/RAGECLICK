import React, { useRef, useState, useEffect } from 'react';
import { motion, useScroll, AnimatePresence } from 'framer-motion';
import BlurFade from './BlurFade.jsx';

const SLIDES = [
  {
    id: 'island',
    pill: 'Customize Your QA Agents',
    title: 'Impatient Bots Inside RAGECLICK',
    desc: 'Spawn tailored chaos personas inside your RAGECLICK test island—adjusting click speed, network throttling, auth-expiry timing, and fuzz payloads to uncover every real-world break.',
    bullets: [
      'Full persona tuning across double-click, offline, and fuzz modules',
      'Floating recon agent glides across live flows to map mutations'
    ],
    cta: 'Launch Chaos Audit',
    action: 'audit',
    video: '/videos/ecosystem-island.mp4'
  },
  {
    id: 'network',
    pill: 'Autonomous Mission Grid',
    title: 'AI-Driven Impatient Chaos Platform',
    desc: 'A connected five-node testing platform where our floating robot executes scripted attacks across checkout, auth, and validation targets—turning every break into a copyable fix prompt.',
    bullets: [
      'Real WebM replays + red failure pins synced to exact timestamps',
      'MCP-native tool loop plugs straight into coding agents'
    ],
    cta: 'Open Replay Studio',
    action: 'showcase',
    video: '/videos/ecosystem-network.mp4'
  },
  {
    id: 'mcp',
    pill: 'Live Break Capture',
    title: 'Inspect & Patch Before Users Notice',
    desc: 'Every caught double charge, stuck offline spinner, or 401 silent failure is packaged with network diffs, console traces, and a ready-made fix prompt you copy in one click.',
    bullets: [
      'Zero-upload local runner + Render-ready Playwright Docker worker',
      'Deterministic heuristic fallback ensures reliable selector targeting'
    ],
    cta: 'Copy MCP Config',
    action: 'mcp'
  }
];

export default function EcosystemDiorama({ onOpenAudit, onOpenMcp }) {
  const containerRef = useRef(null);
  const videoRef = useRef(null);
  const [active, setActive] = useState(0);
  const [inView, setInView] = useState(false);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end']
  });

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), {
      threshold: 0.01
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const vid = videoRef.current;
    if (!vid) return;
    if (inView) vid.play().catch(() => {});
    else vid.pause();
  }, [inView, active]);

  useEffect(() => {
    const unsub = scrollYProgress.on('change', (v) => {
      const next = v < 0.34 ? 0 : v < 0.68 ? 1 : 2;
      setActive((prev) => (prev === next ? prev : next));
    });
    return () => unsub();
  }, [scrollYProgress]);

  const slide = SLIDES[active];

  const handleAction = (action) => {
    if (action === 'audit') onOpenAudit();
    else if (action === 'mcp') onOpenMcp();
    else document.getElementById('showcase')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section id="ecosystem" ref={containerRef} className="relative h-[260vh] w-full bg-black">
      <div className="sticky top-0 flex h-screen w-full flex-col items-center justify-center overflow-hidden pt-16">
        <div className="section-shell flex w-full flex-col">
          <BlurFade className="mb-8 text-center" yOffset={34}>
            <span className="section-pill">Ecosystem</span>
            <h2 className="mt-4 text-3xl font-medium tracking-[-0.03em] sm:text-5xl lg:text-6xl">
              <span className="text-zinc-500">Explore the</span>{' '}
              <span className="text-white">RAGECLICK Ecosystem</span>
            </h2>
          </BlurFade>

          <motion.div
            initial={{ opacity: 0, y: 55, scale: 0.96 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: false, amount: 0.18 }}
            transition={{ duration: 0.7, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="grid items-center gap-8 lg:grid-cols-12"
          >
            {/* Exact 01 -> 03 Vertical Tick-Ruler */}
            <div className="hidden flex-col items-center gap-2 lg:col-span-1 lg:flex">
              <span className="font-mono text-[10px] text-zinc-400">01</span>
              {Array.from({ length: 16 }).map((_, i) => {
                const targetIdx = Math.min(2, Math.floor((i / 16) * 3));
                const isActive = i === active * 6 + 1;
                return (
                  <button
                    key={i}
                    onClick={() => setActive(targetIdx)}
                    aria-label={`Slide ${targetIdx + 1}`}
                    className={`transition-all ${
                      isActive
                        ? 'h-[2px] w-5 bg-violet-300 shadow-[0_0_12px_#c4b5fd]'
                        : 'h-px w-3 bg-white/25 hover:bg-violet-400'
                    }`}
                  />
                );
              })}
              <span className="font-mono text-[10px] text-zinc-400">03</span>
            </div>

            {/* Left: Real Gemini/Veo 3D CGI Video Stage */}
            <div className="lg:col-span-6">
              <div className="relative flex h-[380px] w-full items-center justify-center sm:h-[460px]">
                <AnimatePresence mode="wait">
                  {slide.video ? (
                    <motion.div
                      key={slide.id}
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      transition={{ duration: 0.4 }}
                      className="relative h-full w-full overflow-hidden rounded-3xl"
                    >
                      <video
                        ref={videoRef}
                        src={slide.video}
                        autoPlay
                        loop
                        muted
                        playsInline
                        preload="metadata"
                        className="h-full w-full object-contain mix-blend-screen"
                      />
                      <div
                        className="pointer-events-none absolute inset-0"
                        style={{
                          background:
                            'radial-gradient(ellipse 84% 84% at 50% 50%, rgba(0,0,0,0) 64%, #000000 97%)'
                        }}
                      />
                    </motion.div>
                  ) : (
                    <motion.div
                      key="live-card"
                      initial={{ opacity: 0, y: 24, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -16, scale: 0.95 }}
                      transition={{ duration: 0.4 }}
                      className="relative flex h-68 w-full max-w-lg items-center justify-center px-4"
                    >
                      <div className="w-full overflow-hidden rounded-3xl border border-white/25 bg-gradient-to-br from-[#23144a] via-[#0d0a1a] to-[#050509] p-6 shadow-[0_28px_80px_rgba(124,58,237,0.45)]">
                        <div className="flex items-center justify-between border-b border-white/10 pb-3">
                          <span className="font-mono text-xs text-violet-200">
                            LIVE BREAK CAPTURE
                          </span>
                          <span className="rounded-full bg-red-500/20 px-2.5 py-0.5 font-mono text-[10px] text-red-300 ring-1 ring-red-500/40">
                            2× CHARGE CAUGHT
                          </span>
                        </div>
                        <div className="mt-5 space-y-3 font-mono text-xs">
                          <div className="flex justify-between rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5 text-zinc-200">
                            <span>POST /api/orders #1</span>
                            <span className="text-emerald-400">200 · ₹999</span>
                          </div>
                          <div className="flex justify-between rounded-xl border border-red-500/45 bg-red-500/15 px-3.5 py-2.5 text-red-200">
                            <span>POST /api/orders #2</span>
                            <span className="text-red-400">DUPLICATE</span>
                          </div>
                          <div className="flex justify-between rounded-xl border border-amber-500/35 bg-amber-500/10 px-3.5 py-2.5 text-amber-200">
                            <span>MCP Fix Prompt</span>
                            <span>READY</span>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* Right Clean Obsidian Card */}
            <div className="lg:col-span-5">
              <AnimatePresence mode="wait">
                <motion.div
                  key={slide.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -14 }}
                  transition={{ duration: 0.35 }}
                  className="obsidian-card p-8 sm:p-11"
                >
                  <span className="font-mono text-xs uppercase tracking-wider text-violet-300">
                    {slide.pill}
                  </span>
                  <h3 className="mt-3 text-2xl font-medium tracking-tight text-white sm:text-3xl">
                    {slide.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-zinc-400">{slide.desc}</p>

                  <ul className="mt-5 space-y-2.5 text-sm text-zinc-300">
                    {slide.bullets.map((b) => (
                      <li key={b} className="flex items-start gap-2.5">
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-violet-400" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-8 flex flex-wrap items-center gap-3">
                    <button
                      onClick={() => handleAction(slide.action)}
                      className="rounded-xl bg-white px-7 py-3 text-sm font-semibold text-black transition hover:bg-zinc-200"
                    >
                      {slide.cta}
                    </button>
                    <div className="ml-auto flex gap-1.5">
                      {SLIDES.map((s, i) => (
                        <button
                          key={s.id}
                          onClick={() => setActive(i)}
                          className={`h-1.5 rounded-full transition-all ${
                            i === active ? 'w-8 bg-white' : 'w-2 bg-white/25'
                          }`}
                          aria-label={s.title}
                        />
                      ))}
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
