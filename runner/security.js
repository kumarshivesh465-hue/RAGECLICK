/**
 * Safety validation for target URLs before launching Playwright.
 * Blocks cloud metadata endpoints and enforces http/https protocols.
 */
export function validateTargetUrl(rawUrl, confirmedOwned) {
  if (!confirmedOwned) {
    throw new Error('Ownership confirmation required: confirm you own this app or are testing a demo target.');
  }
  let parsed;
  try {
    parsed = new URL(rawUrl);
  } catch {
    throw new Error('Invalid URL. Include https:// or http://');
  }
  if (!['http:', 'https:'].includes(parsed.protocol)) {
    throw new Error('Only http:// and https:// URLs are allowed.');
  }
  const host = parsed.hostname.toLowerCase();
  const blocked = [
    '169.254.169.254',
    'metadata.google.internal',
    'metadata.aws.internal'
  ];
  if (blocked.includes(host) || host.startsWith('169.254.')) {
    throw new Error('Target host is blocked for security reasons.');
  }
  return parsed.toString();
}
