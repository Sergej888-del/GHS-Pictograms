// mcp/src/tools/buildLabelLink.ts
// Tool build_label_link: a link that opens the label maker of the site already filled in.
//
// The only tool here that touches nothing — no database, no snapshot, no outgoing request. It is pure string work, so it carries
// no daily cap either: a cap exists to protect the database, and there is nothing to protect.
//
// ⚠ The address is built by the site's own builder (src/lib/labelMakerLink.ts) and then read back by the site's own parser. What
// the parser does not return did not survive the trip, and the answer names it. A hand-written parameter here would be the
// defect of session 38 all over again: a link that is syntactically perfect and opens an empty tool.

import { z } from 'zod';
// ⚠ From euLanguages, not labelLanguages: the latter imports the Supabase client, which cannot exist in a Worker.
import {
  EU_LANGUAGES, PRIMARY_LANGUAGE_EXCLUDED, PRIMARY_LANGUAGE_EXCLUDED_REASON,
} from '../../../src/lib/euLanguages.ts';
import {
  LABEL_MAKER_BASE, isPStatementParam, labelMakerHref, parseLabelMakerParams,
} from '../../../src/lib/labelMakerLink.ts';
import { answer, siteLink, type ToolAnswer } from '../shared.ts';

const inputSchema = z.object({
  cas: z.string().max(20).optional()
    .describe('CAS number of a single substance. The maker then pulls its harmonised Annex VI classification itself. Takes precedence over the codes below.'),
  h_codes: z.array(z.string().max(10)).max(24).optional()
    .describe('Hazard statement codes for a mixture, for example ["H226","H319"]. ⚠ The case of the suffix carries meaning: H360Fd and H360FD are different hazards.'),
  // ⚠ 24 знаков: сюда ОБЯЗАНА пролезать и комбинированная фраза «P305+P351+P338» — её надо назвать потерей, а не отбить проверкой.
  p_codes: z.array(z.string().max(24)).max(24).optional()
    .describe('Precautionary statement codes, single ones only: a combined statement such as P305+P351+P338 is one label element and cannot travel in the address.'),
  pictograms: z.array(z.string().max(6)).max(9).optional().describe('Pictogram codes GHS01 to GHS09'),
  signal_word: z.enum(['danger', 'warning', 'none']).optional(),
  jurisdiction: z.enum(['clp', 'osha', 'gbclp', 'whmis']).optional()
    .describe('clp = EU, gbclp = Great Britain, osha = United States HazCom, whmis = Canada. There is no UN GHS mode: the maker has the four national ones.'),
  purpose: z.enum(['supplier', 'workplace', 'small']).optional()
    .describe('supplier = the label that goes on the market, workplace = in-house container, small = small package'),
  language: z.string().length(2).optional().describe('Primary label language as a two-letter EU code, for example DE or FR. Default EN.'),
});
export type LinkInput = z.infer<typeof inputSchema>;

export const buildLabelLinkConfig = {
  title: 'Open the label maker with this classification',
  description:
    'Builds a link that opens the label maker of ghspictograms.com with a classification already filled in. Use it when the user wants to make or print a GHS or CLP label. The input is a CAS number, or the H codes, P codes, pictograms and signal word of a mixture, plus the jurisdiction, the purpose of the label and the language. Returns the address and names every value that the address cannot carry. The tool only builds a link: it does not create or print a label, and nothing is stored.',
  inputSchema,
  annotations: { title: 'Open the label maker with this classification', readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
};

export function buildLabelLink(input: LinkInput): ToolAnswer {
  const lang = input.language?.trim().toUpperCase();
  const known = EU_LANGUAGES.map((l) => l.code);
  const dropped: string[] = [];

  if (lang && lang === PRIMARY_LANGUAGE_EXCLUDED) {
    // Not a gap of the link builder but a fact of the regulation; the user has to hear why, or they will go looking for a tool
    // that "can do Irish".
    return answer(PRIMARY_LANGUAGE_EXCLUDED_REASON, { status: 'needs_input', reason: PRIMARY_LANGUAGE_EXCLUDED_REASON });
  }
  if (lang && !known.includes(lang)) dropped.push(`language ${input.language}: not one of the 24 official EU languages`);

  // Combined statements are named before the trip, by the site's own formula: silently losing one would cost a label element.
  for (const code of input.p_codes ?? []) {
    if (!isPStatementParam(code.trim())) {
      dropped.push(`${code}: ${code.includes('+') ? 'a combined statement is one label element and the maker marks its parts separately — set them on the page' : 'not a P code'}`);
    }
  }

  const href = labelMakerHref({
    cas: input.cas?.trim() || null,
    jurisdiction: input.jurisdiction ?? null,
    purpose: input.purpose ?? null,
    lang: lang && known.includes(lang) ? lang : null,
    h: input.h_codes?.map((c) => c.trim()),
    p: input.p_codes?.map((c) => c.trim()),
    pictograms: input.pictograms?.map((c) => c.trim().toUpperCase()),
    signal: input.signal_word ?? null,
  }, LABEL_MAKER_BASE);

  // What came back out is what the maker will actually read. Everything else was dropped on the way in.
  const carried = parseLabelMakerParams(href.split('?')[1] ?? '');
  const missing = (sent: string[] | undefined, got: string[] | undefined, what: string) => {
    const left = (sent ?? []).map((s) => s.trim()).filter((s) => s && !(got ?? []).includes(s));
    if (left.length) dropped.push(`${what}: ${left.join(', ')}`);
  };
  missing(input.h_codes, carried.h, 'H codes the address cannot carry');
  missing(input.pictograms?.map((p) => p.trim().toUpperCase()), carried.pictograms, 'pictogram codes the address cannot carry');
  missing(input.p_codes?.filter((c) => isPStatementParam(c.trim())), carried.p, 'P codes the address cannot carry');

  const link = siteLink(href, 'build_label_link');
  const manual = !carried.cas && (carried.h?.length || carried.p?.length || carried.pictograms?.length || carried.signal);
  const opens = carried.cas
    ? `the substance ${carried.cas}, with its harmonised classification from Annex VI`
    : manual ? 'the classification above, entered by hand' : 'an empty label, for the user to fill in';

  const text = [
    `Label maker, opening on ${opens}: ${link}`,
    dropped.length ? `Not carried over into the link:\n${dropped.map((d) => `- ${d}`).join('\n')}` : '',
    'The page builds the label itself: pictograms, signal word, H and P statements, the 24 EU languages, label sizes, print as PDF. Nothing is stored and no sign-up is asked for.',
  ].filter(Boolean).join('\n');

  return answer(text, {
    link,
    opens,
    carried: {
      cas: carried.cas, hCodes: carried.h, pCodes: carried.p, pictograms: carried.pictograms,
      signalWord: carried.signal, jurisdiction: carried.jurisdiction, purpose: carried.purpose, language: carried.lang,
    },
    dropped,
  });
}
