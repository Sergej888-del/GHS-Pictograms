// functions/api/classify/lookup.ts — GET /api/classify/lookup?q=…
// Поиск компонента по CAS / EC / index number / имени, ≤ 10 кандидатов
// с уже собранной карточкой (пары A0, SCL, M-факторы, ATE, ноты).
//
// ⭐⭐ ОДИН ЗАПРОС — ОДНА КАРТОЧКА. Найти и тут же показать, что подтянется:
// иначе интерфейс сначала рисует имя, а состав правды приезжает вторым
// запросом, и человек успевает нажать «добавить» вслепую.
//
// ⚠ Коллизия CAS (кадмий, №82): один CAS может принадлежать нескольким
// записям Annex VI. Возвращаем ВСЕ формы и число `formsSharingCas` —
// выбирает человек. `.single()` по CAS запрещён (урок session 74).
//
// ⛔ Тексты — по-английски.

import type { EventContext } from '@cloudflare/workers-types';
import { corsHeaders, fail, json, loadProfiles, rateLimit, rpc, tooMany, type Env } from './_shared.ts';
import { identifierTokens, normalizeSearchQuery } from '../../../src/lib/searchQuery.ts';

interface Candidate {
  indexNumber: string;
  name: string;
  casPrimary: string | null;
  ecPrimary: string | null;
  hCodes: string[] | null;
  formsSharingCas: number;
  pairs: number;
  exactName?: boolean;
  /** SQL 173: how an entry was found when not by its own number or English name — a later CAS number of a group entry, a name in another language. */
  matched?: { by: 'cas_member' } | { by: 'name'; lang: string; text: string } | null;
}

export async function onRequestGet(
  context: EventContext<Env, string, Record<string, unknown>>,
): Promise<Response> {
  const { request, env } = context;
  if (!env.PUBLIC_SUPABASE_URL || !env.SUPABASE_SERVICE_ROLE_KEY) {
    console.error('classifier lookup: Pages Variables missing');
    return fail(503, 'NOT_CONFIGURED', 'Search is not available right now. Try again later.');
  }

  // №149 (s91): та же чистка, что в островах — прямой вызов API тоже видит «ＣＡＳ １０８－８８－３»
  const url = new URL(request.url);
  const q = normalizeSearchQuery(url.searchParams.get('q'));
  // s150: the other search boxes ask here after their own index found nothing. They need the entries only, not the
  // classification cards, and they must not spend the hourly allowance of the classifier's own search.
  const brief = url.searchParams.get('brief') === '1';
  if (q.length < 2) {
    return json({ ok: true, query: q, candidates: [], profiles: {} });
  }
  if (q.length > 120) {
    return fail(400, 'BAD_INPUT', 'That search term is too long.');
  }

  // Поиск дешевле расчёта, но это тоже обращение к закрытым таблицам —
  // лимит свой, отдельным ведром, чтобы набор в поле не съедал квоту расчётов.
  let rate;
  try {
    rate = await rateLimit(env, request, brief ? 'lookup-brief' : 'lookup');
  } catch {
    return fail(503, 'RATE_LIMIT_UNAVAILABLE', 'Search is busy. Try again in a minute.');
  }
  if (!rate.allowed) return tooMany(rate);

  try {
    // s150: numbers pasted together with other text («Cetiol OE 629-82-3 211-112-6», a row of section 3 of an SDS) —
    // each number is looked up on its own; the text around them is not searched. At most four calls: the CAS numbers
    // first, because one substance often comes with its CAS, EC and index number side by side.
    const ORDER = { cas: 0, index: 1, ec: 2 } as const;
    const numbers = identifierTokens(q).sort((a, b) => ORDER[a.kind] - ORDER[b.kind]).slice(0, 4).map((t) => t.value);
    const lists = await Promise.all((numbers.length ? numbers : [q]).map(
      (term) => rpc<Candidate[]>(env, 'classifier_lookup', { p_q: term, p_limit: 10 }),
    ));
    const seen = new Set<string>();
    const candidates: Candidate[] = [];
    for (const list of lists) {
      for (const c of list) {
        if (seen.has(c.indexNumber) || candidates.length >= 10) continue;
        seen.add(c.indexNumber);
        candidates.push(c);
      }
    }
    const profiles = candidates.length && !brief
      ? await loadProfiles(env, candidates.map((c) => c.indexNumber))
      : {};
    return json({
      ok: true,
      query: q,
      candidates,
      profiles,
      rateLimit: { remaining: rate.remaining, limit: rate.limit, resetAt: rate.resetAt },
    });
  } catch (err) {
    console.error('classifier lookup failed', JSON.stringify({ message: (err as Error)?.message }));
    return fail(500, 'LOOKUP_FAILED', 'The search could not be completed. Try again.');
  }
}

export async function onRequestOptions(): Promise<Response> {
  return new Response(null, { headers: corsHeaders() });
}
