import { computeResilienceScore } from './scoring.js';

function escapeHtml(val) {
  return String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Builds a self-contained, printable HTML scorecard for any RAGECLICK report.
 * Safe for PR attachments, PDF export (Ctrl+P), and recruiter review.
 */
export function buildPrintableHtmlReport(report) {
  const results = report?.results || [];
  const summary = computeResilienceScore(results);
  const gradeColor =
    summary.grade === 'A' || summary.grade === 'B'
      ? '#34d399'
      : summary.grade === 'C' || summary.grade === 'D'
      ? '#fbbf24'
      : '#f87171';

  const generated = report?.createdAt
    ? new Date(report.createdAt).toLocaleString()
    : new Date().toLocaleString();

  const rowsHtml = results
    .map((r) => {
      const statusColor =
        r.status === 'pass' ? '#34d399' : r.status === 'warn' ? '#fbbf24' : '#f87171';
      const pins = (r.failureTimestamps || []).map((t) => `${Number(t).toFixed(1)}s`).join(', ') || '—';
      const promptBlock =
        r.status !== 'pass' && r.fixPrompt
          ? `<details open class="prompt-box"><summary>Coding-Agent Fix Prompt</summary><pre>${escapeHtml(
              r.fixPrompt
            )}</pre></details>`
          : '';
      return `
      <section class="attack-card">
        <div class="attack-head">
          <div>
            <h3>${escapeHtml(r.title || r.id)}</h3>
            <div class="meta">Target: ${escapeHtml(r.target || 'Primary flow')} · Duration: ${escapeHtml(
              r.durationSec ?? '—'
            )}s · Failure Pin(s): ${escapeHtml(pins)}</div>
          </div>
          <div class="badges">
            <span class="pill" style="color:${statusColor};border-color:${statusColor}55;background:${statusColor}18">${escapeHtml(
              (r.status || 'pass').toUpperCase()
            )}</span>
            <span class="pill sev">${escapeHtml((r.severity || 'low').toUpperCase())}</span>
          </div>
        </div>
        <p><strong>Actual:</strong> ${escapeHtml(r.actual)}</p>
        <p class="muted"><strong>Expected:</strong> ${escapeHtml(r.expected)}</p>
        <p class="evidence"><strong>Evidence:</strong> <code>${escapeHtml(r.evidenceSummary || '—')}</code></p>
        ${promptBlock}
      </section>`;
    })
    .join('\n');

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>RAGECLICK Audit Report — Grade ${escapeHtml(summary.grade)} (${summary.score}/100)</title>
  <style>
    :root { color-scheme: dark; }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      padding: 40px 24px;
      background: #07070c;
      color: #f4f4f5;
      font-family: Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      line-height: 1.5;
    }
    .wrap { max-width: 980px; margin: 0 auto; }
    header {
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      align-items: center;
      gap: 20px;
      padding: 28px;
      border-radius: 20px;
      border: 1px solid #27272a;
      background: linear-gradient(135deg, #131120 0%, #09090e 100%);
      margin-bottom: 24px;
    }
    .brand { font-size: 12px; letter-spacing: 0.14em; text-transform: uppercase; color: #c4b5fd; font-weight: 700; }
    h1 { margin: 6px 0 4px; font-size: 28px; letter-spacing: -0.02em; }
    .url { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 13px; color: #a1a1aa; word-break: break-all; }
    .score-box {
      display: flex;
      align-items: center;
      gap: 16px;
      padding: 14px 20px;
      border-radius: 16px;
      border: 1px solid ${gradeColor}66;
      background: ${gradeColor}14;
    }
    .grade { font-size: 42px; font-weight: 800; line-height: 1; color: ${gradeColor}; }
    .score-num { font-family: ui-monospace, monospace; font-size: 22px; font-weight: 700; color: #fff; }
    .cap { font-size: 11px; color: ${gradeColor}; margin-top: 2px; }
    .kpis {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
      gap: 12px;
      margin-bottom: 24px;
    }
    .kpi {
      padding: 16px;
      border-radius: 14px;
      border: 1px solid #27272a;
      background: #0d0d14;
      font-family: ui-monospace, monospace;
    }
    .kpi span { display: block; font-size: 11px; color: #71717a; text-transform: uppercase; }
    .kpi strong { font-size: 24px; color: #fff; }
    .attack-card {
      padding: 20px 22px;
      border-radius: 16px;
      border: 1px solid #27272a;
      background: #0d0d14;
      margin-bottom: 14px;
      break-inside: avoid;
    }
    .attack-head {
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      align-items: flex-start;
      gap: 12px;
      margin-bottom: 10px;
    }
    h3 { margin: 0; font-size: 18px; }
    .meta { font-family: ui-monospace, monospace; font-size: 11px; color: #71717a; margin-top: 3px; }
    .badges { display: flex; gap: 6px; }
    .pill {
      padding: 3px 10px;
      border-radius: 999px;
      border: 1px solid #3f3f46;
      font-family: ui-monospace, monospace;
      font-size: 11px;
      font-weight: 700;
    }
    .pill.sev { color: #d4d4d8; background: #18181b; }
    p { margin: 6px 0; font-size: 14px; color: #e4e4e7; }
    .muted { color: #a1a1aa; font-size: 13px; }
    .evidence code {
      display: inline-block;
      margin-top: 2px;
      padding: 2px 8px;
      border-radius: 6px;
      background: #18181b;
      color: #c4b5fd;
      font-size: 12px;
    }
    .prompt-box {
      margin-top: 12px;
      border: 1px solid #7c3aed55;
      border-radius: 12px;
      background: #090812;
      padding: 10px 14px;
    }
    .prompt-box summary {
      cursor: pointer;
      font-family: ui-monospace, monospace;
      font-size: 11px;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: #c4b5fd;
    }
    pre {
      margin: 10px 0 0;
      white-space: pre-wrap;
      word-break: break-word;
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 12px;
      color: #e4e4e7;
    }
    footer {
      margin-top: 28px;
      padding-top: 16px;
      border-top: 1px solid #27272a;
      display: flex;
      justify-content: space-between;
      font-size: 12px;
      color: #71717a;
    }
    .print-btn {
      padding: 8px 14px;
      border-radius: 8px;
      border: 1px solid #3f3f46;
      background: #fff;
      color: #000;
      font-weight: 600;
      cursor: pointer;
    }
    @media print {
      body { background: #fff; color: #111; padding: 0; }
      header, .kpi, .attack-card, .prompt-box { background: #fff !important; border-color: #d4d4d8 !important; color: #111 !important; }
      p, pre, .score-num, .kpi strong { color: #111 !important; }
      .url, .muted, .meta { color: #52525b !important; }
      .print-btn { display: none; }
    }
  </style>
</head>
<body>
  <div class="wrap">
    <header>
      <div>
        <div class="brand">RAGECLICK · Impatient-User Chaos Audit Scorecard</div>
        <h1>${escapeHtml(summary.label)}</h1>
        <div class="url">${escapeHtml(report?.url || 'Unknown target')}</div>
        <div class="meta">Generated: ${escapeHtml(generated)} · Attacks executed: ${results.length}</div>
      </div>
      <div class="score-box">
        <div class="grade">${escapeHtml(summary.grade)}</div>
        <div>
          <div class="score-num">${summary.score}/100</div>
          <div class="cap">${escapeHtml(summary.capReason || 'Resilience Score')}</div>
        </div>
      </div>
    </header>

    <div class="kpis">
      <div class="kpi"><span>Passed</span><strong style="color:#34d399">${summary.passes}</strong></div>
      <div class="kpi"><span>Warnings</span><strong style="color:#fbbf24">${summary.warns}</strong></div>
      <div class="kpi"><span>Failed</span><strong style="color:#f87171">${summary.fails}</strong></div>
      <div class="kpi"><span>Critical / High</span><strong>${summary.criticalFails} / ${summary.highFails}</strong></div>
    </div>

    ${rowsHtml}

    <footer>
      <span>Generated by RAGECLICK Autonomous Chaos QA Engine</span>
      <button class="print-btn" onclick="window.print()">Print / Save PDF</button>
    </footer>
  </div>
</body>
</html>`;
}

export function downloadHtmlReport(report) {
  const html = buildPrintableHtmlReport(report);
  const summary = computeResilienceScore(report?.results || []);
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const a = document.createElement('a');
  const url = URL.createObjectURL(blob);
  a.href = url;
  a.download = `rageclick-scorecard-grade-${summary.grade}-${summary.score}.html`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function downloadMarkdownReport(report) {
  const results = report?.results || [];
  const summary = computeResilienceScore(results);
  const md = [
    `# RAGECLICK Chaos Audit Report`,
    `- **Target:** ${report?.url || 'Unknown'}`,
    `- **Generated:** ${report?.createdAt || new Date().toISOString()}`,
    `- **Resilience Score:** ${summary.score}/100 (Grade **${summary.grade}** — ${summary.label})`,
    summary.capReason ? `- **Score Cap:** ${summary.capReason}` : null,
    `- **Breakdown:** PASS ${summary.passes} · WARN ${summary.warns} · FAIL ${summary.fails}`,
    ``,
    ...results.map(
      (r) =>
        `## [${(r.status || 'pass').toUpperCase()}] ${r.title} (${r.severity})\n- **Actual:** ${r.actual}\n- **Expected:** ${r.expected}\n- **Evidence:** ${r.evidenceSummary}\n\n\`\`\`\n${r.fixPrompt || ''}\n\`\`\`\n`
    )
  ]
    .filter((line) => line !== null)
    .join('\n');

  const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
  const a = document.createElement('a');
  const url = URL.createObjectURL(blob);
  a.href = url;
  a.download = `rageclick-report-grade-${summary.grade}-${summary.score}.md`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
