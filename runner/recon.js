/**
 * Recon pass: captures semantic accessibility/interactive DOM elements
 * and observed network traffic so RAGECLICK understands what any web app does.
 */
export async function runRecon(page, url) {
  const networkCalls = [];
  const onRequest = (req) => {
    const type = req.resourceType();
    if (type === 'fetch' || type === 'xhr') {
      networkCalls.push({
        method: req.method(),
        url: req.url(),
        type
      });
    }
  };
  page.on('request', onRequest);

  await page.goto(url, { waitUntil: 'networkidle', timeout: 25000 }).catch(() =>
    page.goto(url, { waitUntil: 'domcontentloaded', timeout: 25000 })
  );
  await page.waitForTimeout(800);

  const elements = await page.evaluate(() => {
    const makeSelector = (el) => {
      if (el.dataset?.testid) return `[data-testid="${el.dataset.testid}"]`;
      if (el.id) return `#${CSS.escape(el.id)}`;
      if (el.name) return `${el.tagName.toLowerCase()}[name="${el.name}"]`;
      const role = el.getAttribute('role');
      const text = (el.innerText || el.value || '').trim().slice(0, 40);
      if (el.tagName === 'BUTTON' && text) return `button:has-text("${text.replace(/"/g, '\\"')}")`;
      if (role && text) return `[role="${role}"]:has-text("${text.replace(/"/g, '\\"')}")`;
      return el.tagName.toLowerCase();
    };

    const buttons = Array.from(document.querySelectorAll('button, [role="button"], input[type="submit"]'))
      .filter((el) => el.offsetParent !== null)
      .slice(0, 25)
      .map((el) => ({
        tag: el.tagName.toLowerCase(),
        text: (el.innerText || el.value || el.getAttribute('aria-label') || '').trim().slice(0, 60),
        type: el.getAttribute('type') || 'button',
        selector: makeSelector(el)
      }));

    const inputs = Array.from(document.querySelectorAll('input, textarea'))
      .filter((el) => el.offsetParent !== null && !['hidden', 'submit', 'button'].includes(el.type))
      .slice(0, 20)
      .map((el) => ({
        tag: el.tagName.toLowerCase(),
        type: el.getAttribute('type') || 'text',
        name: el.getAttribute('name') || '',
        placeholder: el.getAttribute('placeholder') || '',
        selector: makeSelector(el)
      }));

    const headings = Array.from(document.querySelectorAll('h1, h2, h3'))
      .slice(0, 10)
      .map((el) => el.innerText.trim().slice(0, 80))
      .filter(Boolean);

    return {
      title: document.title,
      url: location.href,
      headings,
      buttons,
      inputs,
      hasLocalAuthToken: Object.keys(localStorage).some((k) => /token|auth|session|jwt/i.test(k))
    };
  });

  page.off('request', onRequest);

  return {
    ...elements,
    networkCalls: networkCalls.slice(0, 25),
    capturedAt: new Date().toISOString()
  };
}
