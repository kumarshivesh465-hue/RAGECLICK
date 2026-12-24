import React, { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';

const STACK = [
  { name: 'Playwright', tag: 'Automation' },
  { name: 'React 18', tag: 'UI Engine' },
  { name: 'Vite', tag: 'Build' },
  { name: 'Framer Motion', tag: 'Choreography' },
  { name: 'Docker', tag: 'Isolated Runner' },
  { name: 'MCP Server', tag: 'Agent Tool' },
  { name: 'Express', tag: 'Job Queue' },
  { name: 'Chromium CDP', tag: 'Offline Sim' }
];

export default function LogoMarquee() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start']
  });
  const xDrift = useTransform(scrollYProgress, [0, 1], [60, -60]);
  const opacity = useTransform(scrollYProgress, [0, 0.25, 0.85, 1], [0.2, 1, 1, 0.35]);

  const items = [...STACK, ...STACK];
  return (
    <section ref={ref} className="relative overflow-hidden bg-black py-16">
      <motion.div style={{ opacity }}>
        <p className="mb-7 text-center text-xs font-medium tracking-wide text-zinc-500">
          Powered by modern automation &amp; agent infrastructure
        </p>
        <div className="marquee-mask w-full overflow-hidden">
          <motion.div style={{ x: xDrift }}>
            <div className="flex w-max animate-marquee items-center gap-4">
              {items.map((item, idx) => (
                <div
                  key={`${item.name}-${idx}`}
                  className="flex h-20 min-w-[210px] flex-col items-center justify-center rounded-2xl border border-white/[0.08] bg-[#0B0B0F] px-8 transition hover:border-violet-500/45"
                >
                  <span className="text-base font-semibold tracking-tight text-zinc-100">
                    {item.name}
                  </span>
                  <span className="mt-0.5 font-mono text-[10px] text-zinc-500">{item.tag}</span>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </motion.div>
    </section>
  );
}
