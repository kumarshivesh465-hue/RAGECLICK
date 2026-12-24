import React, { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import BlurFade from './BlurFade.jsx';

const FEATURES = [
  {
    id: 'recon',
    title: 'AI Recon & Semantic Site Brain',
    desc: 'Before clicking blindly, Playwright captures the live accessibility tree and network calls—understanding real checkout flows, forms, and mutation endpoints automatically.',
    image: '/images/feature-recon.jpg'
  },
  {
    id: 'attacks',
    title: 'Eleven Impatient Human Attacks',
    desc: 'Double-clicks Pay, presses Back mid-submit, drops Wi-Fi, expires auth, fuzzes Unicode, throttles Slow 3G, hammers F5, checks mobile viewports, tests multi-tab logout conflicts, injects bad formats, and audits PWA offline readiness.',
    image: '/images/feature-attacks.jpg'
  },
  {
    id: 'replay',
    title: 'Black-Box Replay Studio',
    desc: 'Every run captures real WebM video, console errors, network status codes, and exact failure pin markers so you watch the exact millisecond your app broke.',
    image: '/images/feature-replay.jpg'
  },
  {
    id: 'prompt',
    title: 'Agent-Ready Fix Prompts',
    desc: 'Turns every caught failure into a surgical, endpoint-aware prompt specifying client + server fixes—ready to paste into any AI coding agent or trigger via MCP.',
    image: '/images/feature-prompt.jpg'
  }
];

/**
 * Living procedural motion overlays on top of the bespoke dark 3D renders
 * so every card feels alive like an embedded cinematic animation loop.
 */
function AnimatedCardOverlay({ id }) {
  if (id === 'recon') {
    return (
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {/* Vertical scan laser beam */}
        <div className="animate-scan-sweep absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-transparent via-violet-400/25 to-transparent" />
        {/* Orbiting subtle reticle ring */}
        <svg viewBox="0 0 300 300" className="animate-spin-slow absolute left-1/2 top-1/2 h-56 w-56 -translate-x-1/2 -translate-y-1/2 opacity-40">
          <ellipse cx="150" cy="150" rx="115" ry="52" fill="none" stroke="rgba(196,181,253,0.45)" strokeWidth="1" strokeDasharray="6 10" />
        </svg>
      </div>
    );
  }
  if (id === 'attacks') {
    return (
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {[0, 1, 2].map((i) => (
          <motion.span
            key={i}
            animate={{ scale: [0.5, 2.2], opacity: [0.6, 0] }}
            transition={{ duration: 2.8, repeat: Infinity, delay: i * 0.9, ease: 'easeOut' }}
            className="absolute left-1/2 top-1/2 h-24 w-24 -translate-x-1/2 -translate-y-1/2 rounded-full border border-violet-400/50"
          />
        ))}
      </div>
    );
  }
  if (id === 'replay') {
    return (
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 10, repeat: Infinity, ease: 'linear' }}
          className="absolute left-1/2 top-1/2 h-52 w-52 -translate-x-1/2 -translate-y-1/2"
        >
          <span className="absolute left-1/2 top-0 h-2 w-2 -translate-x-1/2 rounded-full bg-white shadow-[0_0_16px_#c4b5fd]" />
          <span className="absolute bottom-2 right-6 h-1.5 w-1.5 rounded-full bg-violet-300 shadow-[0_0_12px_#a855f7]" />
        </motion.div>
        <div className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/70 px-2.5 py-1 font-mono text-[10px] text-zinc-200 backdrop-blur-md">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-red-500" />
          REC · 60FPS
        </div>
      </div>
    );
  }
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      <motion.div
        animate={{ opacity: [0.25, 0.8, 0.25], scale: [0.96, 1.06, 0.96] }}
        transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute left-1/2 top-1/2 h-28 w-28 -translate-x-1/2 -translate-y-1/2 rounded-full bg-violet-500/20 blur-2xl"
      />
      <div className="animate-scan-sweep absolute inset-x-0 top-0 h-14 bg-gradient-to-b from-transparent via-fuchsia-400/18 to-transparent" />
    </div>
  );
}

function FeatureCard({ f, yTransform, delay = 0 }) {
  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--mx', `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty('--my', `${e.clientY - rect.top}px`);
  };

  return (
    <motion.div style={{ y: yTransform }}>
      <motion.article
        onMouseMove={handleMouseMove}
        initial={{ opacity: 0, y: 60, scale: 0.94 }}
        whileInView={{ opacity: 1, y: 0, scale: 1 }}
        viewport={{ once: false, amount: 0.15 }}
        transition={{ duration: 0.65, delay, ease: [0.22, 1, 0.36, 1] }}
        className="obsidian-card obsidian-card-glow group flex h-full flex-col justify-between p-7 sm:p-9"
      >
        <div className="relative z-10 mb-7 flex h-72 items-center justify-center overflow-hidden rounded-2xl border border-white/[0.06] bg-black sm:h-80">
          <motion.img
            src={f.image}
            alt={f.title}
            animate={{ scale: [1, 1.045, 1] }}
            transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
            className="h-full w-full object-contain transition-transform duration-700 group-hover:scale-110"
          />
          <AnimatedCardOverlay id={f.id} />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#08080b] via-transparent to-transparent opacity-65" />
        </div>

        <div className="relative z-10">
          <h3 className="text-xl font-medium tracking-tight text-white sm:text-2xl">{f.title}</h3>
          <p className="mt-2.5 text-sm leading-relaxed text-zinc-400">{f.desc}</p>
        </div>
      </motion.article>
    </motion.div>
  );
}

export default function FeaturesBento() {
  const sectionRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start']
  });

  // Opposing subtle scroll parallax between left and right bento columns
  const leftColY = useTransform(scrollYProgress, [0, 1], [38, -38]);
  const rightColY = useTransform(scrollYProgress, [0, 1], [-28, 36]);

  return (
    <section id="features" ref={sectionRef} className="relative bg-black py-28">
      <div className="section-shell">
        <BlurFade className="mb-16 text-center" yOffset={36}>
          <span className="section-pill">Capabilities</span>
          <h2 className="mt-5 text-3xl font-medium tracking-[-0.03em] sm:text-5xl lg:text-6xl">
            <span className="text-zinc-500">Key</span>{' '}
            <span className="text-white">Components of RAGECLICK</span>
          </h2>
        </BlurFade>

        <div className="grid gap-6 md:grid-cols-2 lg:gap-8">
          <FeatureCard f={FEATURES[0]} yTransform={leftColY} delay={0} />
          <FeatureCard f={FEATURES[1]} yTransform={rightColY} delay={0.12} />
          <FeatureCard f={FEATURES[2]} yTransform={leftColY} delay={0.04} />
          <FeatureCard f={FEATURES[3]} yTransform={rightColY} delay={0.16} />
        </div>
      </div>
    </section>
  );
}
