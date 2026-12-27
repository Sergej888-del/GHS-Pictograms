// mcp/src/tools/classifyMixture.ts
// Tool classify_mixture: the engine of the site (src/lib/classifier) behind an MCP call.
//
// The composition is used for the calculation and thrown away: it is not stored and not written to the log. For the same reason the
// answer does not carry a share link of the site: such a link keeps the composition in the database.

import { z } from 'zod';
import { applyProfiles, loadProfiles, parseBody, MAX_COMPONENTS } from '../../../functions/api/classify/_shared.ts';
import { classifyMixture as runEngine } from '../../../src/lib/classifier/engine.ts';
import type { ClassifierData, ClassifierResult, Contribution, Warning } from '../../../src/lib/classifier/types.ts';
import { isWaterQuery, normalizeSearchQuery } from '../../../src/lib/searchQuery.ts';
import { reference } from '../reference.ts';
import { isIdentifier, resolve } from '../substances.ts';
import {
  CAP_REACHED, CLASSIFIER_PATH, DISCLAIMER, UNAVAILABLE, answer, clpCategory, problem, siteLink, underDailyCap, type Env, type ToolAnswer,
} from '../shared.ts';

/** One lookup per ingredient, and the free plan of Workers allows 50 outgoing calls per request. */
const MAX_INGREDIENTS = Math.min(25, MAX_COMPONENTS);

const ingredient = z.object({
  substance: z.string().min(2).max(120).describe('CAS number, index number or name of the ingredient. An index number is the only unambiguous key.'),
  percent: z.number().min(0).max(100).describe('Concentration in % w/w (gases: % v/v). For a range, the lower bound.'),
  percent_max: z.number().min(0).max(100).optional().describe('Upper bound when the recipe gives a range. The calculation uses it.'),
  no_acute_toxicity: z.boolean().optional().describe('true only when the user states that test data show no acute toxicity. Its other hazards still count.'),
  not_classified: z.boolean().optional().describe('Only for an ingredient without an Annex VI entry: true when the user states that its supplier does not classify it as hazardous'),
});

const inputSchema = z.object({
  ingredients: z.array(ingredient).min(1).max(MAX_INGREDIENTS),
  physical_state: z.enum(['liquid', 'solid', 'gas']).default('liquid'),
  ph: z.number().min(-2).max(16).optional().describe('pH of the mixture, when measured'),
  viscosity_mm2_s_40c: z.number().positive().optional().describe('Kinematic viscosity at 40 °C in mm²/s, needed for aspiration hazard'),
  rest_is_non_hazardous: z.boolean().optional().describe('true only when the user states that the undeclared rest up to 100 % is not hazardous'),
  not_additive: z.boolean().optional().describe('true only when the user states that the effects of the ingredients on skin and eyes do not add up (CLP Annex I, 3.2.3.3.4 and 3.3.3.3.4). CLP names acids and bases, inorganic salts, aldehydes, phenols and surfactants.'),
});
export type ClassifyInput = z.infer<typeof inputSchema>;

export const classifyMixtureConfig = {
  title: 'Classify a mixture under EU CLP',
  description:
    'Calculates the hazard classification of a chemical mixture under EU CLP (Regulation (EC) No 1272/2008, Annex I) from its composition in percent. Use it when the user gives the ingredients of a mixture with their concentrations and asks for its hazard classes, H codes, pictograms or signal word. It takes the harmonised Annex VI classification of each ingredient, applies specific and generic concentration limits, acute toxicity estimates and additivity, and returns every hazard class with the rule it rests on. The field stillOpen lists the hazard classes that the given data does not decide. Physical hazards such as flammability need testing and are not calculated. The composition is not stored.',
  inputSchema,
  annotations: { title: 'Classify a mixture under EU CLP', readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
};

export async function classifyMixture(env: Env, input: ClassifyInput): Promise<ToolAnswer> {
  try {
    if (!(await underDailyCap(env, 'classify_mixture'))) return problem(CAP_REACHED);

    const resolved = await Promise.all(input.ingredients.map(async (item) => {
      if (isWaterQuery(normalizeSearchQuery(item.substance))) return { item, kind: 'water' as const };
      const found = await resolve(env, item.substance);
      // The statement of the user fills a gap in Annex VI. It never overrules a harmonised entry.
      if (found.kind === 'missing' && item.not_classified) return { item, kind: 'stated' as const };
      return { item, ...found };
    }));

    // No silent gaps: a mixture with an unknown ingredient would look milder than it is.
    const questions = resolved.flatMap((r) => {
      if (r.kind === 'missing') {
        return [`"${r.item.substance}": ${isIdentifier(r.item.substance) ? 'no harmonised entry in Annex VI' : 'nothing found in Annex VI under this name, a CAS number gives a definite answer'}. If the supplier states that it is not classified, repeat the call with not_classified: true; if it is classified, use the classifier on the site, where a supplier classification can be entered.`];
      }
      if (r.kind === 'ambiguous') {
        const list = r.candidates.map((c) => `${c.indexNumber} ${c.name} (CAS ${c.casPrimary ?? 'none'})`).join('; ');
        return [`"${r.item.substance}": several entries match. Ask the user which one it is and repeat the call with its index number: ${list}`];
      }
      return [];
    });
    if (questions.length) {
      const link = siteLink(CLASSIFIER_PATH, 'classify_mixture');
      return answer(`Nothing was calculated yet. Open questions:\n- ${questions.join('\n- ')}\nClassifier on the site: ${link}`,
        { status: 'needs_input', questions, link });
    }

    const { error, parsed } = parseBody({
      components: resolved.map((r) => {
        const conc = { conc: r.item.percent, concMax: r.item.percent_max };
        return r.kind === 'found'
          ? { ...conc, source: 'annex6', indexNumber: r.candidate.indexNumber, name: r.candidate.name, knownNonhazard: r.item.no_acute_toxicity === true }
          : { ...conc, source: 'supplier', name: r.kind === 'water' ? 'water' : r.item.substance, knownNonhazard: true };
      }),
      properties: { physicalState: input.physical_state, ph: input.ph, viscosityMm2s40c: input.viscosity_mm2_s_40c, additivityDoesNotApply: input.not_additive === true },
      remainderStatedNonhazard: input.rest_is_non_hazardous === true,
    });
    if (error || !parsed) return problem(error ?? 'The composition could not be read.');

    const [rules, profiles] = await Promise.all([
      reference(env),
      parsed.annex6Indexes.length ? loadProfiles(env, parsed.annex6Indexes) : {},
    ]);
    applyProfiles(parsed.input, profiles);

    return present(runEngine(parsed.input, rules, { computedAt: new Date().toISOString() }), rules);
  } catch (err) {
    console.error('classify_mixture failed', err instanceof Error ? err.message : 'unknown error');
    return problem(UNAVAILABLE);
  }
}

/** The engine speaks to the form on the site. In a chat the same thing is a parameter of the call. */
const inChat = (message: string): string => message
  .replace('Enter it on the mixture properties tab and run the calculation again', 'It is the parameter viscosity_mm2_s_40c')
  .replace('say so in the mixture properties', 'repeat the calculation with not_additive: true');

/**
 * Warnings of a class that was NOT assigned. Two kinds stay on the site: the general remark on a minimum classification, and an
 * ingredient below the relevance limit that would change nothing. Everything else can turn "does not apply" into a class.
 */
const matters = (w: Warning): boolean => w.level !== 'info' && w.code !== 'STAR'
  && (w.code !== 'BELOW_RELEVANCE' || (w.message.includes('the result would be: ') && !w.message.includes('the result would be: no classification')));

function present(result: ClassifierResult, rules: ClassifierData): ToolAnswer {
  const names = new Map(rules.registry.map((e) => [e.classCode, e.className ?? e.classCode]));
  const nameOf = (code: string) => names.get(code) ?? code;
  const share = (list: Contribution[]) => list.map((c) => `${c.name} ${c.conc} %`);

  const classification = result.decisions.filter((d) => d.status === 'classified').flatMap((d) => [
    { ...d, contributions: [] as Contribution[] },
    // Categories that stand beside the main one: H336 next to H370, H362 next to H360.
    ...(d.additional ?? []).map((a) => ({ ...a, classCode: d.classCode, provisional: false })),
  ].map((x) => ({
    hazardClass: nameOf(x.classCode),
    // classCode and category are the pair that select_p_statements takes.
    classCode: x.classCode,
    category: x.categoryCode ? clpCategory(x.classCode, x.categoryCode) : null,
    hCode: x.hCode,
    rule: x.sourceRef ?? (x.ruleKey?.startsWith('SCL:') ? 'Annex VI, specific concentration limit' : x.ruleKey),
    ruleText: x.raw,
    calculation: x.aggregate?.expr ?? null,
    provisional: x.provisional === true,
    cautions: x.warnings.filter((w) => w.level !== 'info').map((w) => inChat(w.message)),
    // ⚠ Info-level messages are kept, not dropped. They are where the engine says which rule it did NOT apply and why — the pH
    // of an extreme mixture, a specific limit counted inside a sum. A user who entered a pH of 13,5 and got Warning instead of
    // Danger has to be told why, and the assistant can only say it if the answer carries it.
    explanations: x.warnings.filter((w) => w.level === 'info').map((w) => w.message),
  })));

  // What the engine leaves open is split in two: a class that an ingredient of this mixture carries, and the rest.
  const open = result.decisions.filter((d) => d.status === 'not_computed' || d.status === 'insufficient_data');
  const stillOpen = open.filter((d) => d.contributions.length).map((d) => ({
    hazardClass: nameOf(d.classCode),
    carriedBy: share(d.contributions),
    reason: d.status === 'insufficient_data'
      ? (d.reason ? inChat(d.reason) : null)
      : 'Not calculated: it needs a test or data that a composition does not give.',
  }));
  const notCalculated = open.filter((d) => !d.contributions.length).map((d) => nameOf(d.classCode));

  // s143: these warnings used to be lost. A mixture whose ingredient has an unread limit came out as "no classes" without a word.
  const byMessage = new Map<string, string[]>();
  for (const d of result.decisions) {
    if (d.status !== 'not_classified') continue;
    for (const w of d.warnings.filter(matters)) {
      const message = inChat(w.message);
      byMessage.set(message, [...new Set([...(byMessage.get(message) ?? []), nameOf(d.classCode)])]);
    }
  }
  const notAssigned = [...byMessage].map(([caution, hazardClasses]) => ({ hazardClasses, caution }));

  const unique = (list: (string | null)[]) => [...new Set(list.filter((x): x is string => !!x))];
  const signals = unique(result.labelPairs.map((p) => p.signalWord));
  const label = {
    complete: stillOpen.length === 0,
    signalWord: signals.includes('Danger') ? 'Danger' : signals.includes('Warning') ? 'Warning' : null,
    hCodes: unique(result.labelPairs.map((p) => p.hCode)),
    pictograms: unique(result.labelPairs.map((p) => p.pictogramCode)),
    note: 'Before the precedence rules of CLP Articles 26 and 27.',
  };
  const supplemental = result.supplemental.map((s) => ({ kind: s.kind, code: s.code, text: s.text }));
  const warnings = result.warnings.filter((w) => w.level !== 'info').map((w) => w.message);
  const cautions = [...new Set(classification.flatMap((c) => c.cautions))];
  const explanations = [...new Set([
    ...result.warnings.filter((w) => w.level === 'info').map((w) => w.message),
    ...classification.flatMap((c) => c.explanations),
  ])];
  const link = siteLink(CLASSIFIER_PATH, 'classify_mixture');
  const data = {
    annex6: result.release?.atp ?? null,
    release: result.release?.releaseKey ?? null,
    engine: result.engineVersion,
  };

  const text = [
    stillOpen.length
      ? `INCOMPLETE. Ingredients of this mixture carry hazards that the given data does not decide. Open points for the user:\n${stillOpen.map((o) => `- ${o.hazardClass}: ${o.carriedBy.join(', ')}. ${o.reason}`).join('\n')}`
      : '',
    classification.length ? 'Calculated under EU CLP Annex I (in square brackets: the code of the hazard class and its category):' : 'None of the calculated hazard classes applies.',
    ...classification.map((c) => `- ${c.hazardClass}, category ${c.category ?? 'not stated'}${c.hCode ? `, ${c.hCode}` : ''} [${c.classCode} ${c.category ?? ''}]. ${c.calculation ?? ''} (${c.rule})${c.provisional ? ' PROVISIONAL' : ''}`),
    `Signal word from these classes: ${label.signalWord ?? 'none'}. Pictograms: ${label.pictograms.join(', ') || 'none'} (${label.note})`,
    cautions.length ? `Cautions:\n${cautions.map((c) => `- ${c}`).join('\n')}` : '',
    notAssigned.length ? `Not assigned, with a caution:\n${notAssigned.map((n) => `- ${n.hazardClasses.join(', ')}: ${n.caution}`).join('\n')}` : '',
    explanations.length ? `Why the result reads as it does (rules that were weighed and not applied):\n${explanations.map((e) => `- ${e}`).join('\n')}` : '',
    ...warnings,
    supplemental.length ? `Also:\n${[...new Set(supplemental.map((s) => `- ${s.code ? `${s.code}: ` : ''}${s.text}`))].join('\n')}` : '',
    `Not calculated and not carried by any harmonised entry in this mixture: ${notCalculated.join(', ') || 'none'}.`,
    `Declared ingredients add up to ${result.composition.sumConc} %.`,
    `Data: ${data.annex6 ?? 'unknown'}; release ${data.release ?? 'unknown'}; ${data.engine}.`,
    DISCLAIMER,
    `Classifier with the full audit trail, PDF and label: ${link}`,
  ].filter(Boolean).join('\n');

  return answer(text, {
    status: stillOpen.length ? 'incomplete' : 'calculated',
    stillOpen, classification, notAssigned, label, supplemental, notCalculated,
    declaredPercent: result.composition.sumConc, warnings, explanations, data, disclaimer: DISCLAIMER, link,
  });
}
