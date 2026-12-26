import React, { useState } from 'react';
import { motion, useScroll, useSpring } from 'framer-motion';
import { Menu, X, Terminal } from 'lucide-react';

export function RageLogo({ size = 32 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="rcViolet" x1="0" y1="0" x2="36" y2="36" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="45%" stopColor="#C4B5FD" />
          <stop offset="100%" stopColor="#7C3AED" />
        </linearGradient>
      </defs>
      <path
        d="M18 3L31 10.5V25.5L18 33L5 25.5V10.5L18 3Z"
        stroke="url(#rcViolet)"
        strokeWidth="2.2"
        fill="rgba(139,92,246,0.18)"
      />
      <path d="M18 3V18M18 18L31 10.5M18 18L5 10.5" stroke="url(#rcViolet)" strokeWidth="1.8" />
      <circle cx="18" cy="18" r="3.4" fill="#FFFFFF" />
    </svg>
  );
}

export default function Navbar({ onOpenAudit, onOpenMcp }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 160, damping: 28, restDelta: 0.001 });

  const navLinks = [
    { label: 'Capabilities', href: '#features' },
    { label: 'Architecture', href: '#architecture' },
    { label: 'Ecosystem', href: '#ecosystem' },
    { label: 'Replay Studio', href: '#showcase' },
    { label: 'Dial', href: '#timeline' }
  ];

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-white/[0.08] bg-black">
      <div className="section-shell flex h-[74px] items-center justify-between">
        <a href="#top" className="group flex shrink-0 items-center gap-3 whitespace-nowrap">
          <div className="transition-transform duration-300 group-hover:rotate-12">
            <RageLogo size={32} />
          </div>
          <span className="text-lg font-semibold tracking-tight text-white">RAGECLICK</span>
        </a>

        <nav className="hidden items-center gap-8 lg:flex">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="whitespace-nowrap text-[15px] font-medium text-zinc-300 transition hover:text-white"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-3">
          <button
            onClick={onOpenMcp}
            className="hidden items-center gap-2 whitespace-nowrap rounded-full border border-white/18 bg-white/[0.05] px-4 py-2 text-[14px] font-medium text-zinc-100 transition hover:border-violet-400/60 hover:bg-violet-500/15 sm:inline-flex"
          >
            <Terminal className="h-4 w-4 shrink-0 text-violet-300" />
            MCP
          </button>
          <button
            onClick={onOpenAudit}
            className="whitespace-nowrap rounded-full border border-white/25 bg-white/[0.08] px-5 py-2 text-[14px] font-medium text-white transition hover:bg-white hover:text-black"
          >
            Run Live Audit
          </button>
          <button
            onClick={() => setMenuOpen((v) => !v)}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/15 text-zinc-200 transition hover:bg-white/10 hover:text-white lg:hidden"
            aria-label="Toggle menu"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Scroll-linked top hairline glow progress bar */}
      <motion.div
        style={{ scaleX, transformOrigin: '0% 50%' }}
        className="h-[2px] w-full bg-gradient-to-r from-violet-600 via-fuchsia-400 to-white shadow-[0_0_14px_rgba(167,139,250,0.9)]"
      />

      {menuOpen && (
        <div className="border-t border-white/10 bg-black px-6 py-5 lg:hidden">
          <div className="flex flex-col gap-3.5">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className="text-base text-zinc-200 hover:text-white"
              >
                {link.label}
              </a>
            ))}
            <button
              onClick={() => {
                setMenuOpen(false);
                onOpenMcp();
              }}
              className="mt-1 w-fit text-base text-violet-300"
            >
              Connect MCP Server
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
