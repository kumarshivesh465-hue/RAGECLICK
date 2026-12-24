# RAGECLICK — Autonomous Impatient QA Robot

An AI-aware chaos testing tool that maps any web app's real interactive elements, attacks it like an impatient human (double-clicking **Pay**, pressing **Back** mid-submit, dropping Wi-Fi, expiring auth tokens, and fuzzing inputs), and returns synchronized replay timelines plus surgical fix prompts for coding agents.

---

## Architecture

```text
rageclick/
├── web/          # React 18 + Vite + Tailwind + Framer Motion (Deploy → Vercel / Netlify)
│   └── public/images/  # Bespoke dark obsidian + violet 3D card renders
├── runner/       # Node.js + Express + Playwright + Docker (Deploy → Render)
│   ├── recon.js        # Accessibility / DOM snapshot + live network spy
│   ├── planner.js      # Optional OpenAI semantic planner + heuristic scorer fallback
│   ├── attacks/        # 5 isolated Playwright attacks with WebM recording
│   ├── promptGen.js    # Coding-agent fix prompt synthesizer
│   └── Dockerfile      # Official mcr.microsoft.com/playwright image
├── demo-app/     # NovaCart — intentionally buggy checkout, profile & billing target
└── mcp-server/   # Model Context Protocol server exposing run_impatient_audit
```

## Five Impatient Attacks

| Attack | What Playwright Does | Bug Caught in NovaCart |
|---|---|---|
| **Rage Double-Click** | Fires 3 rapid clicks on primary Pay/Submit within 120ms | Missing ref lock + idempotency key → duplicate `POST /api/orders` charges |
| **Back Mid-Submit** | Navigates Back mid-flight while request is pending | Returns to stale unlocked submit button |
| **Tunnel Network Drop** | Emulates offline via CDP (`context.setOffline(true)`) | Unhandled fetch rejection leaves spinner frozen forever |
| **Ghost Session Expiry** | Clears `localStorage` & cookies before protected submit | Silent `401` failure with no re-login prompt or draft recovery |
| **Absurd Input Fuzz** | Injects 300+ char Unicode/emoji/RTL payload into inputs | Unwrapped profile card overflows horizontally |

## Quick Start (Local)

```bash
# 1. Install dependencies
npm --prefix web install
npm --prefix demo-app install
npm --prefix runner install
npm --prefix mcp-server install

# 2. Run the buggy demo target (API + built UI on http://localhost:4174)
npm --prefix demo-app run build
npm --prefix demo-app start

# 3. Run the Playwright chaos engine (http://localhost:8787)
npx --prefix runner playwright install chromium
npm --prefix runner start

# 4. (Optional) Capture real WebM replays directly into the frontend showcase
npm --prefix runner run showcase

# 5. Run the RAGECLICK frontend (http://localhost:5173)
npm --prefix web run dev
```

## Environment Variables

- `web/`:
  - `VITE_RUNNER_URL` — URL of your deployed Render/local Playwright runner (defaults to `http://localhost:8787`)
- `runner/`:
  - `PORT` — server port (defaults to `8787`)
  - `OPENAI_API_KEY` — optional key to upgrade `planner.js` from heuristic scoring to semantic LLM planning
- `mcp-server/`:
  - `RAGECLICK_RUNNER_URL` — runner base URL (defaults to `http://localhost:8787`)

## Safety Guardrails

- Requires explicit ownership confirmation (`confirmedOwned: true`) before launching Playwright.
- Blocks cloud metadata / link-local endpoints (`169.254.x.x`).
- Single-concurrency job lock to keep Chromium safe on low-RAM free tiers (Render Docker).
