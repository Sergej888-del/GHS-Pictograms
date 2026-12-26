// mcp/src/directory.ts
// The catalogue of tools, software and consultants behind the directory of the site: ~360 live entries that the build writes
// into /data/directory.json. Same bargain as the rule snapshot and the precedence snapshot — read once, keep for ten minutes.
//
// The file is built, not queried, on purpose: the site is static, so a vendor that is in Supabase but not yet in a build is not
// on the page either, and an answer taken from the database would describe a page that does not show it. See the head of
// src/pages/data/directory.json.ts.

import { SITE, SNAPSHOT_HEADERS, snapshotFailure, type Env } from './shared.ts';

export interface DirectoryRow {
  slug: string;
  href: string;
  category: string;
  subcategory: string | null;
  title: string;
  vendor: string | null;
  country: string | null;
  countryName: string | null;
  tier: 'listed' | 'claimed' | 'featured';
  /** The site can earn a commission from this vendor. Missing in snapshots built before 27.12.2026. */
  affiliate?: boolean;
  description: string;
  jurisdictions: string[];
  services: string[];
  sectors: string[];
  markets: string;
  alsoIn: string[];
  lastVerified: string;
}

interface Snapshot {
  generated: string;
  counts: { entries: number; categories: number };
  entries: DirectoryRow[];
}

/**
 * ⭐ The searchable form of a row, built ONCE when the snapshot is read.
 *
 * Measured: normalising the text of 358 entries inside the search cost 7,7 ms of CPU per call, out of the 10 ms a request
 * gets on the free plan — the work was the same on every call and the answer was always the same too. Built here, the search
 * itself is a loop over ready word sets.
 */
export interface SearchableRow {
  row: DirectoryRow;
  /** title + vendor, offer (services, sectors, subcategory, category), regimes, description — normalised. */
  fields: { title: string; offer: string; regimes: string; body: string };
  bag: { title: Set<string>; offer: Set<string>; regimes: Set<string>; body: Set<string> };
  country: string;
  countryName: string;
  regimeText: string;
}

export interface DirectoryIndex {
  rows: SearchableRow[];
  counts: { entries: number; categories: number };
  generated: string;
}

const norm = (s: string) => s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9+ ]+/g, ' ').replace(/\s+/g, ' ').trim();

function indexOf(snapshot: Snapshot): DirectoryIndex {
  return {
    counts: snapshot.counts,
    generated: snapshot.generated,
    rows: snapshot.entries.map((row) => {
      const fields = {
        title: norm(`${row.title} ${row.vendor ?? ''}`),
        offer: norm([...row.services, ...row.sectors, row.subcategory ?? '', row.category.replace(/-/g, ' ')].join(' ')),
        regimes: norm(row.jurisdictions.join(' ')),
        body: norm(row.description),
      };
      return {
        row, fields,
        bag: {
          title: new Set(fields.title.split(' ')), offer: new Set(fields.offer.split(' ')),
          regimes: new Set(fields.regimes.split(' ')), body: new Set(fields.body.split(' ')),
        },
        country: norm(row.country ?? ''),
        countryName: norm(row.countryName ?? ''),
        regimeText: fields.regimes,
      };
    }),
  };
}

const TTL_MS = 600_000;
/** Rough floor, the same one the build applies: it catches a catastrophe, not a change in the catalogue. */
const MIN_ENTRIES = 250;

let memo: { index: DirectoryIndex; until: number } | null = null;

export async function directory(env: Env): Promise<DirectoryIndex> {
  if (memo && memo.until > Date.now()) return memo.index;
  const SNAPSHOT_URL = new URL('/data/directory.json', env.SNAPSHOT_ORIGIN || SITE).toString();
  const res = await fetch(SNAPSHOT_URL, { headers: SNAPSHOT_HEADERS });
  if (!res.ok) throw snapshotFailure(SNAPSHOT_URL, `HTTP ${res.status}`);
  const snapshot = (await res.json()) as Snapshot;
  // A short catalogue is not an empty answer, it is a wrong one: the server would say "nobody does that" about a vendor the
  // site lists. Refuse instead.
  if (!snapshot?.entries?.length || snapshot.entries.length < MIN_ENTRIES) {
    throw snapshotFailure(SNAPSHOT_URL, `${snapshot?.entries?.length ?? 0} entries, expected at least ${MIN_ENTRIES}`);
  }
  const index = indexOf(snapshot);
  memo = { index, until: Date.now() + TTL_MS };
  return index;
}
