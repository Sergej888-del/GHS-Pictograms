// mcp/src/tools/selectPStatements.ts
// Tool select_p_statements: which precautionary statements go on the label, by the method of src/lib/pPrecedence.ts.
//
// The honest part of this tool is the part an assistant must not swallow. Neither the UN GHS nor CLP lays down a procedure for
// choosing precautionary statements — ECHA says so in its own guidance on labelling and packaging. So the answer is a
// reproducible method with a protocol behind every statement, not the only lawful set, and everything the method could not
// decide alone travels back to the user under openQuestions.

import { z } from 'zod';
import {
  selectPStatements as runEngine, type HazardPair, type PUnit, type PrecedenceData, type PrecedenceResult,
} from '../../../src/lib/pPrecedence.ts';
import { precedence } from '../precedence.ts';
import {
  CAP_REACHED, DISCLAIMER, SNAPSHOT_UNAVAILABLE, UNAVAILABLE, answer, clpCategory, isSnapshotFailure, problem, siteLink, underDailyCap,
  type Env, type ToolAnswer,
} from '../shared.ts';

const SELECTOR_PATH = '/p-statements/selector/';

/** Article 28(3) of CLP: six on the label, more only where the hazards call for it. The caller may raise it, knowingly. */
const STATUTORY_LIMIT = 6;

const pair = z.object({
  hazard_class: z.string().min(2).max(40).describe('Code of the hazard class, for example SKIN_CORR_IRRIT, EYE_DAMAGE_IRRIT or AQUATIC_CHRONIC. The classification of a mixture prints it in square brackets.'),
  category: z.string().max(20).describe('Category of the class: 1, 1A, 1B, 2, 3, 4, or a name such as Type B'),
});

const inputSchema = z.object({
  h_codes: z.array(z.string().max(10)).max(40).optional()
    .describe('Hazard statement codes of the finished product, for example ["H314","H318","H335"]. Either this or classification.'),
  classification: z.array(pair).max(40).optional()
    .describe('The hazard classes and categories themselves. More precise than h_codes, because one H code can belong to several classes.'),
  signal_word: z.enum(['Danger', 'Warning']).optional().describe('Signal word of the label. It resolves part of the ambiguity of an H code.'),
  audience: z.enum(['general_public', 'professional']).default('professional')
    .describe('Who the product goes to. ECHA grades the statements differently for the two, and the consumer section of Annex IV only applies to the general public.'),
  container_ml: z.number().positive().max(1_000_000).optional()
    .describe('Capacity of the package in millilitres. Only needed to check the derogations of Annex I 1.5.2 for small packages.'),
  supplied_codes: z.array(z.string().max(24)).max(40).optional()
    .describe('The P codes already on a supplier label or SDS. The answer compares them with the selection instead of replacing them.'),
  max_statements: z.number().int().min(1).max(20).optional()
    .describe('Ceiling for the number of statements. Default 6, the figure of CLP Article 28(3).'),
});
export type PInput = z.infer<typeof inputSchema>;

export const selectPStatementsConfig = {
  title: 'Choose the precautionary statements for a label',
  description:
    'Selects the precautionary (P) statements for an EU CLP label from the hazard classification of a product. Use it when the user asks which P statements belong on a label, or whether the set on a supplier label can be shortened. It applies Annex IV of Regulation (EC) No 1272/2008, the ECHA recommendation levels, the combined statements, the duplicate and urgency rules and the six-statement ceiling of Article 28(3), and returns every statement with the rule that kept or dropped it. The input is a list of hazard classes or of H codes. CLP lays down no procedure for this choice, so the result is a reproducible method and not the only lawful set. The fields openQuestions and notes list the points that the supplier has to decide.',
  inputSchema,
  annotations: { title: 'Choose the precautionary statements for a label', readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
};

export async function selectPStatements(env: Env, input: PInput): Promise<ToolAnswer> {
  const pairs: HazardPair[] = (input.classification ?? []).map((p) => {
    const classCode = p.hazard_class.trim().toUpperCase();
    return { classCode, categoryCode: clpCategory(classCode, p.category.trim()) };
  });
  const hCodes = (input.h_codes ?? []).map((h) => h.trim()).filter(Boolean);
  if (!pairs.length && !hCodes.length) {
    return problem('Nothing to work from. Pass the hazard classes under classification, or their H codes under h_codes. The classification of a mixture has both.');
  }

  try {
    if (!(await underDailyCap(env, 'select_p_statements'))) return problem(CAP_REACHED);
    const { data, counts } = await precedence(env);
    // A pair that Annex IV does not know would add nothing to the selection and nobody would notice. It stops the call instead.
    const unknown = pairs.filter((p) => !data.hazardIndex.some((r) => r.classCode === p.classCode && r.categoryCode === p.categoryCode));
    if (unknown.length) {
      const known = (code: string) => data.hazardIndex.filter((r) => r.classCode === code).map((r) => r.categoryCode).join(', ');
      return problem(`Nothing was selected. Annex IV has no statements under: ${unknown.map((p) => {
        const list = known(p.classCode);
        return `${p.classCode} ${p.categoryCode}${list ? ` (categories of this class: ${list})` : ' (unknown class code)'}`;
      }).join('; ')}. The H codes of the product work as well: pass them under h_codes.${
        // A guessed code (EYE_DAM_IRRIT) ends here with the right ones, not with a second guess.
        unknown.some((p) => !known(p.classCode)) ? ` Class codes: ${[...new Set(data.hazardIndex.map((r) => r.classCode))].filter((c) => c !== 'ANY').sort().join(', ')}.` : ''}`);
    }
    const result = runEngine({
      pairs: pairs.length ? pairs : undefined,
      hCodes: pairs.length ? undefined : hCodes,
      signalWord: input.signal_word ?? null,
      audience: input.audience,
      suppliedCodes: input.supplied_codes,
      containerMl: input.container_ml,
      statutoryLimit: input.max_statements ?? STATUTORY_LIMIT,
    }, data);
    return present(result, input, counts, data);
  } catch (err) {
    const snapshot = isSnapshotFailure(err);
    console.error('select_p_statements failed', snapshot ?? (err instanceof Error ? err.message : 'unknown error'));
    return problem(snapshot ? `${SNAPSHOT_UNAVAILABLE} (${snapshot})` : UNAVAILABLE);
  }
}

/** A statement as it leaves the server: the code as it is printed, its text, and what the method made of it. */
function unitOf(u: PUnit) {
  return {
    code: u.code,
    text: u.text,
    type: u.type,
    level: u.level,
    // The level holds only while the condition does. The caller cannot check the condition; the user can.
    levelDependsOn: u.levelConditional ? u.levelConditional.conditions : [],
    conditionsFromAnnexIv: u.conditions,
    conditionsFromEcha: u.echaConditions,
    coversHazards: u.hazards.map((h) => `${h.classCode} ${h.categoryCode}`.trim()),
    why: u.reasons.map((r) => `${r.text} (${r.citation})`),
  };
}

function present(result: PrecedenceResult, input: PInput, counts: Record<string, number>, data: PrecedenceData): ToolAnswer {
  const selected = result.selected.map(unitOf);
  // Parts of a combined statement are no statements of their own: P305 is printed inside P305+P351+P338. In the list they read as
  // if half of the label had been thrown out.
  const isPart = (u: PUnit) => u.verdict === 'absorbed' || (u.verdict === 'dropped' && u.reasons.some((r) => r.rule === 'no-echa-level'));
  const toSds = result.toSds.filter((u) => !isPart(u)).map((u) => ({ code: u.code, text: u.text, why: u.reasons.at(-1)?.text ?? null }));

  // Everything the method could not settle by itself. An assistant that drops this hands the user a label it has not earned.
  const openQuestions = [
    ...result.ambiguity.map((a) => `${a.hCode} belongs to more than one hazard class: ${a.candidates.map((c) => `${c.classCode} ${c.categoryCode}`).join(', ')}. Ask the user which one, or pass classification instead of h_codes.`),
    ...selected.filter((u) => u.conditionsFromAnnexIv.length).map((u) => `${u.code} carries a condition of Annex IV column 5 that only the user can check: ${u.conditionsFromAnnexIv.join('; ')}`),
    ...selected.filter((u) => u.levelDependsOn.length).map((u) => `${u.code} is ranked at its best level: ECHA ties that level to a condition — ${u.levelDependsOn.join('; ')}`),
    ...result.derogations.filter((d) => d.applies).map((d) => `${d.text} (${d.citation})`),
  ];

  const diff = result.diff;
  const lines = [
    `Classification read: ${result.pairs.map((p) => `${p.classCode}${p.categoryCode ? ` ${p.categoryCode}` : ''}`).join('; ') || 'none'}.`,
    `For the label, in the order the method ranks them (${result.selected.length} kept of ${result.units.filter((u) => !isPart(u)).length} candidates, limit ${result.limit} — ${result.limitReason}):`,
    ...selected.map((u) => `- ${u.code} ${u.text ?? ''} [${u.type}${u.level ? `, ${u.level.replace('_', ' ')}` : ''}]`),
    toSds.length ? `Not on the label, into the safety data sheet instead (ECHA §7.2): ${toSds.map((u) => u.code).join(', ')}.` : '',
    openQuestions.length ? `Questions for the user, not decided here:\n${openQuestions.map((q) => `- ${q}`).join('\n')}` : '',
    diff ? `Against the codes you passed: only in this selection — ${diff.onlyOurs.join(', ') || 'none'}; only on the supplier set — ${diff.onlyTheirs.join(', ') || 'none'}; in both — ${diff.both.join(', ') || 'none'}.` : '',
    result.notes.length ? `Notes:\n${result.notes.map((n) => `- ${n}`).join('\n')}` : '',
    'CLP lays down no procedure for choosing precautionary statements, and ECHA says so itself. This is a reproducible method with a rule behind every statement, not the only lawful set.',
    'The number six is the ceiling of Article 28(3), not a measurement: how many statements actually fit is measured on the site against the real label size and the longest language.',
    DISCLAIMER,
  ];

  // The link opens the selector already filled in, so that the user sees the protocol behind every line of the answer.
  // ⚠ When the caller passed classes instead of H codes, the codes come back out of the hazard index: the selector takes
  // H codes and nothing else, and a bare link would drop the user into an empty tool.
  const q = new URLSearchParams();
  const hFromPairs = result.pairs.flatMap((p) =>
    data.hazardIndex.find((r) => r.classCode === p.classCode && r.categoryCode === p.categoryCode)?.hCodes ?? []);
  const forLink = input.h_codes?.length ? input.h_codes : [...new Set(hFromPairs)];
  if (forLink.length) q.set('h', forLink.join(','));
  if (input.signal_word) q.set('signal', input.signal_word.toLowerCase());
  const link = siteLink(`${SELECTOR_PATH}${q.toString() ? `?${q}` : ''}`, 'select_p_statements');

  return answer(`${lines.filter(Boolean).join('\n')}\nProtocol per statement, with the citation behind each rule: ${link}`, {
    classification: result.pairs,
    selected,
    toSds,
    openQuestions,
    comparedWithSupplied: diff,
    limit: result.limit,
    limitReason: result.limitReason,
    derogations: result.derogations.filter((d) => d.applies).map((d) => ({ text: d.text, citation: d.citation })),
    notes: result.notes,
    audience: input.audience,
    data: { matrixRows: counts.matrix ?? null, echaRows: counts.echa ?? null },
    method: 'Annex IV of Regulation (EC) No 1272/2008 and the ECHA guidance on labelling and packaging, §7. CLP itself gives no selection procedure.',
    disclaimer: DISCLAIMER,
    link,
  });
}
