import express from 'express';
import cors from 'cors';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { chromium } from 'playwright';
import { validateTargetUrl } from './security.js';
import { runRecon } from './recon.js';
import { buildAttackPlan } from './planner.js';
import { executeAttack } from './attacks/index.js';
import { computeResilienceScore } from './scoring.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const RUNS_DIR = path.join(__dirname, 'runs');
fs.mkdirSync(RUNS_DIR, { recursive: true });

const app = express();
const PORT = process.env.PORT || 8787;

app.use(cors());
app.use(express.json({ limit: '1mb' }));
app.use('/runs', express.static(RUNS_DIR));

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
const jobs = new Map();
let activeRun = false;

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, busy: activeRun, attacks: ALL_ATTACKS });
});

app.post('/api/recon', async (req, res) => {
  let browser;
  try {
    const url = validateTargetUrl(req.body?.url, req.body?.confirmedOwned);
    browser = await chromium.launch({
      headless: true,
      args: ['--no-sandbox', '--disable-dev-shm-usage']
    });
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    const recon = await runRecon(page, url);
    const plan = await buildAttackPlan(recon);
    await browser.close();
    res.json({ ok: true, recon, plan });
  } catch (err) {
    if (browser) await browser.close().catch(() => {});
    res.status(400).json({ ok: false, error: err.message });
  }
});

app.post('/api/run', async (req, res) => {
  if (activeRun) {
    return res.status(429).json({
      ok: false,
      error: 'Another chaos audit is running. Single-concurrency protects low-RAM hosts; retry in a moment.'
    });
  }

  let url;
  try {
    url = validateTargetUrl(req.body?.url, req.body?.confirmedOwned);
  } catch (err) {
    return res.status(400).json({ ok: false, error: err.message });
  }

  const requested = Array.isArray(req.body?.attacks) && req.body.attacks.length
    ? req.body.attacks.filter((a) => ALL_ATTACKS.includes(a))
    : ALL_ATTACKS;

  const jobId = `run-${Date.now()}`;
  const outDir = path.join(RUNS_DIR, jobId);
  fs.mkdirSync(outDir, { recursive: true });

  const job = {
    id: jobId,
    url,
    status: 'running',
    progress: 'Launching headless Chromium…',
    createdAt: new Date().toISOString(),
    recon: null,
    plan: null,
    results: [],
    error: null
  };
  jobs.set(jobId, job);
  res.json({ ok: true, jobId });

  activeRun = true;
  let browser;
  try {
    browser = await chromium.launch({
      headless: true,
      args: ['--no-sandbox', '--disable-dev-shm-usage']
    });

    job.progress = 'Running Recon Pass (Accessibility Tree + Network Spy)…';
    const reconPage = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    const recon = await runRecon(reconPage, url);
    job.recon = recon;
    job.plan = await buildAttackPlan(recon);
    await reconPage.close();

    for (const attackId of requested) {
      job.progress = `Executing impatient attack: ${attackId}…`;
      const result = await executeAttack({ browser, url, attackId, plan: job.plan, outDir });
      job.results.push({
        ...result,
        videoUrl: result.videoFile ? `/runs/${jobId}/${result.videoFile}` : null,
        beforeUrl: `/runs/${jobId}/${result.beforeImage}`,
        afterUrl: `/runs/${jobId}/${result.afterImage}`
      });
    }

    job.score = computeResilienceScore(job.results);
    job.status = 'completed';
    job.progress = 'Audit complete';
    fs.writeFileSync(path.join(outDir, 'report.json'), JSON.stringify(job, null, 2));
  } catch (err) {
    job.status = 'error';
    job.error = err.message;
    job.progress = 'Audit failed';
  } finally {
    if (browser) await browser.close().catch(() => {});
    activeRun = false;
  }
});

app.get('/api/jobs/:jobId', (req, res) => {
  const job = jobs.get(req.params.jobId);
  if (!job) return res.status(404).json({ ok: false, error: 'Job not found' });
  res.json({ ok: true, job });
});

app.listen(PORT, () => {
  console.log(`RAGECLICK Playwright runner listening on http://localhost:${PORT}`);
});
