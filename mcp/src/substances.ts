// mcp/src/substances.ts
// Finding a substance of CLP Annex VI by CAS number, EC number, index number or name.
//
// One CAS number can belong to several entries of Annex VI (cadmium: the stabilised and the pyrophoric form). The server never
// picks one of them: it returns the candidates, and the call is repeated with an index number.

import { rpc } from '../../functions/api/classify/_shared.ts';
import { normalizeSearchQuery } from '../../src/lib/searchQuery.ts';
import type { Env } from './shared.ts';

export interface Candidate {
  indexNumber: string;
  name: string;
  casPrimary: string | null;
  ecPrimary: string | null;
  hCodes: string[] | null;
  formsSharingCas: number;
  pairs: number;
  /** The query equals the display name or a name that Annex VI prints for the entry (SQL 159). A synonym does not count. */
  exactName?: boolean;
}

export async function lookup(env: Env, query: string, limit = 10): Promise<Candidate[]> {
  const q = normalizeSearchQuery(query).slice(0, 120);
  if (q.length < 2) return [];
  return rpc<Candidate[]>(env, 'classifier_lookup', { p_q: q, p_limit: limit });
}

export type Resolution =
  | { kind: 'found'; candidate: Candidate }
  | { kind: 'ambiguous'; candidates: Candidate[] }
  | { kind: 'missing' };

/** A CAS, EC or index number either is in the table or is not. A name may be there in another spelling. */
export const isIdentifier = (query: string) => /^[\dX-]+$/i.test(normalizeSearchQuery(query));

const same = (a: string | null | undefined, b: string) => (a ?? '').trim().toLowerCase() === b.trim().toLowerCase();

/** An exact hit on an identifier or on the full name counts as found. Everything else is a question back to the caller. */
export async function resolve(env: Env, query: string): Promise<Resolution> {
  const q = normalizeSearchQuery(query);
  const candidates = await lookup(env, q);
  if (!candidates.length) return { kind: 'missing' };
  const exact = candidates.filter((c) =>
    same(c.indexNumber, q) || same(c.casPrimary, q) || same(c.ecPrimary, q) || same(c.name, q) || c.exactName === true);
  const [first] = exact;
  if (first && exact.length === 1 && (same(first.indexNumber, q) || first.formsSharingCas <= 1)) {
    return { kind: 'found', candidate: first };
  }
  return { kind: 'ambiguous', candidates: (exact.length > 1 ? exact : candidates).slice(0, 5) };
}
