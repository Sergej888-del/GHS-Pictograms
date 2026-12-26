// mcp/src/tools/findSubstance.ts
// Tool find_substance: the harmonised classification of a substance, as CLP Annex VI prints it.

import { z } from 'zod';
import { loadProfiles } from '../../../functions/api/classify/_shared.ts';
import { isIdentifier, lookup } from '../substances.ts';
import { CAP_REACHED, UNAVAILABLE, answer, problem, siteLink, underDailyCap, type Env, type ToolAnswer } from '../shared.ts';

export const findSubstanceConfig = {
  title: 'Find a substance in CLP Annex VI',
  description:
    'Looks up a chemical substance by CAS number, EC number, index number or name in EU CLP Annex VI Table 3. Use it when the user asks how a substance is classified in the EU, or which limits apply to it. Returns the harmonised classification: hazard classes and categories, H codes, specific concentration limits, M-factors and ATE values. Returns up to 5 entries. An empty result for a number means that Annex VI has no entry for it, not that the substance is safe; a name can also be listed there in another form.',
  inputSchema: z.object({
    query: z.string().min(2).max(120).describe('CAS number, EC number, index number or name, for example "67-64-1" or "acetone"'),
  }),
  annotations: { title: 'Find a substance in CLP Annex VI', readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
};

export async function findSubstance(env: Env, { query }: { query: string }): Promise<ToolAnswer> {
  try {
    if (!(await underDailyCap(env, 'find_substance'))) return problem(CAP_REACHED);
    const candidates = await lookup(env, query, 5);
    const link = siteLink('/substances/', 'find_substance');
    if (!candidates.length) {
      return answer(
        isIdentifier(query)
          ? `No harmonised entry in CLP Annex VI for ${query}. That does not mean the substance is not hazardous: the supplier has to classify it.\nSearch on the site: ${link}`
          : `Nothing found in CLP Annex VI under the name "${query}". The table may hold the substance under another name, so this is not proof that no entry exists: a CAS number gives a definite answer.\nSearch on the site: ${link}`,
        { status: isIdentifier(query) ? 'no_entry' : 'name_not_found', query, substances: [], link });
    }
    const profiles = await loadProfiles(env, candidates.map((c) => c.indexNumber));
    const substances = candidates.map((c) => {
      const p = profiles[c.indexNumber];
      return {
        name: c.name,
        indexNumber: c.indexNumber,
        cas: c.casPrimary,
        ec: c.ecPrimary,
        entriesWithThisCas: c.formsSharingCas,
        // The H code tells the routes apart: Annex VI prints "Acute Tox. 3" three times for methanol.
        classification: (p?.pairs ?? []).map((x) => [x.raw, x.hCodeFull ?? x.hCode].filter(Boolean).join(' ')),
        hCodes: c.hCodes ?? [],
        euhCodes: p?.substance?.euhCodes ?? [],
        specificLimits: (p?.scl ?? []).map((x) => x.raw),
        mFactors: (p?.mFactors ?? []).map((x) => x.raw),
        ate: (p?.ate ?? []).map((x) => x.raw),
        notes: p?.notes ?? [],
      };
    });
    const text = substances.map((s) => [
      `${s.name} (index ${s.indexNumber}, CAS ${s.cas ?? 'none'})`,
      `  Classification: ${s.classification.join('; ') || 'none printed'}`,
      s.specificLimits.length ? `  Specific limits: ${s.specificLimits.join('; ')}` : '',
      s.mFactors.length ? `  M-factors: ${s.mFactors.join('; ')}` : '',
      s.ate.length ? `  ATE: ${s.ate.join('; ')}` : '',
    ].filter(Boolean).join('\n')).join('\n');
    return answer(`${text}\nSource: Regulation (EC) No 1272/2008, Annex VI, Table 3.\nMore: ${link}`, { query, substances, link });
  } catch (err) {
    console.error('find_substance failed', err instanceof Error ? err.message : 'unknown error');
    return problem(UNAVAILABLE);
  }
}
