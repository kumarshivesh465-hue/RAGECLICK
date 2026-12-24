export const DEFAULT_REPORT = {
  id: 'showcase-novacart',
  url: 'https://novacart-demo.local',
  status: 'completed',
  createdAt: '2026-12-24T12:30:00.000Z',
  recon: {
    title: 'NovaCart — Checkout & Account',
    buttons: [
      { text: 'Pay ₹999', selector: '[data-testid="pay-button"]', role: 'button' },
      { text: 'Save Profile', selector: 'button[type="submit"]', role: 'button' },
      { text: 'Save Billing Address', selector: 'button:has-text("Save Billing")', role: 'button' }
    ],
    inputs: [
      { name: 'name', type: 'text' },
      { name: 'email', type: 'email' },
      { name: 'bio', type: 'textarea' }
    ],
    networkCalls: [
      { method: 'GET', url: '/api/state' },
      { method: 'POST', url: '/api/orders' },
      { method: 'POST', url: '/api/billing' },
      { method: 'POST', url: '/api/profile' }
    ]
  },
  results: [
    {
      id: 'doubleClick',
      title: 'Rage Double-Click',
      status: 'fail',
      severity: 'critical',
      durationSec: 4.2,
      target: 'Pay ₹999',
      actual: 'Sent 3 duplicate mutation requests — user could be charged ₹2,997 instead of ₹999!',
      expected: 'Clicking Pay/Submit 3× rapidly sends at most 1 mutation request and disables the button immediately.',
      evidenceSummary: '3× POST /api/orders returned 200 OK within 118ms',
      failureTimestamps: [2.1, 2.25],
      events: [
        { t: 0.2, label: 'Recon mapped checkout mutation', status: 'info', detail: '[data-testid="pay-button"]' },
        { t: 1.4, label: 'Firing 3 rapid clicks within 120ms', status: 'warn', detail: 'click #1 → click #2 → click #3' },
        { t: 2.1, label: 'DUPLICATE POST /api/orders (200 OK)', status: 'fail', detail: 'ORD-482193 · ₹999' },
        { t: 2.25, label: 'DUPLICATE POST /api/orders (200 OK)', status: 'fail', detail: 'ORD-482194 · ₹999' },
        { t: 3.1, label: 'Fix prompt synthesized', status: 'info', detail: 'Idempotency-Key + in-flight ref guard' }
      ],
      networkLog: [
        { t: 1.42, method: 'POST', url: '/api/orders', status: 200 },
        { t: 1.48, method: 'POST', url: '/api/orders', status: 200 },
        { t: 1.54, method: 'POST', url: '/api/orders', status: 200 }
      ],
      consoleErrors: [],
      fixPrompt: `Fix the following critical bug caught by RAGECLICK (Rage Double-Click):

- Observed target: \`[data-testid="pay-button"]\` ("Pay ₹999")
- What happened: Sent 3 duplicate POST /api/orders requests — user was charged ₹2,997 instead of ₹999.
- Expected: At most 1 mutation request with the button disabled immediately on first click.

Please fix BOTH client and server:
1. Guard handlePay() with a synchronous useRef lock + disabled={paying}.
2. Send a per-attempt \`Idempotency-Key\` header and deduplicate requests on POST /api/orders.
3. Return the existing order record if the same key arrives within 24 hours.`
    },
    {
      id: 'networkDrop',
      title: 'Tunnel Network Drop',
      status: 'fail',
      severity: 'high',
      durationSec: 4.8,
      target: 'Pay ₹999',
      actual: 'UI froze permanently on "Processing Payment…" spinner after connection dropped mid-submit.',
      expected: 'Offline failure clears loading state and displays an actionable Retry banner.',
      evidenceSummary: 'TypeError: Failed to fetch · stuckSpinner=true · retryUI=false',
      failureTimestamps: [2.4],
      events: [
        { t: 0.3, label: 'Opened Checkout route', status: 'info', detail: '/checkout' },
        { t: 1.3, label: 'Dropped network (setOffline = true)', status: 'warn', detail: 'CDP Network.emulateNetworkConditions' },
        { t: 1.6, label: 'Clicked "Pay ₹999" offline', status: 'info', detail: 'fetch("/api/orders")' },
        { t: 2.4, label: 'Unhandled TypeError: Failed to fetch', status: 'fail', detail: 'Spinner never stops — no retry path' },
        { t: 3.6, label: 'Fix prompt synthesized', status: 'info', detail: 'try/catch/finally + safe retry' }
      ],
      networkLog: [{ t: 1.62, method: 'POST', url: '/api/orders', status: 0 }],
      consoleErrors: [{ t: 2.4, text: 'Unhandled order submission error: TypeError: Failed to fetch' }],
      fixPrompt: `Fix the following high-severity bug caught by RAGECLICK (Tunnel Network Drop):

- What happened: UI remained stuck on "Processing Payment…" spinner with no retry button after fetch failed offline.
- Evidence: Unhandled TypeError: Failed to fetch; finally block missing.

Please fix:
1. Reset \`setPaying(false)\` inside a \`finally\` block so the spinner can never hang.
2. Add an AbortController timeout (10s) and detect navigator.onLine === false.
3. Show a clear Retry banner reusing the same Idempotency-Key.`
    },
    {
      id: 'sessionExpiry',
      title: 'Ghost Session Expiry',
      status: 'fail',
      severity: 'high',
      durationSec: 3.9,
      target: 'Save Billing Address',
      actual: 'Protected action returned HTTP 401 and failed silently with no re-login prompt.',
      expected: '401 Unauthorized saves the form draft and prompts the user to sign back in.',
      evidenceSummary: 'HTTP 401 on POST /api/billing · no auth modal rendered',
      failureTimestamps: [2.2],
      events: [
        { t: 0.3, label: 'Navigated to Billing tab', status: 'info', detail: '/billing' },
        { t: 1.1, label: 'Cleared localStorage & cookies', status: 'warn', detail: 'Simulated expired JWT token' },
        { t: 1.5, label: 'Submitted "Save Billing Address"', status: 'info', detail: 'POST /api/billing (no Authorization header)' },
        { t: 2.2, label: 'Silent 401 Unauthorized failure', status: 'fail', detail: 'User draft at risk, no sign-in flow' }
      ],
      networkLog: [{ t: 1.55, method: 'POST', url: '/api/billing', status: 401 }],
      consoleErrors: [{ t: 2.2, text: '401 Unauthorized on POST /api/billing — session missing' }],
      fixPrompt: `Fix the following high-severity bug caught by RAGECLICK (Ghost Session Expiry):

- What happened: POST /api/billing returned 401 and failed silently without prompting re-authentication.
- Expected: Preserve form draft and prompt user to sign back in.

Please fix:
1. Intercept HTTP 401 responses in a shared API client wrapper.
2. Persist unsaved billing form fields to sessionStorage before redirecting.
3. Show a clean "Session expired — Sign in to continue" modal and restore the draft.`
    },
    {
      id: 'backMidSubmit',
      title: 'Back Mid-Submit',
      status: 'warn',
      severity: 'medium',
      durationSec: 4.1,
      target: 'Pay ₹999',
      actual: 'Pressing Back mid-flight returned users to an unlocked active submit form.',
      expected: 'Pending order state persists and prevents accidental duplicate submission on return.',
      evidenceSummary: '1 in-flight request started before history.back(); submit remained enabled',
      failureTimestamps: [2.0],
      events: [
        { t: 0.4, label: 'Started payment mutation', status: 'info', detail: 'POST /api/orders (650ms latency)' },
        { t: 0.65, label: 'Triggered browser Back mid-flight', status: 'warn', detail: 'page.goBack()' },
        { t: 1.3, label: 'Navigated Forward to Checkout', status: 'info', detail: 'page.goForward()' },
        { t: 2.0, label: 'Stale unlocked button detected', status: 'warn', detail: 'User can accidentally submit again' }
      ],
      networkLog: [{ t: 0.42, method: 'POST', url: '/api/orders', status: 200 }],
      consoleErrors: [],
      fixPrompt: `Fix the following race-condition warning caught by RAGECLICK (Back Mid-Submit):

- What happened: Navigating Back mid-submit left the checkout form unlocked on return.
- Expected: Track in-flight order attempts and warn before unloading.

Please fix:
1. Attach a beforeunload / route-block warning while a payment mutation is in flight.
2. Store pending payment status in sessionStorage and reconcile against GET /api/state on mount.`
    },
    {
      id: 'inputFuzz',
      title: 'Absurd Input Fuzz',
      status: 'fail',
      severity: 'medium',
      durationSec: 3.6,
      target: 'Profile Editor',
      actual: '300+ char Unicode/emoji/RTL payload exploded the public profile card horizontally.',
      expected: 'Inputs enforce maxLength validation and cards wrap long unbroken text cleanly.',
      evidenceSummary: 'document.scrollWidth exceeded clientWidth after saving fuzzed profile',
      failureTimestamps: [2.3],
      events: [
        { t: 0.3, label: 'Switched to Profile Editor', status: 'info', detail: 'input[name="name"], textarea[name="bio"]' },
        { t: 1.0, label: 'Injected 312-char emoji/RTL/script string', status: 'warn', detail: 'Aarav🚀🔥_SuperLongUnbroken...' },
        { t: 1.8, label: 'Submitted Save Profile', status: 'info', detail: 'POST /api/profile → 200 OK' },
        { t: 2.3, label: 'Horizontal layout overflow detected', status: 'fail', detail: 'scrollWidth > clientWidth (+680px)' }
      ],
      networkLog: [{ t: 1.82, method: 'POST', url: '/api/profile', status: 200 }],
      consoleErrors: [],
      fixPrompt: `Fix the following layout & validation bug caught by RAGECLICK (Absurd Input Fuzz):

- What happened: A 312-character emoji/Unicode string broke horizontal layout on the public profile card.
- Expected: Server + client length caps and CSS wrapping prevent overflow.

Please fix:
1. Add \`maxLength={80}\` on display name and \`maxLength={280}\` on bio (+ server validation).
2. Remove \`whitespace-nowrap\` and apply \`min-w-0 break-words overflow-hidden\` on card text containers.`
    }
  ]
};

export const CASE_STUDIES = [
  {
    id: 'case-1',
    tag: 'Critical · Payments',
    title: 'Preventing Double Charges Under Rage Clicks',
    excerpt: 'Why disabled={loading} alone still leaks duplicate POST /api/orders calls during fast double-taps.',
    image: '/images/post-chrome-1.jpg',
    author: 'RAGECLICK Lab',
    date: '24 Dec 2026',
    readTime: '3 min read',
    attackId: 'doubleClick'
  },
  {
    id: 'case-2',
    tag: 'High · Resilience',
    title: 'Killing Infinite Spinners on Tunnel Drops',
    excerpt: 'Simulating abrupt offline drops in Playwright to catch missing finally blocks and retry loops.',
    image: '/images/post-chrome-2.jpg',
    author: 'RAGECLICK Lab',
    date: '23 Dec 2026',
    readTime: '4 min read',
    attackId: 'networkDrop'
  },
  {
    id: 'case-3',
    tag: 'Medium · Validation',
    title: 'When Emoji & RTL Strings Break Your Layout',
    excerpt: 'Fuzzing form fields with 300+ character unbroken identifiers before real users discover overflow.',
    image: '/images/post-chrome-3.jpg',
    author: 'RAGECLICK Lab',
    date: '22 Dec 2026',
    readTime: '3 min read',
    attackId: 'inputFuzz'
  }
];
