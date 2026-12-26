// src/lib/classifier/modules/skinEye.ts
// Module A2: skin corrosion/irritation (Annex I, 3.2.3) and serious eye damage/eye irritation (3.3.3) of a mixture.
//
// THE ARITHMETIC. Tables 3.2.3 and 3.3.3 add up concentrations, with a weight of 10 for corrosive ingredients. Written as a sum of
// fractions, "concentration divided by the limit of that ingredient, at least 1", the same tables also take the ingredients that have a
// specific limit of their own in Annex VI. That is how the ECHA Guidance on the Application of the CLP Criteria adds them up, and its
// worked examples are the fixtures of this module (scripts/check-engine.ts, section 12). Without specific limits both forms give
// the same answer: 10 x corrosive + irritant >= 10 is corrosive / 1 + irritant / 10 >= 1.
//
// THREE WAYS TO A RESULT, the strictest one wins:
//   1. additivity, the default;
//   2. Tables 3.2.4 and 3.3.4 when the user says that additivity does not apply (strong acids and bases, inorganic salts, aldehydes,
//      phenols, surfactants). Which mixtures these are cannot be read from Annex VI, so the tool does not guess: it calculates both and
//      says so when the second way would be stricter;
//   3. the pH of the mixture (3.2.3.1.2 and 3.3.3.1.2).
//
// No limit is written in this file: every number is read from `clp_generic_limits` or from the Annex VI entry of the ingredient.
// All text for people is English: it travels to the browser.

import { isWaterQuery, normalizeSearchQuery } from '../../searchQuery.ts';
import { decide } from '../data.ts';
import { sclFor } from './cutoff.ts';
import type {
  Aggregate, Candidate, ClassifierData, ClassifierModule, Contribution, Decision, ModuleContext, ModuleOutput,
  NormalizedComponent, NormalizedInput, RuleLookup, SclRow, Warning,
} from '../types.ts';

const SKIN = 'SKIN_CORR_IRRIT';
const EYE = 'EYE_DAMAGE_IRRIT';

/** Rule keys of `clp_generic_limits`. */
export const A2_RULES = {
  skin: {
    severe: 'T3.2.3-CORR-SUM-GE5', severeToMild: 'T3.2.3-CORR-SUM-1-5', mild: 'T3.2.3-IRRIT-SUM-GE10', weighted: 'T3.2.3-WEIGHTED-GE10',
    aloneSevere: 'T3.2.4-OTHER-CORR', aloneMild: 'T3.2.4-OTHER-IRRIT', relevant: 'T1.1-SKIN_CORR_IRRIT', ph: '3.2.3.1.2-PH',
  },
  eye: {
    severe: 'T3.3.3-CORR+DAM-SUM-GE3', severeToMild: 'T3.3.3-CORR+DAM-SUM-1-3', mild: 'T3.3.3-IRRIT-SUM-GE10', weighted: 'T3.3.3-WEIGHTED-GE10',
    aloneSevere: 'T3.3.4-OTHER-CORR-DAM', aloneMild: 'T3.3.4-OTHER-IRRIT', relevant: 'T1.1-EYE_DAMAGE_IRRIT', ph: '3.3.3.1.2-PH',
  },
} as const;
type RuleSet = (typeof A2_RULES)[keyof typeof A2_RULES];

const EPS = 1e-9;
const CORROSIVE = ['1A', '1B', '1C', '1'];
const EYE_IRRITANT = ['2A', '2B'];

/* ── limits of one ingredient ────────────────────────────────────────────── */

interface OwnLimit { categoryCode: string; row: SclRow; ruleKey: string; low: number }

/** From which concentration this ingredient alone gives the mixture each category. `null` means never. */
interface Limits {
  c: NormalizedComponent;
  /** Category 1 of any kind. */
  severe: number | null;
  severeOwn: boolean;
  /** Skin only: at least 1A, at least 1B, at least 1C. */
  sub: { '1A': number | null; '1B': number | null; '1C': number | null };
  /** Skin only: corrosive in Category 1 without a sub-category. */
  unsplit: boolean;
  /** Category 2, or stricter. */
  mild: number | null;
  mildOwn: boolean;
  /** Category 1 by its own classification, not a mere irritant. */
  isSevere: boolean;
  own: OwnLimit[];
  /** Below this concentration the ingredient is not a relevant one. */
  relevance: number;
}

interface Generic { severe: number; severeToMild: number; mild: number; relevant: number; aloneSevere: number; aloneMild: number }

const lowest = (xs: (number | null | undefined)[]): number | null => {
  const list = xs.filter((x): x is number => x != null);
  return list.length ? Math.min(...list) : null;
};

/**
 * The Category 2 limit of an ingredient that has a specific limit for Category 1 and none for Category 2. The generic pair would be
 * wrong in both directions, so the specific limit is scaled by the ratio the table itself uses between its two columns (skin 5 % and
 * 1 %, eye 3 % and 1 %). Annex VI usually prints both rows and this case does not arise; where it does, the reader is told.
 */
function scaledMild(ownSevere: number | null, isSevere: boolean, g: Generic): number {
  if (ownSevere != null) return ownSevere * (g.severeToMild / g.severe);
  return isSevere ? g.severeToMild : g.mild;
}

/**
 * The specific limits of an ingredient in one class. `sclFor` gives up on a row that prints the class without the category ("Eye Irrit.;
 * H319: C >= 5 %", entry 615-012-00-7). The H code settles it here: one H code is one category in these two classes, H314 excepted.
 */
function ownLimits(c: NormalizedComponent, classCode: string, warnings: Warning[]): OwnLimit[] {
  const byH: Record<string, string> = classCode === SKIN ? { H315: '2' } : { H318: '1', H319: '2A' };
  const { usable, unusable } = sclFor(c, classCode);
  const key = c.input.indexNumber ?? c.id;
  const out: OwnLimit[] = [];
  for (const e of usable) {
    if (e.row.limitLow != null) out.push({ categoryCode: e.categoryCode, row: e.row, ruleKey: e.ruleKey, low: e.row.limitLow });
  }
  for (const u of unusable) {
    const category = u.row.hCode ? byH[u.row.hCode] : undefined;
    if (category && u.row.limitLow != null) {
      out.push({ categoryCode: category, row: u.row, ruleKey: `SCL:${key}:${(c.input.scl ?? []).indexOf(u.row) + 1}`, low: u.row.limitLow });
      continue;
    }
    warnings.push({
      code: 'SCL_UNUSABLE', level: 'caution', componentId: c.id,
      message: `${c.name} carries a specific concentration limit for this class in Annex VI, but ${u.why}. The generic limit was used instead: check the Annex VI entry before relying on this line.`,
    });
  }
  // Annex VI entry 607-008-00-9 prints "Skin Corr. 1B: C >= 2 %" next to "Skin Irrit. 2: 5 % <= C < 25 %". Two rows of one
  // class cannot both hold at 10 %. The printed text is applied, the stricter row wins, and the reader is told.
  for (const a of out) {
    for (const b of out) {
      if (!CORROSIVE.includes(a.categoryCode) || CORROSIVE.includes(b.categoryCode)) continue;
      if (b.row.limitHigh != null && a.low < b.row.limitHigh && (a.row.limitHigh == null || b.low < a.row.limitHigh)) {
        warnings.push({
          code: 'SCL_OVERLAP', level: 'caution', componentId: c.id, ruleKey: a.ruleKey,
          message: `The specific limits that Annex VI prints for ${c.name} contradict each other: “${a.row.raw}” and “${b.row.raw}”. The stricter one was applied, as printed. Check the entry before relying on this line.`,
        });
      }
    }
  }
  for (const e of out) {
    if (!e.row.needsReview) continue;
    warnings.push({
      code: 'LIMIT_NEEDS_REVIEW', level: 'caution', componentId: c.id, ruleKey: e.ruleKey,
      message: `The specific concentration limit of ${c.name} is flagged for review in our database: the wording of the source is ambiguous.`,
    });
  }
  return out;
}

const categoriesOf = (c: NormalizedComponent, classCode: string): string[] =>
  c.classifications.filter((p) => p.classCode === classCode && p.categoryCode != null).map((p) => p.categoryCode as string);

function skinLimits(c: NormalizedComponent, g: Generic, warnings: Warning[]): Limits | null {
  const cats = categoriesOf(c, SKIN);
  const corrosive = cats.filter((x) => CORROSIVE.includes(x));
  if (!corrosive.length && !cats.includes('2')) return null;

  const own = ownLimits(c, SKIN, warnings);
  const ownSevere = own.filter((o) => CORROSIVE.includes(o.categoryCode));
  const ownSevereLow = lowest(ownSevere.map((o) => o.low));
  const ownMild = own.filter((o) => o.categoryCode === '2');
  const isSevere = corrosive.length > 0 || ownSevere.length > 0;

  // The category that the limits speak about: the rows of Annex VI if there are any, otherwise the classification.
  const steps: { categoryCode: string; low: number }[] = ownSevere.length
    ? ownSevere
    : corrosive.map((categoryCode) => ({ categoryCode, low: g.severe }));
  const atLeast = (...cs: string[]) => lowest(steps.filter((s) => cs.includes(s.categoryCode)).map((s) => s.low));
  const severe = lowest(steps.map((s) => s.low));

  const mild = lowest([ownMild.length ? lowest(ownMild.map((o) => o.low)) : scaledMild(ownSevereLow, isSevere, g), severe]);

  return {
    c, severe, severeOwn: ownSevere.length > 0,
    sub: { '1A': atLeast('1A'), '1B': atLeast('1A', '1B'), '1C': atLeast('1A', '1B', '1C') },
    unsplit: steps.some((s) => s.categoryCode === '1'),
    mild, mildOwn: ownMild.length > 0 || ownSevereLow != null, isSevere, own,
    relevance: lowest([g.relevant, ...own.map((o) => o.low)]) as number,
  };
}

function eyeLimits(c: NormalizedComponent, g: Generic, warnings: Warning[]): Limits | null {
  const eye = categoriesOf(c, EYE);
  const corrosive = categoriesOf(c, SKIN).some((x) => CORROSIVE.includes(x));
  const isSevere = corrosive || eye.includes('1');
  if (!isSevere && !eye.some((x) => EYE_IRRITANT.includes(x))) return null;

  const own = ownLimits(c, EYE, warnings);
  const ownDamage = own.filter((o) => o.categoryCode === '1');
  const ownMild = own.filter((o) => EYE_IRRITANT.includes(o.categoryCode));
  // A skin-corrosive ingredient damages the eye from the concentration at which it corrodes the skin. The warnings about its skin rows
  // are printed on the skin line, not here again.
  const ownSkin = corrosive ? ownLimits(c, SKIN, []).filter((o) => CORROSIVE.includes(o.categoryCode)) : [];
  // The order is strict, not a comparison: an eye row of its own, else the skin row that makes it corrosive, else the generic limit.
  // Taking the lower of a specific and a generic limit would count an ingredient as corrosive at a concentration at which Annex VI says
  // it is only an irritant: entry 613-043-01-8 is corrosive from 50 %, and the generic 3 % would have put it in the sum seventeen times
  // too early.
  const ownSevere = lowest(ownDamage.map((o) => o.low)) ?? lowest(ownSkin.map((o) => o.low));
  const severe = ownSevere ?? (isSevere ? g.severe : null);
  const severeOwn = ownSevere != null;
  const mild = lowest([ownMild.length ? lowest(ownMild.map((o) => o.low)) : scaledMild(severeOwn ? severe : null, isSevere, g), severe]);

  return {
    c, severe, severeOwn, sub: { '1A': null, '1B': null, '1C': null }, unsplit: false,
    mild, mildOwn: ownMild.length > 0, isSevere, own: [...own, ...ownSkin],
    relevance: lowest([g.relevant, ...own.map((o) => o.low), ...ownSkin.map((o) => o.low)]) as number,
  };
}

/* ── the sum ─────────────────────────────────────────────────────────────── */

function pct(x: number): string {
  if (x >= 1) return x.toFixed(1);
  return Number(x.toPrecision(3)).toString();
}
const num = (x: number): string => Number(x.toPrecision(4)).toString();

type Pick = (l: Limits) => number | null;
const fraction = (list: Limits[], pick: Pick): number =>
  list.reduce((s, l) => { const lim = pick(l); return lim == null ? s : s + l.c.conc / lim; }, 0);

interface Total { value: number; reached: boolean; aggregate: Aggregate; ruleKey: string; members: Limits[] }

/** The sum for Category 1. In the words of the table when every limit is generic, as fractions when an ingredient has its own. */
function severeTotal(list: Limits[], pick: Pick, g: Generic, keys: RuleSet): Total {
  const members = list.filter((l) => pick(l) != null);
  const value = fraction(members, pick);
  const reached = value >= 1 - EPS;
  if (members.some((l) => l.severeOwn)) {
    return { value, reached, members, ruleKey: keys.severe, aggregate: asFractions(members, pick, value, reached) };
  }
  const sum = members.reduce((s, l) => s + l.c.conc, 0);
  return {
    value, reached, members, ruleKey: keys.severe,
    aggregate: {
      expr: `${members.map((l) => `${l.c.name} ${pct(l.c.conc)} %`).join(' + ')}${members.length > 1 ? ` = ${pct(sum)} %` : ''} ${reached ? '>=' : '<'} ${pct(g.severe)} %`,
      value: sum, threshold: g.severe, operator: '>=', unit: '%',
    },
  };
}

/** The sum for Category 2: corrosive ingredients with their weight, plus irritant ones. */
function mildTotal(list: Limits[], g: Generic, keys: RuleSet): Total {
  const members = list.filter((l) => l.mild != null);
  const value = fraction(members, (l) => l.mild);
  const reached = value >= 1 - EPS;
  const severe = members.filter((l) => l.isSevere);
  const mild = members.filter((l) => !l.isSevere);
  const ruleKey = !mild.length ? keys.severeToMild : !severe.length ? keys.mild : keys.weighted;
  if (members.some((l) => l.mildOwn || l.severeOwn)) {
    return { value, reached, members, ruleKey, aggregate: asFractions(members, (l) => l.mild, value, reached) };
  }
  const weight = g.mild / g.severeToMild;
  const side = (xs: Limits[]) => xs.map((l) => `${l.c.name} ${pct(l.c.conc)} %`).join(' + ');
  const total = (xs: Limits[]) => xs.reduce((s, l) => s + l.c.conc, 0);
  if (!mild.length || !severe.length) {
    const only = mild.length ? mild : severe;
    const limit = mild.length ? g.mild : g.severeToMild;
    return {
      value, reached, members, ruleKey,
      aggregate: {
        expr: `${side(only)}${only.length > 1 ? ` = ${pct(total(only))} %` : ''} ${reached ? '>=' : '<'} ${pct(limit)} %`,
        value: total(only), threshold: limit, operator: '>=', unit: '%',
      },
    };
  }
  const sum = weight * total(severe) + total(mild);
  return {
    value, reached, members, ruleKey,
    aggregate: {
      expr: `${num(weight)} × (${side(severe)}) + ${side(mild)} = ${pct(sum)} % ${reached ? '>=' : '<'} ${pct(g.mild)} %`,
      value: sum, threshold: g.mild, operator: '>=', unit: '%',
    },
  };
}

function asFractions(members: Limits[], pick: Pick, value: number, reached: boolean): Aggregate {
  const shown = Math.round(value * 100) / 100;
  return {
    expr: `${members.map((l) => `${l.c.name} ${pct(l.c.conc)} / ${num(pick(l) as number)}`).join(' + ')} = ${reached && shown < 1 ? '1' : !reached && shown >= 1 ? '0.99' : shown.toFixed(2)} ${reached ? '>=' : '<'} 1`,
    value, threshold: 1, operator: '>=', unit: null,
  };
}

/* ── one class ───────────────────────────────────────────────────────────── */

interface Outcome {
  categoryCode: string;
  ruleKey: string;
  raw?: string | null;
  aggregate: Aggregate | null;
}

/** Which corrosive sub-category the mixture gets: the note under Table 3.2.3. */
function subCategory(list: Limits[]): string {
  if (list.some((l) => l.severe != null && l.unsplit)) return '1';
  for (const k of ['1A', '1B', '1C'] as const) {
    if (fraction(list, (l) => l.sub[k]) >= 1 - EPS) return k;
  }
  return '1';
}

/** The Annex VI row to quote when one ingredient reaches its own limit without the help of the others. */
function quotedOwnRow(list: Limits[], severe: boolean, pick: Pick): OwnLimit | null {
  for (const l of list) {
    const limit = pick(l);
    if (limit == null || l.c.conc < limit - EPS) continue;
    const row = l.own.filter((o) => (severe ? CORROSIVE.includes(o.categoryCode) : !CORROSIVE.includes(o.categoryCode)) && l.c.conc >= o.low - EPS)
      .sort((a, b) => b.low - a.low)[0];
    if (row) return row;
  }
  return null;
}

/** Tables 3.2.3 and 3.3.3. */
function byAddition(list: Limits[], g: Generic, keys: RuleSet, skin: boolean): Outcome | null {
  const severe = severeTotal(list, (l) => l.severe, g, keys);
  if (severe.members.length && severe.reached) {
    const categoryCode = skin ? subCategory(list) : '1';
    const pick: Pick = categoryCode === '1' ? (l) => l.severe : (l) => l.sub[categoryCode as '1A' | '1B' | '1C'];
    const total = severeTotal(list, pick, g, keys);
    const quoted = quotedOwnRow(list, true, pick);
    return { categoryCode, ruleKey: quoted?.ruleKey ?? keys.severe, raw: quoted?.row.raw ?? null, aggregate: total.aggregate };
  }
  const mild = mildTotal(list, g, keys);
  if (mild.members.length && mild.reached) {
    const quoted = quotedOwnRow(list, false, (l) => l.mild);
    return { categoryCode: skin ? '2' : '2A', ruleKey: quoted?.ruleKey ?? mild.ruleKey, raw: quoted?.row.raw ?? null, aggregate: mild.aggregate };
  }
  return null;
}

/** Tables 3.2.4 and 3.3.4: every ingredient on its own, nothing is added up. An ingredient with its own limit is judged by that limit. */
function byIngredient(list: Limits[], g: Generic, keys: RuleSet, skin: boolean): Outcome | null {
  const alone = (l: Limits, limit: number): Aggregate => ({
    expr: `${l.c.name} at ${pct(l.c.conc)} % >= ${pct(limit)} %`, value: l.c.conc, threshold: limit, operator: '>=', unit: '%',
  });
  const reaches = (l: Limits, limit: number | null): limit is number => limit != null && l.c.conc >= limit - EPS;

  const generic = list.find((l) => l.isSevere && !l.severeOwn && reaches(l, g.aloneSevere));
  if (generic) return { categoryCode: '1', ruleKey: keys.aloneSevere, aggregate: alone(generic, g.aloneSevere) };
  for (const k of (skin ? ['1A', '1B', '1C', '1'] : ['1'])) {
    for (const l of list) {
      if (!l.severeOwn) continue;
      const limit = k === '1' ? l.severe : l.sub[k as '1A' | '1B' | '1C'];
      if (!reaches(l, limit)) continue;
      const quoted = quotedOwnRow([l], true, () => limit);
      return { categoryCode: k, ruleKey: quoted?.ruleKey ?? keys.aloneSevere, raw: quoted?.row.raw ?? null, aggregate: alone(l, limit) };
    }
  }
  for (const l of list) {
    const limit = l.mildOwn ? l.mild : l.isSevere ? l.mild : g.aloneMild;
    if (!reaches(l, limit)) continue;
    const quoted = l.mildOwn ? quotedOwnRow([l], false, () => limit) : null;
    return { categoryCode: skin ? '2' : '2A', ruleKey: quoted?.ruleKey ?? keys.aloneMild, raw: quoted?.row.raw ?? null, aggregate: alone(l, limit) };
  }
  return null;
}

const rank = (o: Outcome | null): number => (o == null ? 0 : CORROSIVE.includes(o.categoryCode) ? 2 : 1);

/** "pH ≤ 2 or pH ≥ 11,5" of the rule row, as two numbers. */
function phBounds(formula: string | null | undefined): { low: number; high: number } | null {
  const m = /≤\s*([\d.,]+).*≥\s*([\d.,]+)/.exec(formula ?? '');
  if (!m) return null;
  const low = Number(m[1]!.replace(',', '.'));
  const high = Number(m[2]!.replace(',', '.'));
  return Number.isFinite(low) && Number.isFinite(high) ? { low, high } : null;
}

function readGeneric(rules: RuleLookup, keys: RuleSet, warnings: Warning[]): Generic | null {
  const read = (ruleKey: string): number | null => {
    const v = rules.get(ruleKey)?.limitLow ?? null;
    if (v == null || v <= 0) {
      warnings.push({
        code: 'RULE_MISSING', level: 'critical', ruleKey,
        message: 'A generic concentration limit this class rests on is not in the rule table: report this result.',
      });
      return null;
    }
    return v;
  };
  const [severe, severeToMild, mild, relevant, aloneSevere, aloneMild] = [
    keys.severe, keys.severeToMild, keys.mild, keys.relevant, keys.aloneSevere, keys.aloneMild].map(read);
  if (severe == null || severeToMild == null || mild == null || relevant == null || aloneSevere == null || aloneMild == null) return null;
  return { severe, severeToMild, mild, relevant, aloneSevere, aloneMild };
}

const label = (o: Outcome | null, skin: boolean): string => (o == null ? 'no classification'
  : CORROSIVE.includes(o.categoryCode) ? (skin ? `Skin Corr. ${o.categoryCode}` : 'Eye Dam. 1') : (skin ? 'Skin Irrit. 2' : 'Eye Irrit. 2'));

function classDecision(classCode: string, input: NormalizedInput, ctx: ModuleContext): Decision {
  const { rules, registry } = ctx;
  const skin = classCode === SKIN;
  const keys: RuleSet = skin ? A2_RULES.skin : A2_RULES.eye;
  const warnings: Warning[] = [];
  const candidates: Candidate[] = [];
  const live = input.components.filter((c) => c.conc > 0);

  const g = readGeneric(rules, keys, warnings);
  if (!g) {
    return decide({
      module: 'A2', classCode, categoryCode: null, status: 'insufficient_data', warnings,
      reason: 'The rule table behind this class is incomplete, so nothing was calculated.',
    }, rules, registry);
  }

  const carriers = live.map((c) => (skin ? skinLimits(c, g, warnings) : eyeLimits(c, g, warnings))).filter((l): l is Limits => l != null);
  const relevant = carriers.filter((l) => l.c.conc >= l.relevance - EPS);
  const dropped = carriers.filter((l) => l.c.conc < l.relevance - EPS);

  /* ── composition ── */
  const added = byAddition(relevant, g, keys, skin);
  const single = byIngredient(relevant, g, keys, skin);
  const noAddition = input.properties.additivityDoesNotApply === true;
  const byComposition = noAddition ? single : added;

  const severeSum = severeTotal(relevant, (l) => l.severe, g, keys);
  const mildSum = mildTotal(relevant, g, keys);
  if (severeSum.members.length) {
    candidates.push({ categoryCode: skin ? null : '1', ruleKey: keys.severe, passed: !noAddition && severeSum.reached, note: `Category 1: ${severeSum.aggregate.expr}` });
  }
  if (mildSum.members.length) {
    candidates.push({ categoryCode: skin ? '2' : '2A', ruleKey: mildSum.ruleKey, passed: !noAddition && !severeSum.reached && mildSum.reached, note: `Category 2: ${mildSum.aggregate.expr}` });
  }
  if (single) {
    candidates.push({
      categoryCode: single.categoryCode, ruleKey: single.ruleKey, passed: noAddition,
      note: `without additivity (${skin ? 'Table 3.2.4' : 'Table 3.3.4'}): ${single.aggregate?.expr ?? ''}`,
    });
  }
  for (const l of carriers) {
    for (const o of l.own) {
      candidates.push({ categoryCode: o.categoryCode, ruleKey: o.ruleKey, passed: byComposition?.ruleKey === o.ruleKey, note: `specific concentration limit of ${l.c.name}: ${o.row.raw}` });
    }
  }

  /* ── pH ── */
  const phRow = rules.get(keys.ph);
  const bounds = phBounds(phRow?.formulaRaw);
  if (!bounds) {
    warnings.push({ code: 'RULE_INCOMPLETE', level: 'critical', ruleKey: keys.ph, message: 'The pH rule this class rests on could not be read from the rule table: report this result.' });
  }
  const ph = input.properties.ph ?? null;
  const extreme = bounds != null && ph != null && (ph <= bounds.low || ph >= bounds.high);
  // ECHA Guidance, 3.2.3.2.1.1 and 3.3.3.2.1.1: when the only corrosive or irritant ingredient has a specific limit, the mixture is
  // classified by that limit and the pH is not counted a second time. An unlisted ingredient without data may be the source of the pH,
  // so with one in the mixture the pH rule stays.
  const silent = live.filter((c) => c.input.source === 'supplier' && !c.classifications.length && !c.input.knownNonhazard
    && c.conc >= g.relevant && !isWaterQuery(normalizeSearchQuery(c.name.replace(/\(.*?\)/g, ''))));
  // The specific limits replace the pH only where they actually say something: an ingredient below every limit of its own classifies
  // nothing, and the measured pH of the mixture would then be dropped for a rule that did not fire.
  const only = carriers.length === 1 && !silent.length ? carriers[0]! : null;
  const lone = only && only.own.length > 0 && only.c.conc >= Math.min(...only.own.map((o) => o.low)) - EPS ? only : null;
  let byPh: Outcome | null = null;
  let blocked: string | null = null;
  if (extreme && bounds && ph != null) {
    const reads = `pH ${num(ph)} ${ph <= bounds.low ? `<= ${num(bounds.low)}` : `>= ${num(bounds.high)}`}`;
    if (lone) {
      candidates.push({ categoryCode: '1', ruleKey: keys.ph, passed: false, note: `${reads}, but ${lone.c.name} is the only ingredient behind it and has specific limits of its own, so those decide` });
      warnings.push({
        code: 'PH_SCL_USED', level: 'info', componentId: lone.c.id, ruleKey: keys.ph,
        message: `The pH alone would give Category 1. ${lone.c.name} is the only corrosive or irritant ingredient and Annex VI sets specific limits for it, so the mixture is classified by those limits and the pH is not counted a second time (ECHA Guidance on the Application of the CLP Criteria).`,
      });
    } else if (input.properties.acidAlkaliReserve) {
      candidates.push({ categoryCode: '1', ruleKey: keys.ph, passed: false, note: `${reads}, reserve data available` });
      if (rank(byComposition) < 2) {
        blocked = `The pH of this mixture (${num(ph)}) would give Category 1 on its own. You stated that acid or alkali reserve data are available. They can lift this only when other data confirm it, preferably a validated in vitro test, and this tool cannot judge that. From the composition alone the result would be: ${label(byComposition, skin)}.`;
      }
    } else {
      byPh = { categoryCode: '1', ruleKey: keys.ph, aggregate: { expr: reads, value: ph, threshold: ph <= bounds.low ? bounds.low : bounds.high, operator: ph <= bounds.low ? '<=' : '>=', unit: 'pH' } };
      candidates.push({ categoryCode: '1', ruleKey: keys.ph, passed: rank(byComposition) < 2, note: reads });
    }
  }

  /* ── what the reader has to know ── */
  const winner = rank(byPh) > rank(byComposition) ? byPh : byComposition;
  if (rank(winner) < 2) {
    if (ph == null && carriers.some((l) => l.isSevere)) {
      warnings.push({
        code: 'PH_NOT_ENTERED', level: 'caution', ruleKey: keys.ph,
        message: `This mixture contains a corrosive ingredient and its pH was not entered. For strong acids and bases CLP makes the pH a criterion (${skin ? '3.2.3.3.4.2' : '3.3.3.3.4.2'}): at ${bounds ? `${num(bounds.low)} or below, or ${num(bounds.high)} or above` : 'an extreme value'} the mixture is Category 1 whatever the sum says.`,
      });
    }
    const hidden = dropped.filter((l) => l.isSevere);
    if (hidden.length) {
      const withThem = byAddition([...relevant, ...hidden], g, keys, skin);
      warnings.push({
        code: 'BELOW_RELEVANCE', level: 'caution', ruleKey: keys.relevant,
        message: `${hidden.map((l) => `${l.c.name} (${pct(l.c.conc)} %)`).join(', ')} ${hidden.length > 1 ? 'are' : 'is'} corrosive and below the relevance limit of ${pct(g.relevant)} %, so ${hidden.length > 1 ? 'they were' : 'it was'} left out of the sum. CLP names corrosive ingredients as the case where less can still matter (${skin ? '3.2.3.3.1' : '3.3.3.3.1'}). Counted in, the result would be: ${label(withThem, skin)}.`,
      });
    }
  }
  if (!noAddition && rank(single) > rank(winner)) {
    warnings.push({
      code: 'ADDITIVITY_ASSUMED', level: 'caution', ruleKey: single!.ruleKey,
      message: `This line adds the ingredients up. For acids and bases, inorganic salts, aldehydes, phenols and surfactants that may not work (${skin ? '3.2.3.3.4.1' : '3.3.3.3.4.1'}), and then ${skin ? 'Table 3.2.4' : 'Table 3.3.4'} applies: ${single!.aggregate?.expr ?? ''}, ${label(single, skin)}. If this mixture is one of those, say so in the mixture properties.`,
    });
  }
  if (relevant.some((l) => l.own.length) && relevant.length > 1 && !noAddition) {
    warnings.push({
      code: 'SCL_IN_SUM', level: 'info',
      message: 'An ingredient with a specific limit of its own is added up as its concentration divided by that limit, the others by the generic one. CLP does not spell this step out; it follows the ECHA Guidance on the Application of the CLP Criteria.',
    });
  }

  const contributions: Contribution[] = carriers.map((l) => {
    const counted = relevant.includes(l);
    const limit = l.isSevere ? l.severe : l.mild;
    const own = l.own.map((o) => o.row.raw);
    const said = l.c.classifications.filter((p) => p.classCode === classCode || (!skin && p.classCode === SKIN && CORROSIVE.includes(p.categoryCode ?? '')))
      .map((p) => p.raw || `${p.classCode} ${p.categoryCode ?? ''}`.trim());
    const basis = own.length ? `specific concentration limits: ${own.join(' | ')}`
      : l.c.input.source === 'supplier' ? 'supplier data (entered by you), generic concentration limit' : 'Annex VI, generic concentration limit';
    return {
      componentId: l.c.id, name: l.c.name, conc: l.c.conc, value: l.c.conc, limit,
      limitSource: (l.isSevere ? l.severeOwn : l.mildOwn) ? 'SCL' : 'GCL',
      provenance: `${said.join(', ')} — ${basis}${counted ? '' : `; below the relevance limit of ${pct(l.relevance)} %`}`,
      counted,
    };
  });

  const common = { module: 'A2', classCode, contributions, candidates, warnings };
  if (blocked) {
    return decide({ ...common, categoryCode: null, status: 'insufficient_data', ruleKey: keys.ph, reason: blocked }, rules, registry);
  }
  if (winner) {
    return decide({
      ...common, categoryCode: winner.categoryCode, status: 'classified', ruleKey: winner.ruleKey, raw: winner.raw ?? null, aggregate: winner.aggregate,
    }, rules, registry);
  }
  return decide({
    ...common, categoryCode: null, status: 'not_classified', ruleKey: noAddition ? keys.aloneMild : mildSum.members.length ? mildSum.ruleKey : keys.weighted,
    reason: !carriers.length
      ? 'No ingredient in this mixture carries a harmonised classification in this class.'
      : !relevant.length
        ? `Every ingredient that carries this class is below its relevance limit: ${carriers.map((l) => `${l.c.name} ${pct(l.c.conc)} %`).join(', ')}.`
        : noAddition
          ? `No ingredient reaches the limit of ${skin ? 'Table 3.2.4' : 'Table 3.3.4'} on its own.`
          : `The ingredients that carry this class do not reach the limit: ${mildSum.aggregate.expr}.`,
    aggregate: relevant.length && !noAddition ? mildSum.aggregate : null,
  }, rules, registry);
}

export const skinEyeModule: ClassifierModule = {
  key: 'A2',
  title: 'Skin and eye',
  classes: [SKIN, EYE],
  implemented: true,
  run(input: NormalizedInput, _data: ClassifierData, ctx: ModuleContext): ModuleOutput {
    return { decisions: [classDecision(SKIN, input, ctx), classDecision(EYE, input, ctx)] };
  },
};
