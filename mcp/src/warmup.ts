// mcp/src/warmup.ts
// The first call in a fresh Worker is slow because V8 compiles the code while it runs, and the free plan allows 10 ms of CPU time per
// request. Code outside the request handler has a budget of its own (1 second at start), so the engine is run once here on an invented
// mixture with invented limits, and the server object is built once. The results are thrown away and never reach an answer.
// A whole MCP request cannot be rehearsed here: the library sets timers, and Workers forbid those before the first request.

import { classifyMixture } from '../../src/lib/classifier/engine.ts';
import type { ClassifierData, GenericLimitRow, MixtureInput, RegistryEntry } from '../../src/lib/classifier/types.ts';

const PAIRS: [string, string, string][] = [
  ['ACUTE_TOX_ORAL', '3', 'H301'], ['ACUTE_TOX_DERMAL', '3', 'H311'], ['ACUTE_TOX_INHAL', '3', 'H331'],
  ['SKIN_CORR_IRRIT', '1', 'H314'], ['SKIN_CORR_IRRIT', '1A', 'H314'], ['SKIN_CORR_IRRIT', '2', 'H315'],
  ['EYE_DAMAGE_IRRIT', '1', 'H318'], ['EYE_DAMAGE_IRRIT', '2A', 'H319'],
  ['SKIN_SENS', '1', 'H317'], ['RESP_SENS', '1', 'H334'], ['MUTAGEN', '2', 'H341'], ['CARCINOGEN', '2', 'H351'],
  ['REPRO_TOX', '2', 'H361'], ['STOT_SE', '1', 'H370'], ['STOT_SE', '3 narcotic', 'H336'], ['STOT_RE', '2', 'H373'],
  ['ASPIRATION', '1', 'H304'], ['AQUATIC_ACUTE', '1', 'H400'], ['AQUATIC_CHRONIC', '2', 'H411'], ['FLAM_LIQ', '2', 'H225'],
];

export function warmUp(createServer: () => unknown): void {
  try {
    runEngine();
    createServer();
  } catch (err) {
    // A failed warm-up only costs speed. It must never stop the server.
    console.error('warm-up failed', err instanceof Error ? err.message : 'unknown error');
  }
}

function runEngine(): void {
  const registry: RegistryEntry[] = PAIRS.map(([classCode, categoryCode, hCode], i) => ({
    classCode, categoryCode, hCode, className: classCode, groupType: 'health', euOnly: false, displayOrder: i,
    ghsChapter: null, pictogramCode: 'GHS07', signalWord: 'Warning',
  }));
  const generic: GenericLimitRow[] = PAIRS.map(([classCode, categoryCode]) => ({
    ruleKey: `warmup-${classCode}-${categoryCode}`, kind: 'GCL', classCode, catalogCodes: null, ghsChapter: null,
    ingredientCategory: categoryCode, resultCategory: categoryCode, physicalState: null, operator: '>=', limitLow: 1,
    limitHigh: null, unit: '%', weightFactor: null, value: null, valueUnit: null, formulaRaw: null, raw: 'warm-up row',
    sourceRef: 'warm-up', sourceSection: null, marker: null, note: null, needsReview: false,
  }));
  const data: ClassifierData = { generic, registry, release: null };
  const input: MixtureInput = {
    components: [{
      id: 'c1', source: 'annex6', indexNumber: '000-000-00-0', name: 'warm-up', conc: 50,
      classifications: PAIRS.map(([classCode, categoryCode, hCode]) => ({ classCode, categoryCode, hCode, star: false, raw: `${classCode} ${categoryCode}` })),
      hCodes: PAIRS.map((p) => p[2]), euhCodes: ['EUH066'],
      scl: [{ raw: 'STOT SE 1; H370: C >= 10 %', classCat: 'STOT SE 1', hCode: 'H370', limitLow: 10, limitHigh: null, conditionText: null, needsReview: false }],
      mFactors: [{ raw: 'M=1', value: 1, scope: 'acute', needsReview: false }],
    }, { id: 'c2', source: 'supplier', name: 'water', conc: 50, classifications: [], knownNonhazard: true }],
    properties: { physicalState: 'liquid', ph: 7 },
  };
  for (let i = 0; i < 3; i++) classifyMixture(input, data, { computedAt: null });
}
