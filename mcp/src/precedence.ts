// mcp/src/precedence.ts
// The snapshot the P-statement engine runs on: the Annex IV matrix, the ECHA scale of §7.3 and the hazard index — the rows the
// site builds into /data/p-precedence.json. The Worker reads the very file the browser reads, over the public address, and keeps
// the decoded value in memory for ten minutes. Only the finished value is kept: a promise must not be shared between requests.
//
// Why the file of the site and not four queries to Supabase: the engine needs ALL the rows before it can answer at all — an
// incomplete set does not make the answer slow, it makes it wrong — and Cloudflare caches a static asset at the edge while it
// caches nothing of Supabase. The checks on the snapshot live in the site's own decoder (src/lib/pPrecedenceSnapshot.ts), so
// there is one place that decides whether a snapshot is usable, not two.

import {
  P_PRECEDENCE_URL, decodePrecedenceSnapshot, type PrecedenceBundle, type Snapshot,
} from '../../src/lib/pPrecedenceSnapshot.ts';
import { SITE, SNAPSHOT_HEADERS, snapshotFailure, type Env } from './shared.ts';

const TTL_MS = 600_000;

let memo: { bundle: PrecedenceBundle; until: number } | null = null;

export async function precedence(env: Env): Promise<PrecedenceBundle> {
  if (memo && memo.until > Date.now()) return memo.bundle;
  const SNAPSHOT_URL = new URL(P_PRECEDENCE_URL, env.SNAPSHOT_ORIGIN || SITE).toString();
  const res = await fetch(SNAPSHOT_URL, { headers: SNAPSHOT_HEADERS });
  if (!res.ok) throw snapshotFailure(SNAPSHOT_URL, `HTTP ${res.status}`);
  const bundle = decodePrecedenceSnapshot((await res.json()) as Snapshot, SNAPSHOT_URL);
  memo = { bundle, until: Date.now() + TTL_MS };
  return bundle;
}
