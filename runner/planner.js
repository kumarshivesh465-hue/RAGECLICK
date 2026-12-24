/**
 * Attack Planner:
 * Uses optional Gemini / OpenAI API key for semantic site-aware planning,
 * with a deterministic heuristic scorer fallback so it always runs cleanly.
 */
const HIGH_MUTATION = /(pay\b|purchase|place order|complete order|subscribe|upgrade|buy now|confirm payment)/i;
const MUTATION_KEYWORDS = /(submit|save|confirm|send|create|delete)/i;
const TAB_OR_NAV = /^(checkout|profile|profile editor|billing|billing address|home|about|settings|reset|cancel|close|back|logout|sign out)$/i;

function heuristicPlan(recon) {
  const scoredButtons = (recon.buttons || [])
    .map((btn) => {
      let score = 0;
      const txt = (btn.text || '').trim();
      if (HIGH_MUTATION.test(txt)) score += 120;
      if (/(₹|\$|€|£)\s*\d+/.test(txt)) score += 80;
      if (/(pay|order|submit)/i.test(btn.selector || '')) score += 60;
      if (MUTATION_KEYWORDS.test(txt)) score += 50;
      if (btn.type === 'submit') score += 35;
      if (TAB_OR_NAV.test(txt)) score -= 90;
      return { ...btn, score };
    })
    .sort((a, b) => b.score - a.score);

  const primaryAction = scoredButtons[0] || null;
  const textInputs = (recon.inputs || []).filter((i) =>
    ['text', 'search', 'textarea', 'email'].includes(i.type) || i.tag === 'textarea'
  );

  return {
    mode: 'heuristic',
    siteSummary: `${recon.title || 'Web App'} — detected ${recon.buttons?.length || 0} buttons, ${recon.inputs?.length || 0} inputs, and ${recon.networkCalls?.length || 0} API calls.`,
    targets: {
      doubleClickSelector: primaryAction?.selector || null,
      doubleClickLabel: primaryAction?.text || 'Primary submit button',
      backSubmitSelector: primaryAction?.selector || null,
      networkDropSelector: primaryAction?.selector || null,
      sessionExpirySelector: primaryAction?.selector || null,
      fuzzSelectors: textInputs.slice(0, 3).map((i) => i.selector)
    }
  };
}

export async function buildAttackPlan(recon) {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return heuristicPlan(recon);

  try {
    const prompt = `You are a QA chaos test planner. Given this website recon JSON, pick the best CSS selectors for 5 impatient user attacks. Respond ONLY with JSON matching {"siteSummary": string, "doubleClickSelector": string|null, "doubleClickLabel": string, "fuzzSelectors": string[]}.\n\nRecon:\n${JSON.stringify(recon).slice(0, 4000)}`;
    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
        temperature: 0.1,
        response_format: { type: 'json_object' },
        messages: [{ role: 'user', content: prompt }]
      })
    });
    if (!res.ok) return heuristicPlan(recon);
    const data = await res.json();
    const parsed = JSON.parse(data.choices?.[0]?.message?.content || '{}');
    const fallback = heuristicPlan(recon);
    return {
      mode: 'ai',
      siteSummary: parsed.siteSummary || fallback.siteSummary,
      targets: {
        ...fallback.targets,
        doubleClickSelector: parsed.doubleClickSelector || fallback.targets.doubleClickSelector,
        doubleClickLabel: parsed.doubleClickLabel || fallback.targets.doubleClickLabel,
        fuzzSelectors: Array.isArray(parsed.fuzzSelectors) && parsed.fuzzSelectors.length
          ? parsed.fuzzSelectors
          : fallback.targets.fuzzSelectors
      }
    };
  } catch {
    return heuristicPlan(recon);
  }
}
