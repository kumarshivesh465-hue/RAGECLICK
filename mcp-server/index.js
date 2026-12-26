import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { CallToolRequestSchema, ListToolsRequestSchema } from '@modelcontextprotocol/sdk/types.js';
import { computeResilienceScore } from '../runner/scoring.js';

const RUNNER_URL = process.env.RAGECLICK_RUNNER_URL || 'http://localhost:8787';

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

const server = new Server(
  { name: 'rageclick-mcp', version: '1.1.0' },
  { capabilities: { tools: {} } }
);

server.setRequestHandler(ListToolsRequestSchema, async () => ({
  tools: [
    {
      name: 'run_impatient_audit',
      description:
        'Runs up to 11 RAGECLICK chaos attacks (double-click, back mid-submit, network drop, session expiry, input fuzz, slow 3G race, rage refresh, mobile viewport, multi-tab conflict, bad-format chaos, PWA offline) on your own or demo web app and returns a 0–100 Resilience Score, letter grade, failures, and coding-agent fix prompts.',
      inputSchema: {
        type: 'object',
        properties: {
          url: { type: 'string', description: 'Target URL (must be owned by you or an authorized demo app)' },
          confirmedOwned: { type: 'boolean', description: 'Must be true to authorize testing' },
          attacks: {
            type: 'array',
            items: { type: 'string', enum: ALL_ATTACKS },
            description: `Optional subset of attacks (defaults to all 11): ${ALL_ATTACKS.join(', ')}`
          }
        },
        required: ['url', 'confirmedOwned']
      }
    }
  ]
}));

server.setRequestHandler(CallToolRequestSchema, async (req) => {
  if (req.params.name !== 'run_impatient_audit') {
    throw new Error(`Unknown tool: ${req.params.name}`);
  }
  const { url, confirmedOwned, attacks } = req.params.arguments || {};
  const startRes = await fetch(`${RUNNER_URL}/api/run`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ url, confirmedOwned, attacks })
  });
  const started = await startRes.json();
  if (!started.ok) {
    return { content: [{ type: 'text', text: `Error: ${started.error}` }], isError: true };
  }

  // Poll until finished (max ~190s for all 11 attacks)
  for (let i = 0; i < 95; i++) {
    await new Promise((r) => setTimeout(r, 2000));
    const poll = await fetch(`${RUNNER_URL}/api/jobs/${started.jobId}`).then((r) => r.json());
    if (poll.job?.status === 'completed') {
      const score = poll.job.score || computeResilienceScore(poll.job.results);
      const header = `RAGECLICK Verdict: ${score.label} | Score: ${score.score}/100 (Grade ${score.grade})${
        score.capReason ? ` — ${score.capReason}` : ''
      }\nPASS: ${score.passes} | WARN: ${score.warns} | FAIL: ${score.fails}\n`;
      const details = poll.job.results
        .map(
          (r) =>
            `[${r.status.toUpperCase()} · ${r.severity}] ${r.title}: ${r.actual}\nEvidence: ${r.evidenceSummary}\nFix Prompt:\n${r.fixPrompt}`
        )
        .join('\n\n---\n\n');
      return { content: [{ type: 'text', text: `${header}\n${details}` }] };
    }
    if (poll.job?.status === 'error') {
      return { content: [{ type: 'text', text: `Audit failed: ${poll.job.error}` }], isError: true };
    }
  }
  return { content: [{ type: 'text', text: `Timed out waiting for job ${started.jobId}` }], isError: true };
});

const transport = new StdioServerTransport();
await server.connect(transport);
