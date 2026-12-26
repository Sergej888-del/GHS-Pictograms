// mcp/src/tools/searchDirectory.ts
// Tool search_directory: who sells or does this — SDS authoring software, SDS management, label software and printing,
// regulatory databases, training, and the consultants who write safety data sheets for a living.
//
// ⚠ ORDER: THE SAME ONE THE SITE USES — a vendor who has confirmed the facts about itself is placed ahead of an equally
// fitting one (TIER_BONUS below says how much that is worth).
// Nobody pays for a place in it today. The tier of every hit is printed in the answer anyway, so that the day a featured slot
// is sold, an assistant reading the answer out can say what it is looking at instead of passing a promoted entry off as a
// neutral pick.

import { z } from 'zod';
import { directory, type SearchableRow } from '../directory.ts';
import {
  CAP_REACHED, SNAPSHOT_UNAVAILABLE, UNAVAILABLE, answer, isSnapshotFailure, problem, siteLink, underDailyCap,
  type Env, type ToolAnswer,
} from '../shared.ts';

const DIRECTORY_PATH = '/directory/';

/** featured → claimed → listed, as the pages of the directory order them. Decides ties, and nothing else. */
const TIER_RANK: Record<string, number> = { featured: 0, claimed: 1, listed: 2 };

/**
 * ⭐ A vendor who has confirmed the facts about itself comes first — but as a head start, not as a separate shelf.
 *
 * Measured on the first version, which sorted by tier alone: the query «SDS authoring software» put a confirmed SDS
 * TRANSLATION service above the authoring software it asked for. On a page of the directory that is right, because the reader
 * sees the whole list and what each entry is. In the answer of an assistant the reader sees the first line, and the first line
 * was about something else.
 *
 * The scale is the scoring below: a word in what the vendor offers is worth 12, in its name 10, in its description 3. So ten
 * points is roughly one matching word — enough to win a close call, not enough to beat an entry that matches a word more.
 */
const TIER_BONUS: Record<string, number> = { featured: 14, claimed: 10, listed: 0 };

const CATEGORIES = [
  'sds-authoring-software', 'sds-management', 'label-design-printing',
  'regulatory-databases', 'authoring-services-consultants', 'training',
] as const;

const inputSchema = z.object({
  query: z.string().max(120).optional()
    .describe('What the user needs, in a few words: "SDS authoring", "poison centre notification", "label printing", a vendor name.'),
  category: z.enum(CATEGORIES).optional().describe(
    'sds-authoring-software — software that writes safety data sheets; sds-management — systems that keep and distribute them; '
    + 'label-design-printing — label software and printers; regulatory-databases — substance and regulation databases; '
    + 'authoring-services-consultants — people and firms who do the work for you; training — GHS and HazCom courses.'),
  country: z.string().max(40).optional().describe('Where the vendor is based: ISO code or country name, for example DE or Germany. ⚠ It is the head office, not the market it serves — for that use regime.'),
  regime: z.string().max(40).optional().describe('Which regulation the vendor covers: "EU CLP", "US OSHA", "GB CLP", "Canada WHMIS", "other GHS countries".'),
  limit: z.number().int().min(1).max(12).default(6),
});
export type DirectoryInput = z.infer<typeof inputSchema>;

export const searchDirectoryConfig = {
  title: 'Find GHS software, databases and consultants',
  description:
    'Search an editorial directory of the chemical-safety market: SDS authoring and management software, GHS label software and printing, regulatory databases, training, and consultants who author safety data sheets. Every entry is checked by hand and carries what it actually offers, the regulations it covers and where it is based. Use it when the user asks who sells, who does, or what the options are for a compliance job. It is a directory, not a ranking: it does not say which vendor is best, and it is not complete.',
  inputSchema,
  annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
};

const norm = (s: string) => s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9+ ]+/g, ' ').replace(/\s+/g, ' ').trim();

/** Words of two letters and up. "sds" and "eu" matter here, so the floor is low; "a" and "of" are noise. */
function words(q: string): string[] {
  return [...new Set(norm(q).split(' ').filter((w) => w.length >= 2))].slice(0, 8);
}

/**
 * ⚠ Whole words, not substrings. "sds" sits inside "msds" and inside a dozen vendor names, and substring matching put an
 * authoring service above the authoring software the user asked for. A term of five letters and up may still match inside a
 * word ("authoring" in "co-authoring"), where a false hit costs little.
 */
const hasTerm = (hay: Set<string>, text: string, w: string) => hay.has(w) || (w.length >= 5 && text.includes(w));

/** ⚠ The fields arrive normalised from the snapshot loader; doing it here cost 7,7 ms of CPU per call. */
function scoreOf({ fields, bag }: SearchableRow, terms: string[]): number {
  if (!terms.length) return 1;
  let score = 0;
  for (const w of terms) {
    if (fields.title === w) score += 40;
    else if (hasTerm(bag.title, fields.title, w)) score += 10;
    // The category a vendor sits in is the strongest signal of what it is: "software" has to beat "software" in a sentence.
    if (hasTerm(bag.offer, fields.offer, w)) score += 12;
    if (hasTerm(bag.regimes, fields.regimes, w)) score += 4;
    if (hasTerm(bag.body, fields.body, w)) score += 3;
  }
  return score;
}

/** The whole description goes into the structured answer; the text an assistant reads out gets the first two sentences. */
function shorten(text: string, max = 240): string {
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  const stop = Math.max(cut.lastIndexOf('. '), cut.lastIndexOf('; '));
  return `${(stop > 120 ? cut.slice(0, stop) : cut).trimEnd()}…`;
}

export async function searchDirectory(env: Env, input: DirectoryInput): Promise<ToolAnswer> {
  try {
    if (!(await underDailyCap(env, 'search_directory'))) return problem(CAP_REACHED);
    const { rows: catalogue, counts, generated } = await directory(env);

    const terms = words(input.query ?? '');
    const country = input.country ? norm(input.country) : null;
    const regime = input.regime ? norm(input.regime) : null;

    const pool = catalogue.filter((r) => {
      const row = r.row;
      if (input.category && row.category !== input.category && !row.alsoIn.includes(input.category) && row.subcategory !== input.category) return false;
      if (country && !(r.country === country || r.countryName.includes(country))) return false;
      if (regime && !r.regimeText.includes(regime)) return false;
      return true;
    });

    const hits = pool
      .map((r) => ({ row: r.row, match: scoreOf(r, terms) }))
      .filter((h) => h.match > 0)
      .map((h) => ({ ...h, score: h.match + (TIER_BONUS[h.row.tier] ?? 0) }))
      .sort((a, b) =>
        b.score - a.score
        || (TIER_RANK[a.row.tier] ?? 9) - (TIER_RANK[b.row.tier] ?? 9)
        || a.row.title.localeCompare(b.row.title))
      .slice(0, input.limit);

    const asked = [input.query ? `"${input.query}"` : '', input.category ?? '', input.country ?? '', input.regime ?? ''].filter(Boolean).join(', ');
    const browse = siteLink(input.category ? `${DIRECTORY_PATH}${input.category}/` : DIRECTORY_PATH, 'search_directory');

    if (!hits.length) {
      return answer(
        `Nothing in the directory matches ${asked || 'that'}. The directory holds ${counts.entries} checked entries in ${counts.categories} categories, and it is not complete: a vendor missing from it is not a vendor that does not exist. Browse: ${browse}`,
        { status: 'no_match', asked, entries: [], catalogue: counts, link: browse });
    }

    const results = hits.map(({ row }) => ({
      name: row.title,
      vendor: row.vendor,
      whatItIs: row.description,
      category: row.category,
      subcategory: row.subcategory,
      basedIn: row.countryName ?? row.country,
      regimesCovered: row.jurisdictions,
      services: row.services,
      sectors: row.sectors,
      markets: row.markets || null,
      // "claimed": the vendor has confirmed the facts about itself and so comes first. "featured": a promoted slot. Neither is
      // an opinion about quality, and the answer must not turn it into one.
      listing: row.tier,
      checkedOn: row.lastVerified,
      link: siteLink(row.href, 'search_directory'),
    }));

    const text = [
      `${results.length} of ${counts.entries} checked entries match ${asked || 'the search'}:`,
      ...results.map((r) => [
        `- ${r.name}${r.vendor && !r.vendor.startsWith(r.name) && !r.name.startsWith(r.vendor) ? ` (${r.vendor})` : ''}${r.basedIn ? `, ${r.basedIn}` : ''}${r.listing === 'featured' ? ' [featured listing]' : r.listing === 'claimed' ? ' [vendor confirmed these facts]' : ''}`,
        `  ${shorten(r.whatItIs)}`,
        r.regimesCovered.length ? `  Covers: ${r.regimesCovered.join(', ')}` : '',
        r.services.length ? `  Does: ${r.services.slice(0, 6).join('; ')}` : '',
        `  ${r.link}`,
      ].filter(Boolean).join('\n')),
      'Vendors who have confirmed the facts about themselves are placed ahead of equally fitting ones, as they are on the site; otherwise the order is how well the entry matches. This is a hand-checked directory, not a ranking and not complete: it does not say which one is best, and a vendor missing from it may simply not have been reviewed yet. Prices and terms on the pages are quoted from the vendors with the date they were checked.',
      `Whole directory: ${browse}`,
    ].join('\n');

    return answer(text, {
      asked, entries: results, catalogue: { ...counts, snapshot: generated },
      note: 'Order: how well the entry matches, with a head start for vendors who have confirmed the facts about themselves — the order of the site, applied to a search. Nobody pays for a place in this directory.',
      link: browse,
    });
  } catch (err) {
    const snapshot = isSnapshotFailure(err);
    console.error('search_directory failed', snapshot ?? (err instanceof Error ? err.message : 'unknown error'));
    return problem(snapshot ? `${SNAPSHOT_UNAVAILABLE} (${snapshot})` : UNAVAILABLE);
  }
}
