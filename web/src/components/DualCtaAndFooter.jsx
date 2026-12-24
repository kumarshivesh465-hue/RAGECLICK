import React, { useRef, useState } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { Github, Terminal, Play, ArrowUpRight, Check, ShieldCheck } from 'lucide-react';
import { RageLogo } from './Navbar.jsx';
import BlurFade from './BlurFade.jsx';

export default function DualCtaAndFooter({ onOpenAudit, onOpenMcp }) {
  const sectionRef = useRef(null);
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end end']
  });

  const leftCardY = useTransform(scrollYProgress, [0, 1], [65, 0]);
  const rightCardY = useTransform(scrollYProgress, [0, 1], [95, 0]);

  const handleSub = (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail('');
    setTimeout(() => setSubscribed(false), 3000);
  };

  return (
    <>
      <section ref={sectionRef} className="relative w-full overflow-hidden bg-black py-32">
        <div className="section-shell">
          <BlurFade className="mb-14 text-center" yOffset={34}>
            <span className="section-pill">Get Started</span>
            <h2 className="mt-5 text-4xl font-medium tracking-[-0.03em] sm:text-5xl lg:text-6xl">
              <span className="text-white">Break it</span>{' '}
              <span className="text-zinc-400">with RAGECLICK</span>
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-base text-zinc-400">
              Launch an audit against your local build, inspect real WebM replays, or wire our MCP
              tool directly into your coding agent workflow.
            </p>
          </BlurFade>

          <div className="grid gap-7 md:grid-cols-2">
            {/* Left Realistic Studio-Lit Violet Glass Hardware Card */}
            <motion.div
              style={{ y: leftCardY }}
              initial={{ opacity: 0, scale: 0.94 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: false, amount: 0.15 }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              className="cta-violet-card flex min-h-[420px] flex-col items-center justify-between p-10 text-center sm:p-12"
            >
              {/* Soft specular top edge rim highlight */}
              <div className="pointer-events-none absolute inset-x-12 top-0 h-px bg-gradient-to-r from-transparent via-white/45 to-transparent" />

              <div className="relative z-10">
                <h3 className="text-3xl font-medium tracking-tight text-white">
                  Try the Live Chaos Audit
                </h3>
                <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-zinc-200/85">
                  Run our 5 impatient-user attacks against NovaCart or any demo URL you own and
                  inspect exact failure pins.
                </p>
                <div className="mt-7 flex flex-wrap justify-center gap-3.5">
                  <button
                    onClick={onOpenAudit}
                    className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-semibold text-black shadow-[0_8px_30px_rgba(255,255,255,0.28)] transition hover:bg-zinc-200"
                  >
                    <Play className="h-4 w-4" />
                    Launch Audit
                  </button>
                  <a
                    href="#showcase"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-white/30 bg-black/45 px-6 py-3 text-sm font-medium text-white backdrop-blur-md transition hover:bg-white/15"
                  >
                    Replay Studio <ArrowUpRight className="h-4 w-4" />
                  </a>
                </div>
              </div>

              {/* Realistic Layered Isometric Floating Console Deck */}
              <div className="animate-float-slow relative z-10 mt-10 flex h-36 w-full max-w-sm items-center justify-center">
                <div className="iso-slab relative h-28 w-56 rounded-2xl bg-gradient-to-br from-white via-zinc-300 to-violet-500 p-[2px] shadow-[0_28px_70px_rgba(0,0,0,0.85),0_0_50px_rgba(196,181,253,0.45)]">
                  <div className="flex h-full w-full flex-col justify-between rounded-[14px] bg-[#0a0814] p-4">
                    <div className="flex items-center justify-between">
                      <span className="h-2 w-12 rounded-full bg-white/35" />
                      <span className="h-2 w-2 rounded-full bg-red-400 shadow-[0_0_8px_#f87171]" />
                    </div>
                    <div className="space-y-1.5">
                      <div className="h-2 w-full rounded bg-violet-400/55" />
                      <div className="h-2 w-4/5 rounded bg-white/20" />
                    </div>
                    <div className="font-mono text-[9px] text-violet-200">
                      POST /api/orders ×3 · DUP
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Right Realistic Studio-Lit Violet Glass Hardware Card */}
            <motion.div
              style={{ y: rightCardY }}
              initial={{ opacity: 0, scale: 0.94 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: false, amount: 0.15 }}
              transition={{ duration: 0.7, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
              className="cta-violet-card flex min-h-[420px] flex-col items-center justify-between p-10 text-center sm:p-12"
            >
              <div className="pointer-events-none absolute inset-x-12 top-0 h-px bg-gradient-to-r from-transparent via-white/45 to-transparent" />

              <div className="relative z-10">
                <h3 className="text-3xl font-medium tracking-tight text-white">
                  Plug Into Coding Agents
                </h3>
                <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-zinc-200/85">
                  Add RAGECLICK as a native MCP server so coding agents automatically test, inspect
                  traces, and patch regressions.
                </p>
                <div className="mt-7 flex justify-center">
                  <button
                    onClick={onOpenMcp}
                    className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-black/45 px-6 py-3 text-sm font-medium text-white backdrop-blur-md transition hover:bg-white hover:text-black"
                  >
                    <Terminal className="h-4 w-4" />
                    Copy MCP Config
                  </button>
                </div>
              </div>

              <div
                className="animate-float-slow relative z-10 mt-10 flex h-36 w-full max-w-sm items-center justify-center"
                style={{ animationDelay: '1.1s' }}
              >
                <div className="iso-slab relative flex h-28 w-28 items-center justify-center rounded-3xl bg-gradient-to-br from-white via-violet-200 to-violet-700 p-[2px] shadow-[0_28px_70px_rgba(0,0,0,0.9),0_0_60px_rgba(167,139,250,0.55)]">
                  <div className="flex h-full w-full items-center justify-center rounded-[22px] bg-[#0b0916]">
                    <Terminal className="h-10 w-10 text-violet-200" />
                  </div>
                </div>
                <div className="ml-4 rounded-xl border border-white/20 bg-black/60 px-3.5 py-2 font-mono text-[11px] text-zinc-200 backdrop-blur-md">
                  <span className="inline-flex items-center gap-1.5">
                    <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
                    run_impatient_audit
                  </span>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      <footer className="w-full border-t border-white/[0.08] bg-black py-16">
        <div className="section-shell">
          <div className="flex flex-col justify-between gap-10 md:flex-row md:items-center">
            <div>
              <div className="flex items-center gap-3">
                <RageLogo size={28} />
                <span className="text-lg font-semibold tracking-tight text-white">RAGECLICK</span>
              </div>
              <p className="mt-2.5 max-w-md text-sm text-zinc-400">
                Autonomous impatient QA engine. Playwright recon, chaos testing, black-box replays,
                and MCP agent workflows.
              </p>
              <div className="mt-5 flex items-center gap-3">
                <a
                  href="https://github.com/kumarshivesh465-hue/RAGECLICK"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 text-zinc-300 transition hover:border-white/40 hover:text-white"
                  aria-label="GitHub Repository"
                >
                  <Github className="h-4 w-4" />
                </a>
                <button
                  onClick={onOpenMcp}
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 text-zinc-300 transition hover:border-white/40 hover:text-white"
                  aria-label="MCP"
                >
                  <Terminal className="h-4 w-4" />
                </button>
              </div>
            </div>

            <form onSubmit={handleSub} className="w-full max-w-md">
              <p className="text-base font-medium text-white">Get chaos testing updates</p>
              <p className="mt-1 text-sm text-zinc-500">New Playwright attacks &amp; MCP recipes.</p>
              <div className="mt-4 flex gap-2.5">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  className="min-w-0 flex-1 rounded-xl border border-white/18 bg-[#0c0c14] px-4 py-3 text-sm text-white outline-none focus:border-violet-400"
                />
                <button
                  type="submit"
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-white px-6 py-3 text-sm font-semibold text-black transition hover:bg-zinc-200"
                >
                  {subscribed ? (
                    <>
                      <Check className="h-4 w-4" /> Saved
                    </>
                  ) : (
                    'Subscribe'
                  )}
                </button>
              </div>
            </form>
          </div>

          <div className="mt-12 flex flex-col justify-between gap-2 border-t border-white/[0.08] pt-6 text-xs text-zinc-500 sm:flex-row">
            <span>© 2026 RAGECLICK. Full-Stack Engineering &amp; Portfolio Showcase.</span>
            <div className="flex gap-6">
              <span>Playwright + React + Docker + MCP</span>
              <span>Test only owned / demo apps</span>
            </div>
          </div>
        </div>
      </footer>
    </>
  );
}
