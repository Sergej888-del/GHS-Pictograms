// src/lib/classifier/modules/aquatic.ts
// Module A3: hazardous to the aquatic environment, short-term (acute) and long-term (chronic), Annex I 4.1.3.5.5.
//
// THE SUMMATION METHOD. Tables 4.1.1 and 4.1.2 add up the concentrations of the ingredients that carry the class, each multiplied by its
// own M-factor where Annex VI sets one, and by the weight the table gives to its category: Chronic 1 counts ten times for Chronic 2, a
// hundred times for Chronic 3. The limit of every row is the same 25 %, and it is read from the rule table, not from this file.
//
// THE M-FACTOR IS A THRESHOLD, NOT A DETAIL. It multiplies the concentration, so a missing one understates the mixture by a factor of
// ten or more. Order: the M-factor of Annex VI first, then Table 4.1.3 from an L(E)C50 or NOEC that the user entered, otherwise 1 with
// a warning. 170 of the 554 M-factor rows in our copy of Annex VI are flagged for review, and such a row is named on the line.
//
// WHAT IS NOT CALCULATED. The additivity formula of 4.1.3.5.2 (toxicity of the tested part of a mixture from the L(E)C50 of its
// ingredients) is a second route; this module uses the summation method alone and says so where ingredients have no data.
//
// All text for people is English: it travels to the browser.

import { isWaterQuery, normalizeSearchQuery } from '../../searchQuery.ts';
import { decide } from '../data.ts';
import type {
  Aggregate, Candidate, ClassifierData, ClassifierModule, Contribution, Decision, GenericLimitRow, MFactorRow,
  ModuleContext, ModuleOutput, NormalizedComponent, NormalizedInput, RuleLookup, Supplemental, Warning,
} from '../types.ts';

const ACUTE = 'AQUATIC_ACUTE';
const CHRONIC = 'AQUATIC_CHRONIC';

export const A3_RULES = {
  acute1: 'T4.1.1-ACUTE1',
  chronic: ['T4.1.2-CHRONIC1', 'T4.1.2-CHRONIC2', 'T4.1.2-CHRONIC3', 'T4.1.2-CHRONIC4'],
  relevantSevere: '4.1.3.1-RELEVANT-A1C1',
  relevantRest: '4.1.3.1-RELEVANT-C2-4',
  unknown: '4.1.3.6.1-UNKNOWN',
  mAcute: 'T4.1.3-ACUTE-B',
  mChronicNrd: 'T4.1.3-CHRONIC-NRD-B',
  mChronicRd: 'T4.1.3-CHRONIC-RD-B',
} as const;

const EPS = 1e-9;
const BANDS = 5;

/* ── the M-factor of one ingredient ──────────────────────────────────────── */

type MSource = 'annex6' | 'table' | 'default';
interface MFactor { value: number; source: MSource; provenance: string; ruleKey: string | null }

/**
 * Table 4.1.3 from a measured value: the bands are rows of the rule table, read as "limitLow < value <= limitHigh".
 * The chronic column depends on whether the substance is rapidly degradable, and for the first chronic band the source prints a dash
 * for a rapidly degradable one: no M-factor, which the engine reads as 1.
 */
function fromTable(value: number, prefix: string, rules: RuleLookup, warnings: Warning[]): MFactor | null {
  for (let i = 1; i <= BANDS; i++) {
    const ruleKey = `${prefix}${i}`;
    const row = rules.get(ruleKey);
    if (!row) {
      warnings.push({
        code: 'RULE_MISSING', level: 'critical', ruleKey,
        message: 'A row of the M-factor table this class rests on is not in the rule table: report this result.',
      });
      return null;
    }
    const { limitLow, limitHigh } = row;
    if (limitLow == null || limitHigh == null) continue;
    if (value > limitLow + EPS && value <= limitHigh + EPS) {
      return { value: row.value ?? 1, source: 'table', ruleKey, provenance: `M = ${row.value ?? 1} from Table 4.1.3 for ${value} mg/l` };
    }
  }
  // Above the top band there is no M-factor; below the bottom one the table says to continue in factors of ten, and that is a decision
  // for a person, not for this tool.
  return null;
}

function annex6M(rows: MFactorRow[] | undefined, scope: 'acute' | 'chronic', c: NormalizedComponent, warnings: Warning[]): MFactor | null {
  const match = (rows ?? []).filter((r) => (r.scope ?? '').toLowerCase().includes(scope) || r.scope == null);
  if (!match.length) return null;
  // Several rows of one scope: the strictest, as everywhere else in the engine.
  const best = match.reduce((a, b) => (b.value > a.value ? b : a));
  if (best.needsReview) {
    warnings.push({
      code: 'LIMIT_NEEDS_REVIEW', level: 'caution', componentId: c.id,
      message: `The M-factor of ${c.name} is flagged for review in our database: the wording of the Annex VI entry is ambiguous. Check it before relying on this line.`,
    });
  }
  return { value: best.value, source: 'annex6', ruleKey: null, provenance: `M = ${best.value} — Annex VI: ${best.raw}` };
}

function mFactorOf(c: NormalizedComponent, scope: 'acute' | 'chronic', rules: RuleLookup, warnings: Warning[]): MFactor {
  const own = annex6M(c.input.mFactors, scope, c, warnings);
  if (own) return own;

  const eco = c.input.ecotox ?? null;
  if (scope === 'acute') {
    const value = lowestOf([eco?.lc50Fish, eco?.ec50Daphnia, eco?.ec50Algae]);
    const fromRule = value == null ? null : fromTable(value, A3_RULES.mAcute, rules, warnings);
    if (fromRule) return fromRule;
  } else if (eco?.noec != null) {
    const prefix = eco.rapidlyDegradable ? A3_RULES.mChronicRd : A3_RULES.mChronicNrd;
    const fromRule = fromTable(eco.noec, prefix, rules, warnings);
    if (fromRule) return fromRule;
  }
  return { value: 1, source: 'default', ruleKey: null, provenance: 'M = 1 — no M-factor in Annex VI and none derivable from the data entered' };
}

const lowestOf = (xs: (number | null | undefined)[]): number | null => {
  const list = xs.filter((x): x is number => x != null && x > 0);
  return list.length ? Math.min(...list) : null;
};

/* ── one ingredient of the sum ───────────────────────────────────────────── */

interface Member {
  c: NormalizedComponent;
  /** Category of the ingredient in this class. */
  categoryCode: string;
  m: MFactor;
  relevance: number;
  relevanceRuleKey: string;
}

const pct = (x: number): string => (x >= 1 ? x.toFixed(1) : Number(x.toPrecision(3)).toString());
const num = (x: number): string => Number(x.toPrecision(4)).toString();

function members(input: NormalizedInput, classCode: string, rules: RuleLookup, warnings: Warning[], g: Record<string, number>): Member[] {
  const scope = classCode === ACUTE ? 'acute' : 'chronic';
  const out: Member[] = [];
  for (const c of input.components) {
    if (c.conc <= 0) continue;
    for (const p of c.classifications) {
      if (p.classCode !== classCode || p.categoryCode == null) continue;
      // Acute 1 and Chronic 1 are the severe categories: they are relevant from ten times lower, and lower still with an M-factor.
      const severe = p.categoryCode === '1';
      const m = severe ? mFactorOf(c, scope, rules, warnings) : { value: 1, source: 'default' as const, ruleKey: null, provenance: 'M applies to category 1 only' };
      const relevanceRuleKey = severe ? A3_RULES.relevantSevere : A3_RULES.relevantRest;
      // "Generally, for substances classified as Acute 1 or Chronic 1 the concentration to be taken into account is (0,1/M) %".
      const relevance = (severe ? g[A3_RULES.relevantSevere]! : g[A3_RULES.relevantRest]!) / (severe ? m.value : 1);
      out.push({ c, categoryCode: p.categoryCode, m, relevance, relevanceRuleKey });
    }
  }
  return out;
}

/* ── the sums of Tables 4.1.1 and 4.1.2 ──────────────────────────────────── */

interface Step { ruleKey: string; result: string; weights: Record<string, number> }

/** The weights of a row of Table 4.1.2 are in the rule row itself: `weightFactor` for Chronic 1, ten for Chronic 2 where it applies. */
function chronicSteps(rules: RuleLookup, warnings: Warning[]): Step[] {
  const steps: Step[] = [];
  const results = ['1', '2', '3', '4'];
  A3_RULES.chronic.forEach((ruleKey, i) => {
    const row = rules.get(ruleKey);
    if (!row) {
      warnings.push({ code: 'RULE_MISSING', level: 'critical', ruleKey, message: 'A row of Table 4.1.2 is not in the rule table: report this result.' });
      return;
    }
    const heavy = row.weightFactor ?? 1;
    const weights: Record<string, number> = { '1': heavy };
    // Chronic 3 counts category 2 ten times; Chronic 4 adds every category up plainly.
    if (i >= 1) weights['2'] = i === 2 ? 10 : 1;
    if (i >= 2) weights['3'] = 1;
    if (i >= 3) { weights['1'] = 1; weights['2'] = 1; weights['4'] = 1; }
    steps.push({ ruleKey, result: results[i]!, weights });
  });
  return steps;
}

interface Sum { value: number; limit: number; reached: boolean; aggregate: Aggregate; counted: Member[] }

function sumOf(list: Member[], step: Step, limit: number): Sum {
  const counted = list.filter((m) => step.weights[m.categoryCode] != null);
  const parts = counted.map((m) => {
    const weight = step.weights[m.categoryCode]!;
    const factor = m.categoryCode === '1' ? m.m.value : 1;
    return { m, weight, factor, value: m.c.conc * weight * factor };
  });
  const value = parts.reduce((s, p) => s + p.value, 0);
  const expr = parts.map((p) => {
    const head = `${p.m.c.name} ${pct(p.m.c.conc)} %`;
    const mul = [p.weight !== 1 ? `× ${p.weight}` : '', p.factor !== 1 ? `× M ${num(p.factor)}` : ''].filter(Boolean).join(' ');
    return mul ? `${head} ${mul}` : head;
  }).join(' + ');
  const reached = value >= limit - EPS;
  return {
    value, limit, reached, counted,
    aggregate: {
      expr: `${expr}${parts.length > 1 || parts.some((p) => p.weight !== 1 || p.factor !== 1) ? ` = ${pct(value)} %` : ''} ${reached ? '>=' : '<'} ${pct(limit)} %`,
      value, threshold: limit, operator: '>=', unit: '%',
    },
  };
}

/* ── one class ───────────────────────────────────────────────────────────── */

function classDecision(classCode: string, input: NormalizedInput, ctx: ModuleContext): { decision: Decision; supplemental: Supplemental[] } {
  const { rules, registry } = ctx;
  const warnings: Warning[] = [];
  const candidates: Candidate[] = [];
  const supplemental: Supplemental[] = [];

  const limitOf = (ruleKey: string): number | null => {
    const row: GenericLimitRow | null = rules.get(ruleKey);
    if (!row || row.limitLow == null) {
      warnings.push({
        code: 'RULE_MISSING', level: 'critical', ruleKey,
        message: 'A limit this class rests on is not in the rule table: report this result.',
      });
      return null;
    }
    return row.limitLow;
  };

  const g: Record<string, number> = {};
  for (const ruleKey of [A3_RULES.relevantSevere, A3_RULES.relevantRest]) {
    const v = limitOf(ruleKey);
    if (v == null) {
      return {
        decision: decide({
          module: 'A3', classCode, categoryCode: null, status: 'insufficient_data', warnings,
          reason: 'The rule table behind this class is incomplete, so nothing was calculated.',
        }, rules, registry),
        supplemental,
      };
    }
    g[ruleKey] = v;
  }

  const all = members(input, classCode, rules, warnings, g);
  const relevant = all.filter((m) => m.c.conc >= m.relevance - EPS);
  const dropped = all.filter((m) => m.c.conc < m.relevance - EPS);

  const steps: Step[] = classCode === ACUTE
    ? [{ ruleKey: A3_RULES.acute1, result: '1', weights: { '1': 1 } }]
    : chronicSteps(rules, warnings);

  let won: { step: Step; sum: Sum } | null = null;
  for (const step of steps) {
    const limit = limitOf(step.ruleKey);
    if (limit == null) continue;
    const sum = sumOf(relevant, step, limit);
    if (sum.counted.length) {
      candidates.push({ categoryCode: step.result, ruleKey: step.ruleKey, passed: !won && sum.reached, note: sum.aggregate.expr });
    }
    // The procedure is tiered: the first category reached is the answer, and the softer rows below are not even looked at (4.1.3.5.5.2.1).
    if (!won && sum.counted.length && sum.reached) won = { step, sum };
  }

  const contributions: Contribution[] = all.map((m) => {
    const counted = relevant.includes(m) && (won ? won.sum.counted.includes(m) : true);
    const said = m.c.classifications.filter((p) => p.classCode === classCode).map((p) => p.raw || `${p.classCode} ${p.categoryCode ?? ''}`.trim());
    const below = relevant.includes(m) ? '' : `; below the relevance limit of ${pct(m.relevance)} %`;
    return {
      componentId: m.c.id, name: m.c.name, conc: m.c.conc,
      value: m.categoryCode === '1' ? m.c.conc * m.m.value : m.c.conc,
      limit: won ? won.sum.limit : null,
      limitSource: m.categoryCode === '1' && m.m.source === 'annex6' ? 'M' : 'GCL',
      provenance: `${said.join(', ')} — ${m.categoryCode === '1' ? m.m.provenance : 'counted at its concentration (the M-factor applies to category 1 only)'}${below}`,
      counted,
    };
  });

  // An ingredient of category 1 without an M-factor: the sum may be ten times too small, and that has to be said out loud.
  // The warning covers the ingredients left out of the sum as well: M = 1 is what pushed them below the relevance limit, and a
  // silent "not classified" would be the worst of both.
  const assumed = all.filter((m) => m.categoryCode === '1' && m.m.source === 'default');
  if (assumed.length) {
    const outside = assumed.filter((m) => dropped.includes(m));
    warnings.push({
      code: 'M_FACTOR_ASSUMED', level: 'caution',
      message: `${assumed.map((m) => m.c.name).join(', ')} ${assumed.length > 1 ? 'are' : 'is'} in category 1 of this class and Annex VI sets no M-factor. M = 1 was used. Where the supplier states an L(E)C50 below 1 mg/l or a NOEC below 0,1 mg/l, Table 4.1.3 gives a factor of ten or more, and the sum above is then too low by that factor.${outside.length ? ` With M = 1 the relevance limit of this class stays at ${pct(outside[0]!.relevance)} %, and ${outside.map((m) => m.c.name).join(', ')} fell below it: an M-factor would have put ${outside.length > 1 ? 'them' : 'it'} into the sum.` : ''}`,
    });
  }
  if (dropped.length) {
    warnings.push({
      code: 'BELOW_RELEVANCE', level: 'caution', ruleKey: dropped[0]!.relevanceRuleKey,
      message: `${dropped.map((m) => `${m.c.name} (${pct(m.c.conc)} %)`).join(', ')} ${dropped.length > 1 ? 'are' : 'is'} below the relevance limit of this class and ${dropped.length > 1 ? 'were' : 'was'} left out of the sum. CLP allows an ingredient below that limit to be counted where there is reason to suspect it is still relevant, and names highly toxic ones as the case (4.1.3.5.5.5).`,
    });
  }

  // 4.1.3.6.1: ingredients with no usable information on this hazard. The statement goes on the label and in the SDS, so it is a line
  // of the result, not a footnote.
  const silent = input.components.filter((c) => c.conc > 0
    && !c.input.knownNonhazard
    && !isWaterQuery(normalizeSearchQuery(c.name.replace(/\(.*?\)/g, '')))
    && !c.classifications.some((p) => p.classCode === ACUTE || p.classCode === CHRONIC)
    && c.conc >= g[A3_RULES.relevantRest]!);
  const unknownConc = silent.reduce((s, c) => s + c.conc, 0);
  if (unknownConc > 0) {
    const row = rules.get(A3_RULES.unknown);
    supplemental.push({
      kind: 'NOTE', code: null,
      text: `Contains ${pct(unknownConc)} % of components with unknown hazards to the aquatic environment. This sentence is required on the label and in the safety data sheet (4.1.3.6.1): ${silent.map((c) => `${c.name} ${pct(c.conc)} %`).join(', ')} carry no aquatic classification here. The result below rests on the known ingredients only.`,
      ruleKey: A3_RULES.unknown, raw: row?.raw ?? null, componentIds: silent.map((c) => c.id),
    });
  }

  const common = { module: 'A3', classCode, contributions, candidates, warnings };
  if (won) {
    return {
      decision: decide({
        ...common, categoryCode: won.step.result, status: 'classified', ruleKey: won.step.ruleKey, aggregate: won.sum.aggregate,
      }, rules, registry),
      supplemental,
    };
  }
  const softest = steps[steps.length - 1]!;
  const limit = limitOf(softest.ruleKey);
  const last = limit == null ? null : sumOf(relevant, softest, limit);
  return {
    decision: decide({
      ...common, categoryCode: null, status: 'not_classified', ruleKey: softest.ruleKey,
      reason: !all.length
        ? 'No ingredient in this mixture carries a harmonised classification in this class.'
        : !relevant.length
          ? `Every ingredient that carries this class is below its relevance limit: ${all.map((m) => `${m.c.name} ${pct(m.c.conc)} %`).join(', ')}.`
          : `The ingredients that carry this class do not reach the limit: ${last?.aggregate.expr ?? ''}.`,
      aggregate: relevant.length ? last?.aggregate ?? null : null,
    }, rules, registry),
    supplemental,
  };
}

export const aquaticModule: ClassifierModule = {
  key: 'A3',
  title: 'Aquatic environment',
  classes: [ACUTE, CHRONIC],
  implemented: true,
  run(input: NormalizedInput, _data: ClassifierData, ctx: ModuleContext): ModuleOutput {
    const acute = classDecision(ACUTE, input, ctx);
    const chronic = classDecision(CHRONIC, input, ctx);
    // The sentence about ingredients with no information is one sentence for the mixture, not one per class.
    const supplemental = acute.supplemental.length ? acute.supplemental : chronic.supplemental;
    return { decisions: [acute.decision, chronic.decision], supplemental };
  },
};
