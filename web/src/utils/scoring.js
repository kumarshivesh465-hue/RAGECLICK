/**
 * Shared RAGECLICK Resilience Scoring Rubric (0–100 + Letter Grade A–F).
 * Mirrors runner/scoring.js so UI, Runner API, MCP, and HTML reports agree identically.
 */
export function computeResilienceScore(results = []) {
  if (!Array.isArray(results) || results.length === 0) {
    return {
      score: 100,
      grade: 'A',
      label: 'NO RESULTS YET',
      capReason: null,
      passes: 0,
      warns: 0,
      fails: 0,
      criticalFails: 0,
      highFails: 0,
      mediumFails: 0
    };
  }

  let total = 0;
  let passes = 0;
  let warns = 0;
  let fails = 0;
  let criticalFails = 0;
  let highFails = 0;
  let mediumFails = 0;

  for (const r of results) {
    const sev = (r.severity || 'low').toLowerCase();
    if (r.status === 'pass') {
      passes++;
      total += 100;
    } else if (r.status === 'warn') {
      warns++;
      total += sev === 'high' ? 35 : sev === 'medium' ? 55 : 75;
    } else {
      fails++;
      if (sev === 'critical') {
        criticalFails++;
        total += 0;
      } else if (sev === 'high') {
        highFails++;
        total += 0;
      } else if (sev === 'medium') {
        mediumFails++;
        total += 20;
      } else {
        total += 35;
      }
    }
  }

  let score = Math.round(total / results.length);
  let capReason = null;

  if (criticalFails > 0 && score > 39) {
    score = 39;
    capReason = `Capped at 39: ${criticalFails} critical failure(s)`;
  } else if (highFails > 0 && score > 69) {
    score = 69;
    capReason = `Capped at 69: ${highFails} high-severity failure(s)`;
  } else if (mediumFails > 0 && score > 84) {
    score = 84;
    capReason = `Capped at 84: ${mediumFails} medium-severity failure(s)`;
  }

  const grade =
    score >= 90 ? 'A' : score >= 75 ? 'B' : score >= 60 ? 'C' : score >= 40 ? 'D' : 'F';

  const label =
    grade === 'A'
      ? 'GOOD · PRODUCTION READY'
      : grade === 'B'
      ? 'STRONG · MINOR POLISH'
      : grade === 'C'
      ? 'NEEDS WORK · MODERATE RISK'
      : grade === 'D'
      ? 'HIGH RISK · FIX BEFORE LAUNCH'
      : 'VERY BAD · CRITICAL ISSUES';

  return {
    score,
    grade,
    label,
    capReason,
    passes,
    warns,
    fails,
    criticalFails,
    highFails,
    mediumFails
  };
}

export function gradeTone(grade) {
  if (grade === 'A' || grade === 'B') {
    return {
      banner: 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300',
      badge: 'border-emerald-400/50 bg-emerald-500/20 text-emerald-200',
      bar: 'bg-emerald-400'
    };
  }
  if (grade === 'C' || grade === 'D') {
    return {
      banner: 'border-amber-500/40 bg-amber-500/10 text-amber-300',
      badge: 'border-amber-400/50 bg-amber-500/20 text-amber-200',
      bar: 'bg-amber-400'
    };
  }
  return {
    banner: 'border-red-500/40 bg-red-500/10 text-red-300',
    badge: 'border-red-400/50 bg-red-500/20 text-red-200',
    bar: 'bg-red-500'
  };
}
