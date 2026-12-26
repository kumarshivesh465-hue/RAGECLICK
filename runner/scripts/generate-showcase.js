import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { chromium } from 'playwright';
import { runRecon } from '../recon.js';
import { buildAttackPlan } from '../planner.js';
import { executeAttack } from '../attacks/index.js';
import { computeResilienceScore } from '../scoring.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const BASE_URL = (process.env.DEMO_URL || 'http://localhost:4174').replace(/\/+$/, '');
const SHOWCASE_ROOT = path.resolve(__dirname, '../../web/public/showcase');

const ALL_ATTACKS = [
  'doubleClick',
  'backMidSubmit',
  'networkDrop',
  'sessionExpiry',
  'inputFuzz',
  'slow3gRace',
  'rageRefresh',
  'mobileViewport',
  'multiTabConflict',
  'badFormatChaos',
  'pwaOffline'
];

const TIERS = [
  { key: 'good', path: '/good', label: 'VaultPay (GOOD)' },
  { key: 'medium', path: '/medium', label: 'SwiftBill (MEDIUM)' },
  { key: 'novacart', path: '/bad', label: 'NovaCart (VERY BAD)' }
];

async function captureTier(browser, tier) {
  const targetUrl = `${BASE_URL}${tier.path}`;
  const outDir = path.join(SHOWCASE_ROOT, tier.key);
  fs.rmSync(outDir, { recursive: true, force: true });
  fs.mkdirSync(outDir, { recursive: true });

  console.log(`\n=== Capturing ${tier.label} → ${targetUrl} ===`);
  await fetch(`${BASE_URL}/api/reset`, { method: 'POST' }).catch(() => {});

  const reconPage = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  const recon = await runRecon(reconPage, targetUrl);
  const plan = await buildAttackPlan(recon);
  await reconPage.close();

  const results = [];
  for (const id of ALL_ATTACKS) {
    await fetch(`${BASE_URL}/api/reset`, { method: 'POST' }).catch(() => {});
    console.log(`  → [${tier.key}] ${id}`);
    const r = await executeAttack({ browser, url: targetUrl, attackId: id, plan, outDir });
    results.push({
      ...r,
      videoUrl: r.videoFile ? `/showcase/${tier.key}/${r.videoFile}` : null,
      beforeUrl: `/showcase/${tier.key}/${r.beforeImage}`,
      afterUrl: `/showcase/${tier.key}/${r.afterImage}`
    });
  }

  const score = computeResilienceScore(results);
  const report = {
    id: `showcase-${tier.key}`,
    tier: tier.key,
    url: targetUrl,
    status: 'completed',
    createdAt: new Date().toISOString(),
    score,
    recon,
    plan,
    results
  };
  fs.writeFileSync(path.join(outDir, 'report.json'), JSON.stringify(report, null, 2));
  console.log(
    `  ✓ Saved ${tier.key}/report.json — Score: ${score.score}/100 (${score.grade}) | PASS:${score.passes} WARN:${score.warns} FAIL:${score.fails}`
  );
  return report;
}

async function main() {
  const only = process.argv.slice(2);
  const selected = only.length ? TIERS.filter((t) => only.includes(t.key)) : TIERS;

  const browser = await chromium.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-dev-shm-usage']
  });

  try {
    for (const tier of selected) {
      await captureTier(browser, tier);
    }
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
