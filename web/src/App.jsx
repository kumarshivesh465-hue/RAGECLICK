import React, { useEffect, useState } from 'react';
import { ReactLenis } from 'lenis/react';
import 'lenis/dist/lenis.css';
import Navbar from './components/Navbar.jsx';
import OrbitalCore from './components/OrbitalCore.jsx';
import LogoMarquee from './components/LogoMarquee.jsx';
import FeaturesBento from './components/FeaturesBento.jsx';
import ArchitectureStack from './components/ArchitectureStack.jsx';
import EcosystemDiorama from './components/EcosystemDiorama.jsx';
import ReplayShowcase from './components/ReplayShowcase.jsx';
import CurvedTimeline from './components/CurvedTimeline.jsx';
import StatsBento from './components/StatsBento.jsx';
import PostCarousel from './components/PostCarousel.jsx';
import DualCtaAndFooter from './components/DualCtaAndFooter.jsx';
import AuditModal from './components/AuditModal.jsx';
import McpModal from './components/McpModal.jsx';
import { DEFAULT_REPORT } from './data/showcase.js';

export default function App() {
  const [report, setReport] = useState(DEFAULT_REPORT);
  const [auditOpen, setAuditOpen] = useState(false);
  const [mcpOpen, setMcpOpen] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onChange = (e) => setReducedMotion(e.matches);
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, []);

  // Auto-load real Playwright-captured showcase report if present in public/showcase/novacart/
  useEffect(() => {
    fetch('/showcase/novacart/report.json')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.results?.length) setReport(data);
      })
      .catch(() => {
        // Fallback to built-in interactive showcase report
      });
  }, []);

  const jumpShowcase = () => {
    document.getElementById('showcase')?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
  };

  const content = (
    <div className="min-h-screen bg-black text-white">
      <Navbar onOpenAudit={() => setAuditOpen(true)} onOpenMcp={() => setMcpOpen(true)} />

      <main>
        <OrbitalCore onOpenAudit={() => setAuditOpen(true)} onJumpShowcase={jumpShowcase} />
        <LogoMarquee />
        <FeaturesBento />
        <ArchitectureStack />
        <EcosystemDiorama
          onOpenAudit={() => setAuditOpen(true)}
          onOpenMcp={() => setMcpOpen(true)}
        />
        <ReplayShowcase report={report} onOpenAudit={() => setAuditOpen(true)} />
        <CurvedTimeline />
        <StatsBento />
        <PostCarousel onSelectCase={() => jumpShowcase()} />
        <DualCtaAndFooter onOpenAudit={() => setAuditOpen(true)} onOpenMcp={() => setMcpOpen(true)} />
      </main>

      <AuditModal
        open={auditOpen}
        onClose={() => setAuditOpen(false)}
        onReportReady={(r) => setReport(r)}
      />
      <McpModal open={mcpOpen} onClose={() => setMcpOpen(false)} />
    </div>
  );

  if (reducedMotion) return content;

  return (
    <ReactLenis
      root
      options={{
        lerp: 0.085,
        duration: 1.15,
        smoothWheel: true,
        touchMultiplier: 1.4
      }}
    >
      {content}
    </ReactLenis>
  );
}
