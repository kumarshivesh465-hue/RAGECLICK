import React, { useRef, useState, useEffect } from 'react';
import { motion, useScroll, useTransform, useSpring, useMotionValue } from 'framer-motion';
import { ScanEye, MousePointerClick, Activity, ShieldAlert, Sparkles } from 'lucide-react';
import BlurFade from './BlurFade.jsx';

const STEPS = [
  {
    phase: '00:00.0',
    title: 'Recon Snapshot',
    desc: 'Captures accessibility tree, roles, inputs, and live API endpoints.',
    icon: ScanEye
  },
  {
    phase: '00:01.4',
    title: 'Rage Click ×3',
    desc: 'Fires 3 rapid clicks on primary Pay/Submit within 120ms.',
    icon: MousePointerClick
  },
  {
    phase: '00:02.1',
    title: 'Race Detected',
    desc: 'Spots duplicate POST /api/orders calls returning 200 OK.',
    icon: Activity
  },
  {
    phase: '00:02.8',
    title: 'Break Pinned',
    desc: 'Tags WebM replay timestamp, console errors & screenshots.',
    icon: ShieldAlert
  },
  {
    phase: '00:04.0',
    title: 'Fix Prompt Ready',
    desc: 'Outputs exact client + server remediation prompt or MCP JSON.',
    icon: Sparkles
  }
];

const ARC_STEP_DEG = 19;
const RADIUS = 540;
const TICKS = Array.from({ length: 73 }, (_, i) => i - 36);

/**
 * Lag-free interactive rotating curved ruler dial:
 * - Drives wheel rotation directly via Framer Motion GPU MotionValues (ZERO 60fps React re-renders!)
 * - Only updates activeIdx React state when the integer milestone changes (max 5 renders)
 */
export default function CurvedTimeline() {
  const sectionRef = useRef(null);
  const pointerActiveRef = useRef(false);
  const [activeIdx, setActiveIdx] = useState(2);

  const rawIndex = useMotionValue(2);
  const dialPos = useSpring(rawIndex, { stiffness: 120, damping: 24, mass: 0.7 });
  const wheelRotate = useTransform(dialPos, (v) => -v * ARC_STEP_DEG);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start']
  });

  useEffect(() => {
    const unsub = scrollYProgress.on('change', (v) => {
      if (pointerActiveRef.current) return;
      const clamped = Math.min(Math.max((v - 0.18) / 0.64, 0), 1);
      rawIndex.set(clamped * (STEPS.length - 1));
    });
    return () => unsub();
  }, [scrollYProgress, rawIndex]);

  useEffect(() => {
    const unsub = dialPos.on('change', (v) => {
      const next = Math.max(0, Math.min(STEPS.length - 1, Math.round(v)));
      setActiveIdx((prev) => (prev === next ? prev : next));
    });
    return () => unsub();
  }, [dialPos]);

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const norm = Math.min(Math.max((e.clientX - rect.left) / rect.width, 0), 1);
    pointerActiveRef.current = true;
    rawIndex.set(norm * (STEPS.length - 1));
  };

  return (
    <section id="timeline" ref={sectionRef} className="relative overflow-hidden bg-black py-28">
      <div className="section-shell text-center">
        <BlurFade yOffset={24}>
          <span className="section-pill">Interactive Dial · Move Mouse or Scroll</span>
          <h2 className="mt-5 text-3xl font-medium tracking-[-0.03em] sm:text-5xl lg:text-6xl">
            <span className="text-zinc-500">One run,</span>{' '}
            <span className="text-white">five seconds</span>
          </h2>
        </BlurFade>
      </div>

      <div
        onMouseMove={handleMouseMove}
        onMouseEnter={() => {
          pointerActiveRef.current = true;
        }}
        onMouseLeave={() => {
          pointerActiveRef.current = false;
        }}
        className="relative mt-12 h-[330px] w-full cursor-ew-resize select-none overflow-hidden"
      >
        <div
          className="pointer-events-none absolute inset-0 z-20"
          style={{
            background:
              'linear-gradient(90deg, #000000 0%, rgba(0,0,0,0.85) 8%, rgba(0,0,0,0) 24%, rgba(0,0,0,0) 76%, rgba(0,0,0,0.85) 92%, #000000 100%)'
          }}
        />

        {/* Zero-cost radial gradient glow (replaces expensive blur-[60px]) */}
        <div
          className="pointer-events-none absolute left-1/2 top-0 z-10 h-52 w-[420px] -translate-x-1/2"
          style={{
            background:
              'radial-gradient(ellipse at 50% 42%, rgba(139,92,246,0.34) 0%, rgba(0,0,0,0) 72%)'
          }}
        />

        <div className="pointer-events-none absolute left-1/2 top-10 z-30 flex -translate-x-1/2 flex-col items-center">
          <div className="h-2 w-2 rounded-full bg-violet-300" />
          <div className="h-14 w-[1.5px] bg-gradient-to-b from-violet-300 via-white to-transparent" />
        </div>

        <div
          className="absolute left-1/2 -translate-x-1/2"
          style={{ top: '92px', width: RADIUS * 2, height: RADIUS * 2 }}
        >
          <div className="absolute inset-0 rounded-full border border-white/15" />

          {/* GPU-only rotation MotionValue */}
          <motion.div
            style={{ rotate: wheelRotate, willChange: 'transform' }}
            className="absolute inset-0"
          >
            {TICKS.map((tick) => {
              const deg = tick * 2.375;
              const isMajor = tick % 8 === 0;
              return (
                <div
                  key={tick}
                  className="absolute left-1/2 top-0 origin-[50%_540px]"
                  style={{ transform: `translateX(-50%) rotate(${deg}deg)` }}
                >
                  <div
                    className={`${
                      isMajor ? 'h-8 w-[1.5px] bg-white/55' : 'h-4 w-px bg-white/22'
                    } -translate-y-1/2`}
                  />
                </div>
              );
            })}

            {STEPS.map((s, idx) => {
              const Icon = s.icon;
              const deg = idx * ARC_STEP_DEG;
              const isAct = idx === activeIdx;
              return (
                <div
                  key={s.phase}
                  className="absolute left-1/2 top-0 origin-[50%_540px]"
                  style={{ transform: `translateX(-50%) rotate(${deg}deg)` }}
                >
                  <button
                    type="button"
                    onClick={() => {
                      pointerActiveRef.current = true;
                      rawIndex.set(idx);
                    }}
                    className="group flex -translate-y-10 flex-col items-center focus:outline-none"
                  >
                    <span
                      className={`mb-3 whitespace-nowrap font-mono text-[11px] transition-colors ${
                        isAct ? 'font-semibold text-white' : 'text-zinc-500 group-hover:text-zinc-300'
                      }`}
                    >
                      {s.phase}
                    </span>
                    <span
                      className={`flex h-11 w-11 items-center justify-center rounded-full border transition-all duration-200 ${
                        isAct
                          ? 'scale-110 border-white bg-white text-black shadow-[0_0_24px_rgba(196,181,253,0.7)]'
                          : 'border-white/25 bg-[#09090d] text-zinc-400 group-hover:border-violet-400 group-hover:text-white'
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                    </span>
                  </button>
                </div>
              );
            })}
          </motion.div>
        </div>

        <div className="pointer-events-none absolute inset-x-0 bottom-5 z-30 mx-auto max-w-md px-6 text-center">
          <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-violet-300">
            {STEPS[activeIdx].phase}
          </div>
          <p className="mt-1 text-xl font-medium text-white">{STEPS[activeIdx].title}</p>
          <p className="mt-1 text-xs leading-relaxed text-zinc-400">{STEPS[activeIdx].desc}</p>
        </div>
      </div>
    </section>
  );
}
