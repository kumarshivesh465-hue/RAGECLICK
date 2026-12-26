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
  const [tierReports, setTierReports] = useState({});
  const [liveReport, setLiveReport] = useState(null);
  const [activeTier, setActiveTier] = useState('novacart');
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

  // Preload all 3 real Playwright showcase tiers (GOOD / MEDIUM / VERY BAD)
  useEffect(() => {
    const tiers = ['good', 'medium', 'novacart'];
    Promise.all(
      tiers.map((key) =>
        fetch(`/showcase/${key}/report.json`)
          .then((res) => (res.ok ? res.json() : null))
          .then((data) => [key, data?.results?.length ? data : null])
          .catch(() => [key, null])
      )
    ).then((entries) => {
      const map = {};
      for (const [k, v] of entries) {
        if (v) map[k] = v;
      }
      setTierReports(map);
      if (map.novacart) setReport(map.novacart);
    });
  }, []);

  const handleSelectTier = (tier) => {
    setActiveTier(tier);
    if (tier === 'live' && liveReport) {
      setReport(liveReport);
      return;
    }
    if (tierReports[tier]) {
      setReport(tierReports[tier]);
      return;
    }
    fetch(`/showcase/${tier}/report.json`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.results?.length) {
          setTierReports((prev) => ({ ...prev, [tier]: data }));
          setReport(data);
        }
      })
      .catch(() => {});
  };

  const handleReportReady = (r) => {
    setLiveReport(r);
    setActiveTier('live');
    setReport(r);
  };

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
        <ReplayShowcase
          report={report}
          activeTier={activeTier}
          onSelectTier={handleSelectTier}
          hasLiveReport={Boolean(liveReport)}
          tierReports={tierReports}
          onOpenAudit={() => setAuditOpen(true)}
        />
        <CurvedTimeline />
        <StatsBento />
        <PostCarousel onSelectCase={() => jumpShowcase()} />
        <DualCtaAndFooter onOpenAudit={() => setAuditOpen(true)} onOpenMcp={() => setMcpOpen(true)} />
      </main>

      <AuditModal
        open={auditOpen}
        onClose={() => setAuditOpen(false)}
        onReportReady={handleReportReady}
      />
      <McpModal open={mcpOpen} onClose={() => setMcpOpen(false)} />
    </div>
  );

  if (reducedMotion) return content;

  return (
    <ReactLenis
      root
      options={{
        lerp: 0.14,
        smoothWheel: true,
        syncTouch: false
      }}
    >
      {content}
    </ReactLenis>
  );
}
