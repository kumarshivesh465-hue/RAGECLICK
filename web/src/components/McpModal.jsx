import React, { useEffect, useState } from 'react';
import { X, Copy, Check, Terminal } from 'lucide-react';

const MCP_SNIPPET = `{
  "mcpServers": {
    "rageclick": {
      "command": "node",
      "args": ["./mcp-server/index.js"],
      "env": {
        "RAGECLICK_RUNNER_URL": "http://localhost:8787"
      }
    }
  }
}`;

export default function McpModal({ open, onClose }) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const copy = async () => {
    await navigator.clipboard.writeText(MCP_SNIPPET);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/82 p-4 backdrop-blur-md sm:p-6"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-2xl rounded-[2rem] border border-white/18 bg-[#0c0c13] p-8 shadow-[0_40px_140px_rgba(124,58,237,0.3)] sm:p-10"
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute right-6 top-6 z-20 flex h-10 w-10 items-center justify-center rounded-full border border-white/15 text-zinc-300 hover:bg-white/10 hover:text-white"
          aria-label="Close"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="flex items-center gap-2 text-violet-300">
          <Terminal className="h-5 w-5" />
          <span className="font-mono text-sm uppercase tracking-wider">MCP Server Integration</span>
        </div>
        <h3 className="mt-3 text-3xl font-semibold tracking-tight text-white">
          Run RAGECLICK from Your Agent
        </h3>
        <p className="mt-3 text-base leading-relaxed text-zinc-400">
          Expose <code className="font-mono text-zinc-100">run_impatient_audit</code> as a native
          MCP tool so any coding agent can torture-test your local app, read failures, and patch
          them automatically.
        </p>

        <pre className="mt-6 overflow-x-auto rounded-2xl border border-violet-500/30 bg-black/85 p-6 font-mono text-sm leading-relaxed text-zinc-200">
          {MCP_SNIPPET}
        </pre>

        <button
          onClick={copy}
          className="mt-6 flex w-full items-center justify-center gap-2 rounded-2xl bg-white py-3.5 text-base font-semibold text-black hover:bg-zinc-200"
        >
          {copied ? <Check className="h-5 w-5" /> : <Copy className="h-5 w-5" />}
          {copied ? 'Copied MCP Config!' : 'Copy JSON Config'}
        </button>
      </div>
    </div>
  );
}
