<div align="center">

# RAGECLICK

**An autonomous, impatient QA robot that maps web apps, tries to break them like a frustrated human, and hands back video replays plus surgical fix prompts for coding agents.**

[![Live Demo](https://img.shields.io/badge/Live_Demo-Vercel-111117?style=for-the-badge&logo=vercel&logoColor=c4b5fd)](https://web-weld-one-77.vercel.app)
[![React](https://img.shields.io/badge/React-18-111117?style=for-the-badge&logo=react&logoColor=c4b5fd)](https://react.dev)
[![Playwright](https://img.shields.io/badge/Playwright-1.50-111117?style=for-the-badge&logo=playwright&logoColor=c4b5fd)](https://playwright.dev)
[![Vite](https://img.shields.io/badge/Vite-6-111117?style=for-the-badge&logo=vite&logoColor=c4b5fd)](https://vite.dev)
[![Docker](https://img.shields.io/badge/Docker-Ready-111117?style=for-the-badge&logo=docker&logoColor=c4b5fd)](./runner/Dockerfile)
[![MCP](https://img.shields.io/badge/MCP-Server-111117?style=for-the-badge&logoColor=c4b5fd)](./mcp-server/index.js)

[Features](#key-features) · [Architecture](#architecture) · [11 Chaos Attacks](#the-11-impatient-attacks) · [Demo Targets](#3-tier-demo-targets) · [Quick Start](#quick-start) · [MCP Server](#mcp-integration) · [Deploy](#deployment)

</div>

---

## Why RAGECLICK?

AI coding assistants now generate interfaces faster than engineers can manually verify them. Most happy-path tests click politely once, wait for `200 OK`, and pass — while real users double-click **Pay**, hit **Back** mid-flight, lose signal on a train, switch tabs, or paste 300-character strings with emojis.

**RAGECLICK** closes that gap. It inspects a live app's rendered DOM and network traffic, runs **11 reproducible impatient-user attacks** in isolated Chromium contexts, records **WebM replays with pinned failure timestamps**, and synthesizes **client + server remediation prompts** ready to paste into any coding agent — or trigger automatically over **MCP**.

---

## Key Features

- **Semantic Recon Pass (`recon.js`)** — Captures interactive roles, form fields, test IDs, and live `fetch`/`XHR` endpoints so targeting adapts to the actual application rather than brittle hardcoded selectors.
- **Hybrid Attack Planner (`planner.js`)** — Supports an optional `OPENAI_API_KEY` for LLM-guided planning, backed by a deterministic heuristic scorer that prioritizes payment/mutation controls over navigation tabs.
- **11 Isolated Playwright Attacks (`runner/attacks/`)** — Runs each scenario in a fresh Chromium context with `recordVideo`, console error capture, network logging, and before/after screenshots.
- **Black-Box Replay Studio (`web/`)** — Full-width dark UI with Lenis smooth inertia scrolling, BlurText/BlurFade entrances, AutoAnimate event logs, scroll-scrubbed CGI architecture showcase, interactive rotating timeline dial, custom scrubber with failure pins, copyable fix prompts, and `.md` report export.
- **Inline Buggy Sandbox** — Lets recruiters and reviewers reproduce the double-charge race condition directly inside the modal without starting any backend.
- **3-Tier Live Demo Suite (`demo-app/`)** — Compare a hardened app (**VaultPay**), a partially fixed app (**SwiftBill**), and a critically broken app (**NovaCart**) side by side on a single local server.
- **MCP Tool Server (`mcp-server/`)** — Exposes `run_impatient_audit` over stdio so coding agents can test and repair apps in a tight loop.

---

## Architecture

```mermaid
flowchart LR
  UI["RAGECLICK Web UI<br/>(React · Vite · Tailwind · Lenis · Motion)"]
  API["Playwright Chaos Runner<br/>(Express · Single-Concurrency Lock)"]
  RECON["Recon + Planner<br/>(DOM / Network Spy · LLM or Heuristic)"]
  EXEC["11 Isolated Attacks<br/>(Chromium · CDP · WebM Recorder)"]
  PROMPT["Fix Prompt Generator<br/>(Client + Server Remediation)"]
  TARGET["Target App<br/>(VaultPay / SwiftBill / NovaCart / Yours)"]
  MCP["MCP Server<br/>(run_impatient_audit)"]

  UI -->|"POST /api/run"| API
  MCP -->|"POST /api/run"| API
  API --> RECON
  RECON --> TARGET
  RECON --> EXEC
  EXEC --> TARGET
  EXEC --> PROMPT
  PROMPT -->|"Report JSON + WebM + Screenshots"| UI
```

```text
rageclick/
├── web/                  # Frontend UI (Deploy → Vercel or Netlify)
│   ├── public/images/    # Bespoke 3D renders for Capabilities bento
│   ├── public/videos/    # Optimized H.264 loops & scroll-scrubbed architecture video
│   ├── public/showcase/  # Pre-recorded real Playwright report + WebM replays
│   └── src/components/   # OrbitalCore, ArchitectureStack, EcosystemDiorama,
│                         # ReplayShowcase, CurvedTimeline, AuditModal, McpModal, ...
├── runner/               # Node + Express + Playwright engine (Deploy → Render Docker)
│   ├── attacks/index.js  # All 11 isolated chaos attack modules
│   ├── recon.js          # DOM/ARIA + live network request spy
│   ├── planner.js        # Optional OpenAI planner + deterministic scorer fallback
│   ├── promptGen.js      # Tailored coding-agent fix prompt builder
│   ├── security.js       # Ownership gate + SSRF metadata IP blocklist
│   ├── server.js         # Job queue, SSE/polling API, static run serving
│   ├── Dockerfile        # mcr.microsoft.com/playwright:v1.50.0-noble
│   └── scripts/generate-showcase.js
├── demo-app/             # 3-tier demo target app (/good, /medium, /bad)
└── mcp-server/           # Model Context Protocol server (stdio)
```

---

## The 11 Impatient Attacks

| # | Attack ID | Behavior Simulated | Primary Failure Caught |
|---|---|---|---|
| 1 | `doubleClick` | Fires 3 rapid clicks on primary Pay/Submit within 120ms | Missing ref lock / idempotency key → duplicate charges |
| 2 | `backMidSubmit` | Triggers `history.back()` mid-request, then returns | Stale unlocked submit form & accidental resubmission |
| 3 | `networkDrop` | Sets Chromium offline via CDP mid-mutation | Infinite loading spinner & unhandled `Failed to fetch` |
| 4 | `sessionExpiry` | Clears `localStorage`, `sessionStorage`, and cookies before submit | Silent `401` with lost draft and no re-login prompt |
| 5 | `inputFuzz` | Injects 260+ char Unicode / emoji / RTL / quote payload | Horizontal layout explosion & weak server length caps |
| 6 | `slow3gRace` | Throttles CDP to `450ms` latency / `400kbps` + rapid tab switching | Slow 3G runtime errors & sluggish transitions |
| 7 | `rageRefresh` | Types draft text and triggers hard `F5` reload | Wiped form drafts or SPA deep-route `404` |
| 8 | `mobileViewport` | Resizes to `375×812` & `320×568` checking layout & tap targets | Mobile horizontal overflow & undersized buttons |
| 9 | `multiTabConflict` | Opens 2 tabs, clears auth in Tab 1, submits in Tab 2 | Stale cross-tab zombie `401` mutations |
| 10 | `badFormatChaos` | Injects malformed spaced emoji emails & negative numbers | Weak validation & `NaN` / `undefined` UI leaks |
| 11 | `pwaOffline` | Checks manifest, Service Worker, and offline reload shell | Missing installability or broken offline fallback |

---

## 3-Tier Demo Targets

Run `demo-app/` once to test all three grading tiers on `http://localhost:4174`:

| App | Route | Expected Core-5 Verdict | Highlights |
|---|---|---|---|
| **VaultPay** | `http://localhost:4174/good` | **5/5 PASS** (Production Ready) | `useRef` lock + `Idempotency-Key`, graceful offline Retry, `401` re-login with draft backup, `maxLength` + `break-words` |
| **SwiftBill** | `http://localhost:4174/medium` | **Needs Work** (`WARN` + `FAIL`) | Protected against double-clicks & `401`, still freezes offline and lacks profile wrapping |
| **NovaCart** | `http://localhost:4174/bad` | **Critical Issues** | Duplicate `POST /api/orders`, unlocked Back button, infinite offline spinner, silent `401` across tabs |

Verified live output from our Playwright runner on the core 5 attacks:
- **VaultPay (`/good`):** `5 PASS · 0 WARN · 0 FAIL`
- **SwiftBill (`/medium`):** `3 PASS · 1 WARN · 1 FAIL`
- **NovaCart (`/bad`):** `1 PASS · 1 WARN · 3 FAIL` *(plus `multiTabConflict` HIGH failure in the extended suite)*

---

## Quick Start

**Prerequisites:** Node.js 18+ (tested on Node 24) and npm.

```bash
# 1. Clone the repository
git clone https://github.com/kumarshivesh465-hue/RAGECLICK.git
cd RAGECLICK

# 2. Install dependencies
npm --prefix web install
npm --prefix demo-app install
npm --prefix runner install
npm --prefix mcp-server install

# 3. Install Playwright Chromium (one-time)
npx --prefix runner playwright install chromium
```

Run each service in its own terminal:

```bash
# Terminal 1 — 3-tier demo target apps (http://localhost:4174)
npm --prefix demo-app run build
npm --prefix demo-app start

# Terminal 2 — Playwright chaos runner API (http://localhost:8787)
npm --prefix runner start

# Terminal 3 — RAGECLICK web UI (http://localhost:5173)
npm --prefix web run dev
```

*(Optional)* Re-capture the pre-recorded real Playwright WebM showcase into `web/public/showcase/novacart/`:

```bash
npm --prefix runner run showcase
```

---

## MCP Integration

Expose `run_impatient_audit` directly to MCP-compatible coding agents:

```json
{
  "mcpServers": {
    "rageclick": {
      "command": "node",
      "args": ["./mcp-server/index.js"],
      "env": {
        "RAGECLICK_RUNNER_URL": "http://localhost:8787"
      }
    }
  }
}
```

---

## Environment Variables

| Package | Variable | Default | Purpose |
|---|---|---|---|
| `web/` | `VITE_RUNNER_URL` | `http://localhost:8787` | Base URL for the Playwright runner API |
| `runner/` | `PORT` | `8787` | HTTP server port |
| `runner/` | `OPENAI_API_KEY` | *(unset)* | Optional key to enable LLM planning (falls back to heuristic scoring) |
| `runner/` | `OPENAI_MODEL` | `gpt-4o-mini` | Optional model override for `planner.js` |
| `mcp-server/` | `RAGECLICK_RUNNER_URL` | `http://localhost:8787` | Runner API URL called by the MCP tool |

---

## Deployment

| Service | Recommended Host | Config Included |
|---|---|---|
| `web/` | **Vercel** or **Netlify** | [`web/vercel.json`](./web/vercel.json), [`web/netlify.toml`](./web/netlify.toml) |
| `demo-app/` | **Vercel** / **Render** | Node Express server + Vite build |
| `runner/` | **Render (Docker)** | [`render.yaml`](./render.yaml), [`runner/Dockerfile`](./runner/Dockerfile) |

> **Tip:** Set `VITE_RUNNER_URL` on Vercel/Netlify to your deployed Render runner URL. Even when the free-tier runner sleeps, the Replay Studio loads the pre-recorded real Playwright showcase in `web/public/showcase/novacart/` immediately.

---

## Safety & Responsible Use

- Requires explicit ownership confirmation (`confirmedOwned: true`) before launching any run.
- Blocks cloud metadata / link-local endpoints (`169.254.x.x`, `metadata.google.internal`, `metadata.aws.internal`).
- Enforces a single-concurrency lock to protect low-RAM hosts from Chromium OOM crashes.
- **Only run chaos attacks against apps you own or authorized demo targets.** Do not run mutating attacks on third-party production websites.

---

## Tech Stack

- **Frontend:** React 18, Vite 6, Tailwind CSS 3, Framer Motion, Lenis, `@formkit/auto-animate`, Lucide Icons
- **Chaos Engine:** Node.js, Express, Playwright (Chromium + CDP), Docker
- **Agent Protocol:** Model Context Protocol (`@modelcontextprotocol/sdk`)

---

## Author

**Shivesh Kumar**  
Email: [kumarshivesh465@gmail.com](mailto:kumarshivesh465@gmail.com) · GitHub: [@kumarshivesh465-hue](https://github.com/kumarshivesh465-hue/RAGECLICK)
