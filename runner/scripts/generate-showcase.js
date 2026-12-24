import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { chromium } from 'playwright';
import { runRecon } from '../recon.js';
import { buildAttackPlan } from '../planner.js';
import { executeAttack } from '../attacks/index.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const TARGET_URL = process.env.DEMO_URL || 'http://localhost:4174';
const OUT_DIR = path.resolve(__dirname, '../../web/public/showcase/novacart');

fs.mkdirSync(OUT_DIR, { recursive: true });

async function main() {
  console.log(`Generating real Playwright showcase against ${TARGET_URL}...`);
  const browser = await chromium.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-dev-shm-usage']
  });

  try {
    const reconPage = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    const recon = await runRecon(reconPage, TARGET_URL);
    const plan = await buildAttackPlan(recon);
    await reconPage.close();

    const attacks = ['doubleClick', 'backMidSubmit', 'networkDrop', 'sessionExpiry', 'inputFuzz'];
    const results = [];
    for (const id of attacks) {
      // Reset demo app between attacks so each clip is crisp
      await fetch(`${TARGET_URL}/api/reset`, { method: 'POST' }).catch(() => {});
      console.log(`  → Running attack: ${id}`);
      const r = await executeAttack({ browser, url: TARGET_URL, attackId: id, plan, outDir: OUT_DIR });
      results.push({
        ...r,
        videoUrl: r.videoFile ? `/showcase/novacart/${r.videoFile}` : null,
        beforeUrl: `/showcase/novacart/${r.beforeImage}`,
        afterUrl: `/showcase/novacart/${r.afterImage}`
      });
    }

    const report = {
      id: 'showcase-novacart',
      url: TARGET_URL,
      status: 'completed',
      createdAt: new Date().toISOString(),
      recon,
      plan,
      results
    };
    fs.writeFileSync(path.join(OUT_DIR, 'report.json'), JSON.stringify(report, null, 2));
    console.log(`Showcase saved to ${OUT_DIR}/report.json`);
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
