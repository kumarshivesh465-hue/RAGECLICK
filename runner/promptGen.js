/**
 * Generates surgical, coding-agent-ready fix prompts for each failed chaos attack.
 */
export function generateFixPrompt(attack) {
  const header = `Fix the following real bug caught by RAGECLICK (${attack.title}):`;
  switch (attack.id) {
    case 'doubleClick':
      return `${header}

- Observed target: \`${attack.target || 'Pay / Submit button'}\`
- What happened: ${attack.actual}
- Expected: ${attack.expected}
- Evidence: ${attack.evidenceSummary}

Please fix BOTH client and server:
1. Disable the submit button immediately on first click using a ref/in-flight guard (not just async state).
2. Generate a per-attempt \`Idempotency-Key\` header on the client and enforce idempotent deduplication on the backend mutation endpoint (returning the existing order if the key was already processed).
3. Show a clear loading spinner and prevent duplicate submissions until the request settles.`;

    case 'backMidSubmit':
      return `${header}

- What happened: ${attack.actual}
- Expected: ${attack.expected}
- Evidence: ${attack.evidenceSummary}

Please fix:
1. Attach an \`AbortController\` to in-flight form mutations and cancel/reconcile cleanly on route unmount.
2. Persist pending submission status in sessionStorage or server order state so pressing Back and returning never shows a stale form allowing accidental re-submission.
3. Warn users before leaving if a payment/mutation request is still in progress.`;

    case 'networkDrop':
      return `${header}

- What happened: ${attack.actual}
- Expected: ${attack.expected}
- Evidence: ${attack.evidenceSummary}

Please fix:
1. Wrap the mutation fetch in \`try / catch / finally\` and ALWAYS reset \`loading = false\` in \`finally\` so the UI can never freeze on an infinite spinner.
2. Add a request timeout (e.g. 10s) and detect \`navigator.onLine === false\` / network fetch errors.
3. Display a calm, actionable error banner with a safe "Retry" button that reuses the same idempotency key.`;

    case 'sessionExpiry':
      return `${header}

- What happened: ${attack.actual}
- Expected: ${attack.expected}
- Evidence: ${attack.evidenceSummary}

Please fix:
1. Intercept HTTP \`401\` responses centrally before swallowing errors.
2. Save the user's current form draft to \`sessionStorage\` so nothing they typed is lost.
3. Prompt them clearly to sign back in (modal or redirect with returnUrl) and restore their draft once authenticated.`;

    case 'inputFuzz':
      return `${header}

- What happened: ${attack.actual}
- Expected: ${attack.expected}
- Evidence: ${attack.evidenceSummary}

Please fix:
1. Enforce sensible \`maxLength\` limits and server-side validation on text inputs (e.g. name ≤ 80 chars, bio ≤ 280 chars).
2. Add \`overflow-wrap: anywhere\`, \`break-words\`, \`min-w-0\`, and \`overflow-hidden\` to profile/card containers so long Unicode/emoji strings never break horizontal layout.
3. Trim control/invisible characters while keeping valid Unicode names intact.`;

    case 'slow3gRace':
      return `${header}

- What happened: ${attack.actual}
- Expected: ${attack.expected}
- Evidence: ${attack.evidenceSummary}

Please fix:
1. Cancel superseded fetch requests using \`AbortController\` or track a request sequence ID so slower earlier responses can never overwrite newer UI state.
2. Add skeleton/shimmer placeholders and disable conflicting tab triggers while critical data loads.
3. Compress oversized assets and lazy-load non-critical chunks for 3G networks.`;

    case 'rageRefresh':
      return `${header}

- What happened: ${attack.actual}
- Expected: ${attack.expected}
- Evidence: ${attack.evidenceSummary}

Please fix:
1. Persist unsaved multi-step/checkout form drafts in \`sessionStorage\` so an accidental \`F5\` reload never wipes user input.
2. Use the Post-Redirect-Get (PRG) pattern and idempotency keys so refreshing after submit cannot double-charge or double-create records.
3. Configure SPA fallback routing (\`/* → index.html\`) so refreshing deep routes never returns HTTP 404.`;

    case 'mobileViewport':
      return `${header}

- What happened: ${attack.actual}
- Expected: ${attack.expected}
- Evidence: ${attack.evidenceSummary}

Please fix:
1. Eliminate horizontal overflow at \`375×812\` and \`320×568\` using responsive wrapping, \`min-w-0\`, and \`max-w-full\`.
2. Ensure primary buttons remain visible and unobstructed (at least 44px tap target height) on small screens.
3. Ensure modals/drawers dismiss cleanly via \`Escape\` and keep keyboard focus trapped safely inside.`;

    case 'multiTabConflict':
      return `${header}

- What happened: ${attack.actual}
- Expected: ${attack.expected}
- Evidence: ${attack.evidenceSummary}

Please fix:
1. Listen to the \`window.addEventListener('storage', ...)\` event (or \`BroadcastChannel\`) to sync logout/session changes immediately across all open tabs.
2. When Tab 2 attempts a protected mutation after Tab 1 logs out, intercept the \`401\`, preserve draft input, and prompt re-authentication cleanly.`;

    case 'badFormatChaos':
      return `${header}

- What happened: ${attack.actual}
- Expected: ${attack.expected}
- Evidence: ${attack.evidenceSummary}

Please fix:
1. Trim leading/trailing whitespace before validating emails, codes, and names.
2. Reject malformed emails, negative prices/quantities, and non-numeric strings with clear inline field errors.
3. Never render \`NaN\`, \`Infinity\`, or \`undefined\` in calculated totals or UI summaries.`;

    case 'pwaOffline':
      return `${header}

- What happened: ${attack.actual}
- Expected: ${attack.expected}
- Evidence: ${attack.evidenceSummary}

Please fix:
1. Add a valid Web App Manifest (\`manifest.webmanifest\`) with icons, \`name\`, \`short_name\`, and \`theme_color\`.
2. Register a Service Worker that pre-caches the core app shell and serves a friendly offline fallback page instead of Chromium's error screen.`;

    default:
      return `${header}\n\n- Actual: ${attack.actual}\n- Expected: ${attack.expected}\n\nFix the root cause and add an automated regression test.`;
  }
}
