// mcp/src/reference.ts
// The rule tables of CLP Annex I (117 rows) and the register of hazard classes (121 rows). They change once per release, so a loaded
// copy stays in the memory of the Worker for ten minutes. Only the finished value is kept: a promise must not be shared between
// requests in Workers.

import { loadReference } from '../../functions/api/classify/_shared.ts';
import type { ClassifierData } from '../../src/lib/classifier/types.ts';
import type { Env } from './shared.ts';

const TTL_MS = 600_000;
let memo: { data: ClassifierData; until: number } | null = null;

export async function reference(env: Env): Promise<ClassifierData> {
  if (memo && memo.until > Date.now()) return memo.data;
  const data = await loadReference(env, null);
  if (!data.generic.length || !data.registry.length) throw new Error('the reference snapshot came back empty');
  memo = { data, until: Date.now() + TTL_MS };
  return data;
}
