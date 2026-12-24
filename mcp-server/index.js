import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { CallToolRequestSchema, ListToolsRequestSchema } from '@modelcontextprotocol/sdk/types.js';

const RUNNER_URL = process.env.RAGECLICK_RUNNER_URL || 'http://localhost:8787';

const server = new Server(
  { name: 'rageclick-mcp', version: '1.0.0' },
  { capabilities: { tools: {} } }
);

server.setRequestHandler(ListToolsRequestSchema, async () => ({
  tools: [
    {
      name: 'run_impatient_audit',
      description:
        'Runs RAGECLICK chaos attacks (double-click, back mid-submit, network drop, session expiry, input fuzz) on your own or demo web app and returns failures + coding-agent fix prompts.',
      inputSchema: {
        type: 'object',
        properties: {
          url: { type: 'string', description: 'Target URL (must be owned by you or a demo app)' },
          confirmedOwned: { type: 'boolean', description: 'Must be true to authorize testing' },
          attacks: {
            type: 'array',
            items: { type: 'string' },
            description: 'Optional subset of attacks: doubleClick, backMidSubmit, networkDrop, sessionExpiry, inputFuzz'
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

  // Poll until finished (max ~90s)
  for (let i = 0; i < 45; i++) {
    await new Promise((r) => setTimeout(r, 2000));
    const poll = await fetch(`${RUNNER_URL}/api/jobs/${started.jobId}`).then((r) => r.json());
    if (poll.job?.status === 'completed') {
      const summary = poll.job.results
        .map((r) => `[${r.status.toUpperCase()}] ${r.title}: ${r.actual}\nFix Prompt:\n${r.fixPrompt}`)
        .join('\n\n---\n\n');
      return { content: [{ type: 'text', text: summary }] };
    }
    if (poll.job?.status === 'error') {
      return { content: [{ type: 'text', text: `Audit failed: ${poll.job.error}` }], isError: true };
    }
  }
  return { content: [{ type: 'text', text: `Timed out waiting for job ${started.jobId}` }], isError: true };
});

const transport = new StdioServerTransport();
await server.connect(transport);
