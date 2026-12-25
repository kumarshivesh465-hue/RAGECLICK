import React, { useRef, useEffect } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { MousePointerClick, CornerUpLeft, WifiOff, KeyRound, Type, ScanEye } from 'lucide-react';
import BlurText from './BlurText.jsx';
import BlurFade from './BlurFade.jsx';

const ORBIT_BADGES = [
  { label: 'AI Recon', icon: ScanEye, left: '22%', top: '26%' },
  { label: 'Double-Click', icon: MousePointerClick, left: '78%', top: '24%' },
  { label: 'Back Mid-Submit', icon: CornerUpLeft, left: '16%', top: '58%' },
  { label: 'Session Expiry', icon: KeyRound, left: '84%', top: '56%' },
  { label: 'Offline Drop', icon: WifiOff, left: '28%', top: '84%' },
  { label: 'Input Fuzz', icon: Type, left: '72%', top: '83%' }
];

/**
 * Hero powered by the real Gemini/Veo 3D Plasma Orb MP4 (trimmed after 00:06s)
 * - Zero Canvas CPU lag (pure hardware-decoded H.264 video)
 * - Seamless black radial edge fade + screen blend melts invisibly into #000
 * - Dead-center vertical-only scroll transition (0px horizontal drift)
 */
export default function OrbitalCore({ onOpenAudit, onJumpShowcase }) {
  const sectionRef = useRef(null);
  const videoRef = useRef(null);

  useEffect(() => {
    const el = sectionRef.current;
    const vid = videoRef.current;
    if (!el || !vid || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          vid.play().catch(() => {});
        } else {
          vid.pause();
        }
      },
      { threshold: 0.01 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start']
  });

  const headlineY = useTransform(scrollYProgress, [0, 0.45], [0, -85]);
  const headlineOpacity = useTransform(scrollYProgress, [0, 0.34], [1, 0]);
  const orbY = useTransform(scrollYProgress, [0, 0.9], [0, -60]);
  const orbScale = useTransform(scrollYProgress, [0, 0.7], [1, 1.1]);
  const badgeOpacity = useTransform(scrollYProgress, [0, 0.55, 0.9], [1, 0.85, 0]);

  return (
    <section id="top" ref={sectionRef} className="relative h-[160vh] w-full bg-black">
      <div className="sticky top-0 flex h-screen w-full flex-col items-center justify-center overflow-hidden pt-20">
        {/* Soft top ambient violet wash */}
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-[520px]"
          style={{
            background:
              'radial-gradient(60% 100% at 50% 0%, rgba(124,58,237,0.18) 0%, rgba(0,0,0,0) 75%)'
          }}
        />

        {/* Hero Copy */}
        <motion.div
          style={{ y: headlineY, opacity: headlineOpacity }}
          className="relative z-20 mx-auto w-full max-w-5xl px-6 text-center"
        >
          <BlurFade inView={false} delay={0.05} yOffset={14}>
            <div className="mb-5 flex justify-center">
              <span className="section-pill">
                <span className="h-2 w-2 rounded-full bg-violet-400" />
                Recon · Attack · Replay · Fix
              </span>
            </div>
          </BlurFade>

          <h1 className="text-4xl font-medium leading-[1.06] tracking-[-0.035em] sm:text-6xl lg:text-[74px]">
            <BlurText text="Breaking" wordClassName="text-zinc-500" delay={0.08} stagger={0.06} />{' '}
            <BlurText text="Your App" wordClassName="text-white" delay={0.16} stagger={0.06} />
            <br />
            <BlurText text="Before Users" wordClassName="text-white" delay={0.28} stagger={0.06} />{' '}
            <BlurText
              text="Do"
              wordClassName="bg-gradient-to-r from-white via-zinc-100 to-violet-200 bg-clip-text text-transparent"
              delay={0.42}
              stagger={0.06}
            />
          </h1>

          <BlurFade inView={false} delay={0.48} yOffset={16}>
            <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-zinc-400 sm:text-lg">
              An impatient QA robot that maps any web app, clicks like a frustrated human, and returns
              replay videos plus ready-made fix prompts for your coding agent.
            </p>
          </BlurFade>

          <BlurFade inView={false} delay={0.58} yOffset={16}>
            <div className="mt-7 flex flex-wrap items-center justify-center gap-4">
            <button
              onClick={onOpenAudit}
              className="rounded-xl bg-white px-7 py-3.5 text-[15px] font-semibold text-black transition hover:bg-zinc-200"
            >
              Launch Chaos Audit
            </button>
            <button
              onClick={onJumpShowcase}
              className="rounded-xl border border-white/20 bg-white/[0.05] px-7 py-3.5 text-[15px] font-medium text-white transition hover:border-violet-400/60 hover:bg-violet-500/15"
            >
              Watch Replay Demo
            </button>
            </div>
          </BlurFade>
        </motion.div>

        {/* Dead-center Real 3D Plasma Orb Video + Symmetric Floating Pills */}
        <motion.div
          style={{ y: orbY, scale: orbScale }}
          className="relative z-10 -mt-4 flex h-[52vh] w-full items-center justify-center"
        >
          <div className="relative flex h-full w-full max-w-[1000px] items-center justify-center overflow-hidden">
            <video
              ref={videoRef}
              src="/videos/hero-orb.mp4"
              autoPlay
              loop
              muted
              playsInline
              preload="auto"
              className="h-full w-full object-contain mix-blend-screen"
            />
            <div
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'radial-gradient(ellipse 68% 72% at 50% 50%, rgba(0,0,0,0) 50%, #000000 94%)'
              }}
            />
          </div>

          {ORBIT_BADGES.map((b) => {
            const Icon = b.icon;
            return (
              <div
                key={b.label}
                style={{ left: b.left, top: b.top }}
                className="pointer-events-none absolute hidden -translate-x-1/2 -translate-y-1/2 md:block"
              >
                <motion.div
                  style={{ opacity: badgeOpacity }}
                  className="flex items-center gap-2.5 whitespace-nowrap rounded-full border border-white/18 bg-[#0b0b12]/94 px-4 py-2 text-[13px] font-medium text-zinc-100"
                >
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white/10 text-violet-300">
                    <Icon className="h-3.5 w-3.5" />
                  </span>
                  {b.label}
                </motion.div>
              </div>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}
