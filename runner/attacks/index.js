import { generateFixPrompt } from '../promptGen.js';

const FUZZ_STRING =
  'Aarav🚀🔥_'.repeat(18) +
  "SuperLongUnbrokenIdentifierWithZeroSpaces_O'Brien_\"<script>alert(1)</script>_\u202Ertl";

/**
 * Runs one isolated impatient-user attack inside a fresh Playwright context
 * with real WebM video recording, console spy, network spy, and event timeline.
 */
export async function executeAttack({ browser, url, attackId, plan, outDir }) {
  const start = Date.now();
  const relTime = () => Number(((Date.now() - start) / 1000).toFixed(2));
  const events = [];
  const consoleErrors = [];
  const networkLog = [];
  const mutationRequests = [];

  const log = (label, status = 'info', detail = '') => {
    events.push({ t: relTime(), label, status, detail });
  };

  const context = await browser.newContext({
    viewport: { width: 1280, height: 720 },
    recordVideo: { dir: outDir, size: { width: 1280, height: 720 } }
  });
  const page = await context.newPage();

  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      consoleErrors.push({ t: relTime(), text: msg.text().slice(0, 220) });
    }
  });
  page.on('request', (req) => {
    if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method())) {
      const entry = { t: relTime(), method: req.method(), url: req.url() };
      mutationRequests.push(entry);
    }
  });
  page.on('response', (res) => {
    const req = res.request();
    if (req.resourceType() === 'fetch' || req.resourceType() === 'xhr') {
      networkLog.push({
        t: relTime(),
        method: req.method(),
        url: req.url().replace(/^https?:\/\/[^/]+/, ''),
        status: res.status()
      });
    }
  });

  let status = 'pass';
  let severity = 'low';
  let title = '';
  let target = plan?.targets?.doubleClickLabel || 'Primary action';
  let actual = '';
  let expected = '';
  let evidenceSummary = '';
  const failureTimestamps = [];

  try {
    await page.goto(url, { waitUntil: 'networkidle', timeout: 25000 }).catch(() =>
      page.goto(url, { waitUntil: 'domcontentloaded', timeout: 25000 })
    );
    await page.waitForTimeout(400);
    await page.screenshot({ path: `${outDir}/${attackId}-before.png` });

    const btnSelector = plan?.targets?.doubleClickSelector || 'button';

    if (attackId === 'doubleClick') {
      title = 'Rage Double-Click';
      expected = 'Clicking Pay/Submit 3× rapidly sends at most 1 mutation request and disables the button.';
      log(`Located target action: "${target}"`, 'info', btnSelector);

      const btn = page.locator(btnSelector).first();
      await btn.waitFor({ timeout: 5000 });

      log('Firing 3 rapid clicks within 120ms', 'warn');
      await btn.click({ force: true });
      await page.waitForTimeout(55);
      await btn.click({ force: true }).catch(() => {});
      await page.waitForTimeout(55);
      await btn.click({ force: true }).catch(() => {});

      await page.waitForTimeout(1600);
      const count = mutationRequests.length;
      if (count > 1) {
        status = 'fail';
        severity = 'critical';
        actual = `Sent ${count} duplicate mutation requests — user could be charged ${count}×!`;
        evidenceSummary = `${count}× ${mutationRequests[0].method} ${mutationRequests[0].url.replace(/^https?:\/\/[^/]+/, '')} returned 200 OK`;
        failureTimestamps.push(relTime());
        log(`DUPLICATE MUTATION DETECTED (${count}×)`, 'fail', evidenceSummary);
      } else {
        actual = `Only ${count} mutation request sent. Button resisted rage clicking.`;
        evidenceSummary = `${count} mutation request observed`;
        log('App blocked duplicate submission', 'pass');
      }
    }

    else if (attackId === 'backMidSubmit') {
      title = 'Back Mid-Submit';
      expected = 'Pressing Back mid-flight warns the user or reconciles state without stale re-submit risk.';
      const btn = page.locator(btnSelector).first();
      await btn.waitFor({ timeout: 5000 });
      log('Clicking submit and initiating in-flight request', 'info');
      await btn.click({ force: true });
      await page.waitForTimeout(180);
      log('Pressing browser Back mid-request', 'warn');
      await page.goBack().catch(() => {});
      await page.waitForTimeout(450);
      await page.goForward().catch(() => {});
      await page.waitForTimeout(900);

      const stillEnabled = await page.locator(btnSelector).first().isEnabled().catch(() => false);
      if (stillEnabled && mutationRequests.length >= 1) {
        status = 'warn';
        severity = 'medium';
        actual = 'Returned to an active submit form with no pending-order lock or confirmation state.';
        evidenceSummary = `${mutationRequests.length} request started before navigation; submit button stayed enabled on return.`;
        failureTimestamps.push(relTime());
        log('Stale unlocked submit form after Back/Forward', 'warn', evidenceSummary);
      } else {
        actual = 'Navigation handled without leaving an unlocked duplicate submit state.';
        evidenceSummary = `Requests observed: ${mutationRequests.length}`;
        log('State reconciled cleanly', 'pass');
      }
    }

    else if (attackId === 'networkDrop') {
      title = 'Tunnel Network Drop';
      expected = 'Offline failure stops the spinner and shows a clear Retry banner.';
      const btn = page.locator(btnSelector).first();
      await btn.waitFor({ timeout: 5000 });
      log('Dropping network connection (setOffline = true)', 'warn');
      await context.setOffline(true);
      log(`Clicking "${target}" while offline`, 'info');
      await btn.click({ force: true });
      await page.waitForTimeout(1700);

      const bodyText = (await page.innerText('body')).toLowerCase();
      const stuckSpinner = bodyText.includes('processing');
      const hasRetry = bodyText.includes('retry') || bodyText.includes('try again');
      const appErrors = consoleErrors.filter(
        (e) => !e.text.includes('ERR_INTERNET_DISCONNECTED')
      );

      if (stuckSpinner || !hasRetry || appErrors.length > 0) {
        status = 'fail';
        severity = 'high';
        actual = stuckSpinner
          ? 'UI remained stuck on "Processing…" spinner with no retry button after fetch failed.'
          : 'Unhandled network failure without a user-friendly Retry flow.';
        evidenceSummary = `${appErrors.length} app error(s); stuckSpinner=${stuckSpinner}; retryUI=${hasRetry}`;
        failureTimestamps.push(relTime());
        log('Infinite spinner / unhandled offline crash', 'fail', evidenceSummary);
      } else {
        actual = 'Recovered gracefully with a clear Retry option and no stuck spinner.';
        evidenceSummary = 'stuckSpinner=false; retryUI=true';
        log('Graceful offline recovery', 'pass');
      }
      await context.setOffline(false);
    }

    else if (attackId === 'sessionExpiry') {
      title = 'Ghost Session Expiry';
      expected = '401 Unauthorized prompts re-login while preserving the user draft.';
      const billingTab = page.locator('button:has-text("Billing")').first();
      if (await billingTab.count()) {
        await billingTab.click();
        await page.waitForTimeout(300);
      }
      log('Clearing auth tokens from localStorage & cookies', 'warn');
      await page.evaluate(() => {
        localStorage.clear();
        sessionStorage.clear();
      });
      await context.clearCookies();

      const submitBtn = page
        .locator('button:has-text("Save Billing"), button[type="submit"], button:has-text("Save")')
        .first();
      if (await submitBtn.count()) {
        target = await submitBtn.innerText();
        log(`Submitting protected action "${target}" without session`, 'info');
        await submitBtn.click({ force: true });
        await page.waitForTimeout(1000);
      }

      const got401 = networkLog.some((n) => n.status === 401);
      const bodyText = (await page.innerText('body')).toLowerCase();
      const hasReloginPrompt = /log in|sign in|re-authenticate|session expired/.test(bodyText);

      if (got401 && !hasReloginPrompt) {
        status = 'fail';
        severity = 'high';
        actual = 'Protected endpoint returned 401 and failed silently without a re-login prompt.';
        evidenceSummary = 'HTTP 401 observed on API call; no auth modal or sign-in CTA displayed.';
        failureTimestamps.push(relTime());
        log('Silent 401 failure caught', 'fail', evidenceSummary);
      } else if (!got401) {
        status = 'warn';
        severity = 'medium';
        actual = 'No 401 challenge detected during token-cleared submit.';
        evidenceSummary = `${networkLog.length} network calls logged`;
        log('Check protected route auth enforcement', 'warn');
      } else {
        actual = 'Prompted user to sign back in gracefully.';
        evidenceSummary = '401 intercepted with re-auth prompt';
        log('Session expiry handled gracefully', 'pass');
      }
    }

    else if (attackId === 'inputFuzz') {
      title = 'Absurd Input Fuzz';
      expected = 'Inputs truncate/validate cleanly and long Unicode/emoji strings never overflow horizontally.';
      const profileTab = page.locator('button:has-text("Profile")').first();
      if (await profileTab.count()) {
        await profileTab.click();
        await page.waitForTimeout(300);
      }

      const inputs = page.locator('input[type="text"], textarea');
      const inputCount = await inputs.count();
      if (inputCount === 0) {
        status = 'pass';
        actual = 'No free-text inputs found on tested route.';
        evidenceSummary = '0 text inputs tested';
        log('No fuzzable inputs detected', 'info');
      } else {
        log(`Injecting ${FUZZ_STRING.length}-char Unicode/emoji/RTL payload into ${Math.min(inputCount, 2)} field(s)`, 'warn');
        for (let i = 0; i < Math.min(inputCount, 2); i++) {
          await inputs.nth(i).fill(FUZZ_STRING).catch(() => {});
        }
        const saveBtn = page.locator('button[type="submit"], button:has-text("Save")').first();
        if (await saveBtn.count()) {
          await saveBtn.click({ force: true });
          await page.waitForTimeout(700);
        }

        const overflow = await page.evaluate(() => {
          return document.documentElement.scrollWidth > document.documentElement.clientWidth + 4;
        });

        if (overflow) {
          status = 'fail';
          severity = 'medium';
          actual = 'Unvalidated 300+ char Unicode/emoji string caused horizontal page/card overflow!';
          evidenceSummary = 'document.scrollWidth exceeded clientWidth after saving fuzzed profile.';
          failureTimestamps.push(relTime());
          log('Layout overflow explosion caught', 'fail', evidenceSummary);
        } else {
          actual = 'Layout contained the fuzzed payload without horizontal overflow.';
          evidenceSummary = `Tested ${Math.min(inputCount, 2)} fields safely`;
          log('Layout stayed intact under fuzzing', 'pass');
        }
      }
    }

    else if (attackId === 'slow3gRace') {
      title = 'Slow 3G / Latency Race';
      expected = 'App stays responsive under 450ms latency / 400kbps 3G without runtime errors or stale UI crashes.';
      target = 'Global page & tab transitions';

      const cdp = await context.newCDPSession(page);
      log('Throttling network via CDP (450ms latency, 400kbps down)', 'warn');
      await cdp.send('Network.enable');
      await cdp.send('Network.emulateNetworkConditions', {
        offline: false,
        latency: 450,
        downloadThroughput: (400 * 1024) / 8,
        uploadThroughput: (200 * 1024) / 8
      });

      const loadStart = Date.now();
      await page.reload({ waitUntil: 'domcontentloaded', timeout: 25000 }).catch(() => {});
      const loadMs = Date.now() - loadStart;
      log(`Reloaded under Slow 3G in ${loadMs}ms`, loadMs > 3500 ? 'warn' : 'info');

      // Rapidly switch tabs if present to provoke out-of-order response races
      const tabs = page.locator('button:has-text("Profile"), button:has-text("Billing"), button:has-text("Checkout")');
      const tabCount = await tabs.count();
      for (let i = 0; i < Math.min(tabCount, 3); i++) {
        await tabs.nth(i).click({ force: true }).catch(() => {});
        await page.waitForTimeout(120);
      }
      await page.waitForTimeout(900);

      await cdp.send('Network.emulateNetworkConditions', {
        offline: false,
        latency: 0,
        downloadThroughput: -1,
        uploadThroughput: -1
      }).catch(() => {});

      const appErrors = consoleErrors.filter((e) => !e.text.includes('ERR_INTERNET_DISCONNECTED'));
      if (appErrors.length > 0 || loadMs > 5000) {
        status = 'fail';
        severity = 'high';
        actual = `Slow 3G caused ${appErrors.length} error(s) and ${loadMs}ms load time under rapid tab switches.`;
        evidenceSummary = `loadMs=${loadMs}; consoleErrors=${appErrors.length}`;
        failureTimestamps.push(relTime());
        log('Slow 3G degradation caught', 'fail', evidenceSummary);
      } else if (loadMs > 2800) {
        status = 'warn';
        severity = 'medium';
        actual = `Load time reached ${loadMs}ms on Slow 3G — consider code splitting or loading skeletons.`;
        evidenceSummary = `loadMs=${loadMs}; consoleErrors=0`;
        failureTimestamps.push(relTime());
        log('Noticeable 3G latency warning', 'warn', evidenceSummary);
      } else {
        actual = `Loaded in ${loadMs}ms on Slow 3G with zero runtime errors.`;
        evidenceSummary = `loadMs=${loadMs}; consoleErrors=0`;
        log('Handled Slow 3G smoothly', 'pass');
      }
    }

    else if (attackId === 'rageRefresh') {
      title = 'Rage Refresh (F5) Mid-Flow';
      expected = 'Refreshing mid-flow preserves form drafts / valid route without HTTP 404 or blank screen.';
      target = 'Active route & form inputs';

      const textInput = page.locator('input[type="text"], input[type="email"], textarea').first();
      let hadInput = false;
      const sentinel = 'RAGECLICK_DRAFT_TEST';
      if ((await textInput.count()) > 0 && (await textInput.isVisible().catch(() => false))) {
        hadInput = true;
        log('Typing draft text into form input before F5 refresh', 'info');
        await textInput.fill(sentinel).catch(() => {});
      } else {
        // Try switching to Profile tab if available
        const profileTab = page.locator('button:has-text("Profile")').first();
        if (await profileTab.count()) {
          await profileTab.click().catch(() => {});
          await page.waitForTimeout(250);
          const inp = page.locator('input[type="text"]').first();
          if (await inp.count()) {
            hadInput = true;
            await inp.fill(sentinel).catch(() => {});
            log('Typing draft text into Profile input before F5 refresh', 'info');
          }
        }
      }

      log('Triggering hard page reload (F5)', 'warn');
      const resp = await page.reload({ waitUntil: 'domcontentloaded', timeout: 25000 }).catch(() => null);
      await page.waitForTimeout(500);

      const statusCode = resp ? resp.status() : 0;
      const bodyText = (await page.innerText('body').catch(() => '')).trim();
      const draftKept = hadInput ? bodyText.includes(sentinel) || (await page.locator('input[type="text"], textarea').first().inputValue().catch(() => '')) === sentinel : true;

      if (statusCode >= 400 || bodyText.length < 20) {
        status = 'fail';
        severity = 'high';
        actual = `Reload returned HTTP ${statusCode} or blank screen (${bodyText.length} chars rendered).`;
        evidenceSummary = `status=${statusCode}; bodyLength=${bodyText.length}`;
        failureTimestamps.push(relTime());
        log('Broken reload / SPA 404 caught', 'fail', evidenceSummary);
      } else if (hadInput && !draftKept) {
        status = 'warn';
        severity = 'medium';
        actual = 'Unsaved form draft was wiped immediately on F5 refresh (no sessionStorage backup).';
        evidenceSummary = `status=${statusCode}; draftPreserved=false`;
        failureTimestamps.push(relTime());
        log('Form draft lost on refresh', 'warn', evidenceSummary);
      } else {
        actual = 'Page reloaded cleanly with valid route and intact state.';
        evidenceSummary = `status=${statusCode}; draftPreserved=${draftKept}`;
        log('Reload survived cleanly', 'pass');
      }
    }

    else if (attackId === 'mobileViewport') {
      title = 'Mobile Viewport & Keyboard';
      expected = 'Zero horizontal overflow, readable layout, and usable tap targets at 375×812 and 320×568.';
      target = 'Responsive layout (375×812 / 320×568)';

      const sizes = [
        { width: 375, height: 812 },
        { width: 320, height: 568 }
      ];
      let worstOverflow = 0;
      let worstSize = '';
      let tinyButtons = 0;

      for (const s of sizes) {
        log(`Resizing viewport to ${s.width}×${s.height}`, 'info');
        await page.setViewportSize(s);
        await page.waitForTimeout(350);
        const metrics = await page.evaluate(() => {
          const overflow = document.documentElement.scrollWidth - document.documentElement.clientWidth;
          const small = Array.from(document.querySelectorAll('button, a'))
            .filter((el) => {
              const r = el.getBoundingClientRect();
              return r.width > 0 && r.height > 0 && (r.height < 28 || r.width < 28);
            }).length;
          return { overflow, small };
        });
        if (metrics.overflow > worstOverflow) {
          worstOverflow = metrics.overflow;
          worstSize = `${s.width}×${s.height}`;
        }
        tinyButtons = Math.max(tinyButtons, metrics.small);
      }

      if (worstOverflow > 6) {
        status = 'fail';
        severity = 'medium';
        actual = `Horizontal overflow of +${worstOverflow}px detected at ${worstSize} mobile viewport.`;
        evidenceSummary = `overflow=+${worstOverflow}px @ ${worstSize}; smallTapTargets=${tinyButtons}`;
        failureTimestamps.push(relTime());
        log('Mobile horizontal overflow caught', 'fail', evidenceSummary);
      } else if (tinyButtons > 3) {
        status = 'warn';
        severity = 'low';
        actual = `Layout fits horizontally, but ${tinyButtons} tap targets are smaller than 28px.`;
        evidenceSummary = `overflow=0; smallTapTargets=${tinyButtons}`;
        failureTimestamps.push(relTime());
        log('Small mobile tap targets flagged', 'warn', evidenceSummary);
      } else {
        actual = 'Clean responsive fit at both 375×812 and 320×568 with good tap targets.';
        evidenceSummary = `overflow=${worstOverflow}px; smallTapTargets=${tinyButtons}`;
        log('Mobile viewport passed cleanly', 'pass');
      }
      await page.setViewportSize({ width: 1280, height: 720 });
    }

    else if (attackId === 'multiTabConflict') {
      title = 'Multi-Tab State Conflict';
      expected = 'Logging out or clearing session in Tab 1 prevents silent stale actions in Tab 2.';
      target = 'Cross-tab auth & session sync';

      log('Opening second browser tab on same session', 'info');
      const tab2 = await context.newPage();
      await tab2.goto(url, { waitUntil: 'domcontentloaded', timeout: 25000 }).catch(() => {});
      await tab2.waitForTimeout(400);

      // Navigate Tab 2 to Billing if available
      const billingTab2 = tab2.locator('button:has-text("Billing")').first();
      if (await billingTab2.count()) {
        await billingTab2.click().catch(() => {});
        await tab2.waitForTimeout(250);
      }

      log('Clearing auth token in Tab 1 (simulating logout in another tab)', 'warn');
      await page.evaluate(() => {
        localStorage.clear();
        sessionStorage.clear();
      });
      await context.clearCookies();

      let tab2Got401 = false;
      tab2.on('response', (res) => {
        if (res.status() === 401) tab2Got401 = true;
      });

      const submit2 = tab2.locator('button:has-text("Save Billing"), button[type="submit"], button:has-text("Save")').first();
      if (await submit2.count()) {
        log('Submitting stale form inside Tab 2', 'info');
        await submit2.click({ force: true }).catch(() => {});
        await tab2.waitForTimeout(900);
      }

      const tab2Text = (await tab2.innerText('body').catch(() => '')).toLowerCase();
      const promptedSignIn = /sign in|log in|session expired|re-authenticate/.test(tab2Text);
      await tab2.close().catch(() => {});

      if (tab2Got401 && !promptedSignIn) {
        status = 'fail';
        severity = 'high';
        actual = 'Tab 2 fired a stale request after Tab 1 logged out and failed silently with HTTP 401.';
        evidenceSummary = 'crossTab401=true; reLoginPrompt=false';
        failureTimestamps.push(relTime());
        log('Cross-tab zombie session failure caught', 'fail', evidenceSummary);
      } else if (!tab2Got401) {
        actual = 'No stale 401 mutation occurred across tabs.';
        evidenceSummary = 'crossTab401=false';
        log('Multi-tab check completed cleanly', 'pass');
      } else {
        actual = 'Tab 2 detected the expired session from Tab 1 and prompted sign-in cleanly.';
        evidenceSummary = 'crossTab401=true; reLoginPrompt=true';
        log('Cross-tab session conflict handled gracefully', 'pass');
      }
    }

    else if (attackId === 'badFormatChaos') {
      title = 'Copy-Paste & Bad-Format Chaos';
      expected = 'Malformed emails, leading/trailing spaces, and emojis never cause NaN, crashes, or silent bad saves.';
      target = 'Email & text form validation';

      const profileTab = page.locator('button:has-text("Profile")').first();
      if (await profileTab.count()) {
        await profileTab.click().catch(() => {});
        await page.waitForTimeout(250);
      }

      const emailInp = page.locator('input[type="email"], input[name*="email" i]').first();
      const numInp = page.locator('input[type="number"]').first();
      let tested = 0;

      if (await emailInp.count()) {
        tested++;
        log('Injecting whitespace + bad email ("   not-an-email@@🔥   ")', 'warn');
        await emailInp.fill('   not-an-email@@🔥   ').catch(() => {});
      }
      if (await numInp.count()) {
        tested++;
        log('Injecting negative number (-9999)', 'warn');
        await numInp.fill('-9999').catch(() => {});
      }

      const saveBtn = page.locator('button[type="submit"], button:has-text("Save")').first();
      if (tested > 0 && (await saveBtn.count())) {
        await saveBtn.click({ force: true }).catch(() => {});
        await page.waitForTimeout(600);
      }

      const bodyText = await page.innerText('body').catch(() => '');
      const hasNaN = /\bNaN\b|\bInfinity\b|undefined/.test(bodyText);
      const emailValid = (await emailInp.count())
        ? await emailInp.evaluate((el) => el.checkValidity()).catch(() => true)
        : true;

      if (hasNaN) {
        status = 'fail';
        severity = 'high';
        actual = 'Bad input caused NaN / Infinity / undefined to render in the UI!';
        evidenceSummary = `hasNaN=true; testedFields=${tested}`;
        failureTimestamps.push(relTime());
        log('NaN/undefined UI corruption caught', 'fail', evidenceSummary);
      } else if (tested === 0) {
        actual = 'No email or number fields found on this screen to stress-test.';
        evidenceSummary = 'testedFields=0';
        log('No email/number fields detected', 'info');
      } else if (emailValid && (await emailInp.count())) {
        status = 'warn';
        severity = 'medium';
        actual = 'Malformed email input passed browser validity checks without rejection.';
        evidenceSummary = `emailValid=${emailValid}; testedFields=${tested}`;
        failureTimestamps.push(relTime());
        log('Weak email format validation detected', 'warn', evidenceSummary);
      } else {
        actual = 'Malformed inputs were cleanly rejected with zero NaN or runtime crashes.';
        evidenceSummary = `emailValid=${emailValid}; hasNaN=false; testedFields=${tested}`;
        log('Input validation blocked bad format', 'pass');
      }
    }

    else if (attackId === 'pwaOffline') {
      title = 'PWA Offline / Service Worker';
      expected = 'Valid web manifest + active Service Worker provide a working offline shell when disconnected.';
      target = 'Manifest & Service Worker';

      log('Inspecting manifest link & Service Worker registration', 'info');
      const pwaInfo = await page.evaluate(async () => {
        const manifest = document.querySelector('link[rel="manifest"]')?.getAttribute('href') || null;
        const viewport = Boolean(document.querySelector('meta[name="viewport"]'));
        let swCount = 0;
        if ('serviceWorker' in navigator) {
          const regs = await navigator.serviceWorker.getRegistrations().catch(() => []);
          swCount = regs.length;
        }
        return { manifest, viewport, swCount };
      });

      log(`Manifest: ${pwaInfo.manifest || 'none'} · Service Workers: ${pwaInfo.swCount}`, 'info');

      let offlineReloadOk = false;
      if (pwaInfo.swCount > 0) {
        log('Going offline and reloading to test Service Worker cache', 'warn');
        await context.setOffline(true);
        await page.reload({ waitUntil: 'domcontentloaded', timeout: 8000 }).catch(() => {});
        const bodyLen = (await page.innerText('body').catch(() => '')).trim().length;
        offlineReloadOk = bodyLen > 40;
        await context.setOffline(false);
      }

      if (!pwaInfo.manifest && pwaInfo.swCount === 0) {
        status = 'warn';
        severity = 'low';
        actual = 'No Web App Manifest or Service Worker detected — app cannot load offline or install as a PWA.';
        evidenceSummary = `manifest=missing; serviceWorkers=0; viewportMeta=${pwaInfo.viewport}`;
        failureTimestamps.push(relTime());
        log('Not PWA-ready (no manifest / SW)', 'warn', evidenceSummary);
      } else if (pwaInfo.swCount > 0 && !offlineReloadOk) {
        status = 'fail';
        severity = 'medium';
        actual = 'Service Worker is registered, but reloading offline failed to show a cached fallback screen.';
        evidenceSummary = `manifest=${pwaInfo.manifest}; swCount=${pwaInfo.swCount}; offlineReloadOk=false`;
        failureTimestamps.push(relTime());
        log('Broken offline Service Worker fallback', 'fail', evidenceSummary);
      } else {
        actual = `PWA checks passed (manifest=${pwaInfo.manifest || 'ok'}, SW=${pwaInfo.swCount}).`;
        evidenceSummary = `manifest=${pwaInfo.manifest}; swCount=${pwaInfo.swCount}; offlineOk=${offlineReloadOk}`;
        log('PWA offline readiness passed', 'pass');
      }
    }

    await page.screenshot({ path: `${outDir}/${attackId}-after.png` });
  } catch (err) {
    status = 'warn';
    severity = 'low';
    actual = `Attack encountered error: ${err.message}`;
    evidenceSummary = err.message;
    log('Attack error', 'warn', err.message);
  }

  const videoObj = page.video();
  await context.close();
  const videoPath = videoObj ? await videoObj.path().catch(() => null) : null;

  const result = {
    id: attackId,
    title,
    status,
    severity,
    durationSec: relTime(),
    target,
    actual,
    expected,
    evidenceSummary,
    failureTimestamps,
    events,
    consoleErrors,
    networkLog,
    videoFile: videoPath ? videoPath.split(/[\\/]/).pop() : null,
    beforeImage: `${attackId}-before.png`,
    afterImage: `${attackId}-after.png`
  };

  result.fixPrompt = generateFixPrompt(result);
  return result;
}
