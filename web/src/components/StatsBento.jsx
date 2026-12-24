import React, { useEffect, useRef, useState } from 'react';
import { motion, useInView, useScroll, useTransform } from 'framer-motion';
import { Check } from 'lucide-react';
import BlurFade from './BlurFade.jsx';

function CountUp({ end, suffix = '' }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.25 });
  const [val, setVal] = useState(0);

  useEffect(() => {
    if (!inView) return;
    const duration = 1200;
    const t0 = performance.now();
    const tick = (now) => {
      const p = Math.min((now - t0) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      setVal(Math.round(eased * end));
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, [inView, end]);

  return (
    <span ref={ref} className="tabular-nums">
      {val}
      {suffix}
    </span>
  );
}

export default function StatsBento() {
  const sectionRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start']
  });
  const leftY = useTransform(scrollYProgress, [0, 1], [65, -45]);
  const rightY = useTransform(scrollYProgress, [0, 1], [95, -55]);

  return (
    <section ref={sectionRef} className="relative w-full overflow-hidden bg-black py-32">
      {/* Zero-cost radial ambient violet wash (no heavy GPU blur filter) */}
      <div
        className="pointer-events-none absolute right-[-10%] top-1/2 h-[600px] w-[800px] -translate-y-1/2"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(124,58,237,0.16) 0%, rgba(0,0,0,0) 70%)'
        }}
      />

      <div className="section-shell grid items-center gap-14 lg:grid-cols-12">
        <motion.div
          style={{ y: leftY }}
          initial={{ opacity: 0, x: -40 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: false, amount: 0.2 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-5"
        >
          <BlurFade yOffset={28}>
            <span className="section-pill">Why It Matters</span>
            <h2 className="mt-6 text-4xl font-medium leading-[1.08] tracking-[-0.03em] sm:text-5xl lg:text-6xl">
              <span className="text-white">A New Frontier</span>
              <br />
              <span className="text-zinc-500">for</span> <span className="text-white">QA Speed</span>
            </h2>
          </BlurFade>
          <p className="mt-5 max-w-lg text-base leading-relaxed text-zinc-400">
            Teams ship AI-generated interfaces faster than humans can manually click every edge
            case. RAGECLICK turns chaotic real-world behavior into reproducible proof.
          </p>
        </motion.div>

        <motion.div style={{ y: rightY }} className="grid gap-6 sm:grid-cols-2 lg:col-span-7">
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.95 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: false, amount: 0.2 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="obsidian-card obsidian-card-glow flex items-center justify-between p-10 sm:col-span-2"
          >
            <div className="relative z-10">
              <div className="text-6xl font-medium tracking-tight text-white sm:text-7xl">
                <CountUp end={76} suffix="%" />
              </div>
              <p className="mt-3 text-base text-zinc-300">
                Developers generating code faster than they can verify it
              </p>
              <p className="mt-1 font-mono text-xs text-zinc-500">Source: Sonar Developer Survey</p>
            </div>
            <div className="relative z-10 hidden h-32 w-40 items-center justify-center sm:flex">
              <div className="animate-float-slow flex h-28 w-36 -rotate-6 items-center justify-center rounded-2xl border border-violet-300/50 bg-gradient-to-br from-violet-500/45 via-indigo-900/60 to-black shadow-[0_0_65px_rgba(139,92,246,0.55)]">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-black shadow-xl">
                  <Check className="h-6 w-6" />
                </div>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 55, scale: 0.94 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: false, amount: 0.2 }}
            transition={{ duration: 0.65, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
            className="obsidian-card obsidian-card-glow p-9"
          >
            <div className="relative z-10 text-5xl font-medium tracking-tight text-white sm:text-6xl">
              <CountUp end={11} suffix="×" />
            </div>
            <p className="relative z-10 mt-3 text-base text-zinc-400">Scripted impatient attacks</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 55, scale: 0.94 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: false, amount: 0.2 }}
            transition={{ duration: 0.65, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="obsidian-card obsidian-card-glow p-9"
          >
            <div className="relative z-10 text-5xl font-medium tracking-tight text-white sm:text-6xl">
              &lt;<CountUp end={60} suffix="s" />
            </div>
            <p className="relative z-10 mt-3 text-base text-zinc-400">
              Full recon, replay &amp; fix prompt
            </p>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
