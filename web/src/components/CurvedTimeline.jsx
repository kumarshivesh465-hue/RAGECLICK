import React, { useRef, useState, useEffect } from 'react';
import { useScroll, useSpring } from 'framer-motion';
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

const ARC_STEP_DEG = 19; // angular spacing between milestones on the rotating dial
const RADIUS = 540; // large sleek horizon curve

/**
 * TRUE interactive rotating curved ruler dial:
 * - Rotates continuously as you SCROLL through the section
 * - Rotates smoothly when you MOVE or DRAG your mouse across the dial
 * - Snaps smoothly to any node you CLICK
 */
export default function CurvedTimeline() {
  const sectionRef = useRef(null);
  const [targetIndex, setTargetIndex] = useState(2);
  const [isPointerControlling, setIsPointerControlling] = useState(false);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start']
  });

  // Smooth spring angle driving the physical dial rotation
  const dialProgress = useSpring(targetIndex, { stiffness: 90, damping: 20, mass: 0.9 });

  // Scroll automatically rotates the dial when user isn't hovering/scrubbing it
  useEffect(() => {
    const unsub = scrollYProgress.on('change', (v) => {
      if (isPointerControlling) return;
      const clamped = Math.min(Math.max((v - 0.18) / 0.64, 0), 1);
      const next = clamped * (STEPS.length - 1);
      setTargetIndex(next);
    });
    return () => unsub();
  }, [scrollYProgress, isPointerControlling]);

  useEffect(() => {
    dialProgress.set(targetIndex);
  }, [targetIndex, dialProgress]);

  const [renderPos, setRenderPos] = useState(2);
  useEffect(() => {
    const unsub = dialProgress.on('change', (v) => setRenderPos(v));
    return () => unsub();
  }, [dialProgress]);

  const activeIdx = Math.max(0, Math.min(STEPS.length - 1, Math.round(renderPos)));

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const norm = Math.min(Math.max((e.clientX - rect.left) / rect.width, 0), 1);
    setIsPointerControlling(true);
    setTargetIndex(norm * (STEPS.length - 1));
  };

  // Generate 72 fine tick marks on the curved wheel
  const ticks = Array.from({ length: 73 }, (_, i) => i - 36);

  return (
    <section id="timeline" ref={sectionRef} className="relative overflow-hidden bg-black py-28">
      <div className="section-shell text-center">
        <BlurFade yOffset={30}>
          <span className="section-pill">Interactive Dial · Move Mouse or Scroll</span>
          <h2 className="mt-5 text-3xl font-medium tracking-[-0.03em] sm:text-5xl lg:text-6xl">
            <span className="text-zinc-500">One run,</span>{' '}
            <span className="text-white">five seconds</span>
          </h2>
        </BlurFade>
      </div>

      {/* Full-bleed Interactive Rotating Dial Wheel */}
      <div
        onMouseMove={handleMouseMove}
        onMouseEnter={() => setIsPointerControlling(true)}
        onMouseLeave={() => setIsPointerControlling(false)}
        className="relative mt-12 h-[330px] w-full cursor-ew-resize select-none overflow-hidden"
      >
        {/* Left & Right edge black fade masks */}
        <div
          className="pointer-events-none absolute inset-0 z-20"
          style={{
            background:
              'linear-gradient(90deg, #000000 0%, rgba(0,0,0,0.85) 8%, rgba(0,0,0,0) 24%, rgba(0,0,0,0) 76%, rgba(0,0,0,0.85) 92%, #000000 100%)'
          }}
        />

        {/* Soft violet apex glow at top center pointer */}
        <div
          className="pointer-events-none absolute left-1/2 top-8 z-10 h-28 w-72 -translate-x-1/2 rounded-full blur-[60px]"
          style={{ background: 'rgba(139, 92, 246, 0.35)' }}
        />

        {/* Fixed center indicator needle */}
        <div className="pointer-events-none absolute left-1/2 top-10 z-30 flex -translate-x-1/2 flex-col items-center">
          <div className="h-2 w-2 rounded-full bg-violet-300 shadow-[0_0_16px_#c4b5fd]" />
          <div className="h-14 w-[1.5px] bg-gradient-to-b from-violet-300 via-white to-transparent" />
        </div>

        {/* Rotating physical wheel centered below the viewport */}
        <div
          className="absolute left-1/2 -translate-x-1/2"
          style={{ top: '92px', width: RADIUS * 2, height: RADIUS * 2 }}
        >
          {/* Main glowing horizon ring */}
          <div
            className="absolute inset-0 rounded-full border border-white/15"
            style={{
              boxShadow: 'inset 0 2px 60px rgba(139, 92, 246, 0.14)'
            }}
          />

          {/* Tick marks rotating with dial */}
          <div
            className="absolute inset-0"
            style={{ transform: `rotate(${-renderPos * ARC_STEP_DEG}deg)` }}
          >
            {ticks.map((tick) => {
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

            {/* Milestone Nodes & Timestamps mounted directly on the rotating wheel */}
            {STEPS.map((s, idx) => {
              const Icon = s.icon;
              const deg = idx * ARC_STEP_DEG;
              const dist = Math.abs(renderPos - idx);
              const isAct = dist < 0.48;
              return (
                <div
                  key={s.phase}
                  className="absolute left-1/2 top-0 origin-[50%_540px]"
                  style={{ transform: `translateX(-50%) rotate(${deg}deg)` }}
                >
                  <button
                    type="button"
                    onClick={() => {
                      setIsPointerControlling(true);
                      setTargetIndex(idx);
                    }}
                    className="group flex -translate-y-10 flex-col items-center focus:outline-none"
                  >
                    <span
                      className={`mb-3 whitespace-nowrap font-mono text-[11px] transition-all duration-200 ${
                        isAct
                          ? 'scale-110 font-semibold text-white'
                          : 'text-zinc-500 group-hover:text-zinc-300'
                      }`}
                    >
                      {s.phase}
                    </span>
                    <span
                      className={`flex h-11 w-11 items-center justify-center rounded-full border transition-all duration-300 ${
                        isAct
                          ? 'scale-110 border-white bg-white text-black shadow-[0_0_32px_rgba(196,181,253,0.95)]'
                          : 'border-white/25 bg-[#09090d] text-zinc-400 group-hover:border-violet-400 group-hover:text-white'
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                    </span>
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Active milestone detail locked beneath center needle */}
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
