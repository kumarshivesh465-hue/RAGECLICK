import React, { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { CASE_STUDIES } from '../data/showcase.js';
import BlurFade from './BlurFade.jsx';

function MonochromeArt({ variant }) {
  if (variant === 0) {
    return (
      <svg viewBox="0 0 360 220" className="h-full w-full">
        <defs>
          <radialGradient id="pearl1" cx="35%" cy="30%" r="65%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="55%" stopColor="#8B8B94" />
            <stop offset="100%" stopColor="#121216" />
          </radialGradient>
          <linearGradient id="disc1" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#71717A" />
            <stop offset="50%" stopColor="#18181B" />
            <stop offset="100%" stopColor="#09090B" />
          </linearGradient>
        </defs>
        <rect width="360" height="220" fill="#050507" />
        <ellipse cx="148" cy="142" rx="86" ry="32" transform="rotate(-14 148 142)" fill="url(#disc1)" stroke="rgba(255,255,255,0.28)" />
        <ellipse cx="215" cy="108" rx="48" ry="76" transform="rotate(14 215 108)" fill="url(#disc1)" stroke="rgba(255,255,255,0.34)" />
        <circle cx="172" cy="70" r="26" fill="url(#pearl1)" />
      </svg>
    );
  }
  if (variant === 1) {
    return (
      <svg viewBox="0 0 360 220" className="h-full w-full">
        <defs>
          <radialGradient id="pearl2" cx="35%" cy="30%" r="65%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="50%" stopColor="#71717A" />
            <stop offset="100%" stopColor="#0B0B0E" />
          </radialGradient>
          <linearGradient id="fin2" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#A1A1AA" />
            <stop offset="45%" stopColor="#1F1F24" />
            <stop offset="100%" stopColor="#050507" />
          </linearGradient>
        </defs>
        <rect width="360" height="220" fill="#050507" />
        <ellipse cx="155" cy="118" rx="94" ry="74" fill="none" stroke="rgba(255,255,255,0.16)" />
        <ellipse cx="235" cy="118" rx="28" ry="86" fill="url(#fin2)" stroke="rgba(255,255,255,0.4)" />
        <circle cx="192" cy="54" r="24" fill="url(#pearl2)" />
        <circle cx="122" cy="148" r="15" fill="url(#pearl2)" opacity="0.7" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 360 220" className="h-full w-full">
      <defs>
        <radialGradient id="pearl3" cx="35%" cy="30%" r="65%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="55%" stopColor="#A1A1AA" />
          <stop offset="100%" stopColor="#0D0D11" />
        </radialGradient>
        <linearGradient id="diam" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#71717A" />
          <stop offset="100%" stopColor="#09090B" />
        </linearGradient>
      </defs>
      <rect width="360" height="220" fill="#050507" />
      <polygon points="120,88 158,132 120,176 82,132" fill="url(#diam)" stroke="rgba(255,255,255,0.28)" />
      <polygon points="180,78 224,132 180,186 136,132" fill="url(#diam)" stroke="rgba(255,255,255,0.38)" />
      <polygon points="240,88 278,132 240,176 202,132" fill="url(#diam)" stroke="rgba(255,255,255,0.28)" />
      <circle cx="180" cy="50" r="22" fill="url(#pearl3)" />
    </svg>
  );
}

export default function PostCarousel({ onSelectCase }) {
  const sectionRef = useRef(null);
  const scrollerRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start']
  });
  const slideX = useTransform(scrollYProgress, [0, 1], [65, -45]);

  const scrollBy = (dir) => {
    if (!scrollerRef.current) return;
    scrollerRef.current.scrollBy({ left: dir * 420, behavior: 'smooth' });
  };

  return (
    <section id="cases" ref={sectionRef} className="relative w-full overflow-hidden bg-black py-28">
      <div className="section-shell">
        <motion.div
          initial={{ opacity: 0, y: 36 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, amount: 0.2 }}
          transition={{ duration: 0.6 }}
          className="mb-12 flex items-center justify-between"
        >
          <BlurFade yOffset={26}>
            <h2 className="text-4xl font-medium tracking-[-0.03em] text-white sm:text-5xl">
              Failure Case Studies
            </h2>
          </BlurFade>
          <div className="flex gap-2.5">
            <button
              onClick={() => scrollBy(-1)}
              className="flex h-11 w-11 items-center justify-center rounded-full border border-white/18 bg-white/[0.04] text-zinc-200 transition hover:bg-white hover:text-black"
              aria-label="Previous"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              onClick={() => scrollBy(1)}
              className="flex h-11 w-11 items-center justify-center rounded-full border border-white/18 bg-white/[0.04] text-zinc-200 transition hover:bg-white hover:text-black"
              aria-label="Next"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </motion.div>

        <motion.div style={{ x: slideX }}>
          <div ref={scrollerRef} className="no-scrollbar grid gap-7 overflow-x-auto pb-4 md:grid-cols-3">
            {CASE_STUDIES.map((c, idx) => (
              <motion.button
                key={c.id}
                onClick={() => onSelectCase?.(c.attackId)}
                initial={{ opacity: 0, y: 60, scale: 0.94 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: false, amount: 0.15 }}
                transition={{ duration: 0.65, delay: idx * 0.12, ease: [0.22, 1, 0.36, 1] }}
                className="obsidian-card obsidian-card-glow group flex flex-col justify-between p-6 text-left"
              >
                <div className="relative z-10 mb-6 h-56 w-full overflow-hidden rounded-2xl border border-white/12">
                  <div className="h-full w-full transition-transform duration-700 group-hover:scale-105">
                    <MonochromeArt variant={idx} />
                  </div>
                </div>
                <div className="relative z-10">
                  <span className="font-mono text-[11px] uppercase tracking-wider text-violet-300/80">
                    {c.tag}
                  </span>
                  <h3 className="mt-2 text-xl font-medium leading-snug text-white">{c.title}</h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-zinc-400">{c.excerpt}</p>
                  <div className="mt-6 flex items-center justify-between border-t border-white/[0.08] pt-4 text-xs text-zinc-500">
                    <span>{c.author}</span>
                    <span className="font-mono">
                      {c.date} · {c.readTime}
                    </span>
                  </div>
                </div>
              </motion.button>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
