import React, { useRef, useState, useEffect } from 'react';
import { motion, useScroll } from 'framer-motion';
import BlurFade from './BlurFade.jsx';

const LAYERS = [
  {
    id: 'app',
    num: '01',
    label: 'Application Layer',
    desc: 'RAGECLICK attaches directly to any live web app you own—inspecting real buttons, checkout flows, inputs, and session state exactly as human users experience them.',
    side: 'left'
  },
  {
    id: 'recon',
    num: '02',
    label: 'Recon Protocol',
    desc: 'Instead of brittle hardcoded selectors, our semantic Recon Protocol parses the live accessibility tree and records real fetch/XHR calls to map critical mutations before attacking.',
    side: 'right'
  },
  {
    id: 'attacks',
    num: '03',
    label: 'Chaos Engine Layer',
    desc: 'Isolated headless Chromium workers execute five impatient attacks—rapid double-clicks, Back mid-submit, CDP offline drops, auth expiry, and Unicode fuzzing—through modular skill plugins.',
    side: 'left'
  },
  {
    id: 'mcp',
    num: '04',
    label: 'Replay & Agent Fix Layer',
    desc: 'Every caught break pins its exact timestamp inside a black-box WebM replay and synthesizes a surgical client + server fix prompt—ready to paste or trigger automatically via MCP.',
    side: 'right'
  }
];

/**
 * Apple-Keynote style SCROLL-SCRUBBED 3D CGI Architecture Video:
 * - Scrolling down through #architecture smoothly scrubs /videos/architecture-stack.mp4
 *   from frame 0 (single top plate) all the way to the exploded 5-plate stacked tower!
 * - Zero CSS 3D lag (native hardware-decoded H.264 playback)
 * - Alternating explanation cards stay locked 100% visible inside the sticky h-screen
 */
export default function ArchitectureStack() {
  const containerRef = useRef(null);
  const videoRef = useRef(null);
  const targetTimeRef = useRef(0);
  const currentTimeRef = useRef(0);
  const [activeIdx, setActiveIdx] = useState(0);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end']
  });

  // Event-driven video scrub (no idle background rAF loop when scrolled away)
  useEffect(() => {
    const unsub = scrollYProgress.on('change', (v) => {
      const idx = Math.min(LAYERS.length - 1, Math.floor(v * LAYERS.length));
      setActiveIdx((prev) => (prev === idx ? prev : idx));

      const vid = videoRef.current;
      if (!vid || !Number.isFinite(vid.duration) || vid.duration <= 0) return;
      const nextTime = Math.min(Math.max(v, 0), 0.995) * vid.duration;
      targetTimeRef.current = nextTime;
      if (!vid.seeking && Math.abs(vid.currentTime - nextTime) > 0.04) {
        currentTimeRef.current = nextTime;
        vid.currentTime = nextTime;
      }
    });
    // Catch up cleanly when a seek finishes after a fast scroll
  const handleSeeked = () => {
    const vid = videoRef.current;
    if (!vid || !Number.isFinite(vid.duration) || vid.duration <= 0) return;
    const target = targetTimeRef.current;
    if (Math.abs(vid.currentTime - target) > 0.04) {
      currentTimeRef.current = target;
      vid.currentTime = target;
    }
  };

  return () => unsub();
  }, [scrollYProgress]);

  const activeLayer = LAYERS[activeIdx];

  // Catch up cleanly when a seek finishes after a fast scroll
  const handleSeeked = () => {
    const vid = videoRef.current;
    if (!vid || !Number.isFinite(vid.duration) || vid.duration <= 0) return;
    const target = targetTimeRef.current;
    if (Math.abs(vid.currentTime - target) > 0.04) {
      currentTimeRef.current = target;
      vid.currentTime = target;
    }
  };

  return (
    <section id="architecture" ref={containerRef} className="relative h-[340vh] w-full bg-black">
      <div className="sticky top-0 flex h-screen w-full flex-col overflow-hidden">
        {/* Top Heading */}
        <div
          className="pointer-events-none relative z-40 w-full pb-3 pt-24 text-center"
          style={{
            background:
              'linear-gradient(180deg, #000000 0%, rgba(0,0,0,0.92) 70%, rgba(0,0,0,0) 100%)'
          }}
        >
          <BlurFade yOffset={24}>
            <span className="section-pill">Architecture · Scroll to Explode Layers</span>
            <h2 className="mt-3 text-3xl font-medium tracking-[-0.03em] sm:text-5xl lg:text-6xl">
              <span className="text-zinc-500">The</span>{' '}
              <span className="text-white">Foundation of RAGECLICK</span>
            </h2>
          </BlurFade>
        </div>

        {/* Center Real 3D CGI Exploding Plates Video (Scroll-Scrubbed) */}
        <div className="relative flex min-h-0 w-full flex-1 items-center justify-center px-4 pb-8">
          <div className="relative flex h-full max-h-[72vh] w-full max-w-[1220px] items-center justify-center overflow-hidden">
            <video
              ref={videoRef}
              src="/videos/architecture-stack.mp4"
              muted
              playsInline
              preload="auto"
              onSeeked={handleSeeked}
              className="h-full w-full object-contain mix-blend-screen"
            />
            <div
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'radial-gradient(ellipse 76% 80% at 50% 50%, rgba(0,0,0,0) 58%, #000000 96%)'
              }}
            />
          </div>
        </div>

        {/* Always-Visible Alternating Explanation Card locked inside sticky h-screen */}
        <motion.div
          key={activeLayer.id}
          initial={{ opacity: 0, x: activeLayer.side === 'left' ? -28 : 28 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className={`absolute bottom-12 z-50 hidden w-[360px] rounded-2xl border border-white/18 bg-[#0b0b12]/96 p-7 lg:block xl:w-[400px] ${
            activeLayer.side === 'left' ? 'left-[4%]' : 'right-[4%]'
          }`}
          style={{ boxShadow: '0 24px 60px rgba(0,0,0,0.9), 0 0 36px rgba(124,58,237,0.2)' }}
        >
          <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-violet-300">
            {activeLayer.num} / 04
          </span>
          <h3 className="mt-1.5 text-2xl font-medium tracking-tight text-white">
            {activeLayer.label}
          </h3>
          <p className="mt-2.5 text-sm leading-relaxed text-zinc-300">{activeLayer.desc}</p>
          <div className="mt-5 flex items-center gap-2">
            {LAYERS.map((l, i) => (
              <span
                key={l.id}
                className={`h-1.5 rounded-full transition-all ${
                  i === activeIdx ? 'w-8 bg-violet-400' : 'w-2 bg-white/25'
                }`}
              />
            ))}
          </div>
        </motion.div>

        {/* Mobile bottom info strip */}
        <div className="absolute inset-x-4 bottom-5 z-50 mx-auto max-w-md rounded-2xl border border-white/15 bg-[#0b0b12]/95 p-4 text-center lg:hidden">
          <span className="font-mono text-[10px] text-violet-300">{activeLayer.num} / 04</span>
          <h3 className="text-base font-medium text-white">{activeLayer.label}</h3>
          <p className="mt-1 text-xs text-zinc-300">{activeLayer.desc}</p>
        </div>
      </div>
    </section>
  );
}
