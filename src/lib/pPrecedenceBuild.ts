// src/lib/pPrecedenceBuild.ts — сборка снимка `/data/p-precedence.json` из строк базы (s141).
//
// ⚠ Почему отдельно от эндпоинта: ТОТ ЖЕ снимок собирается местной выгрузкой для прогона
// MCP-воркера (`scripts/build-local-snapshots.ts`) — у воркера нет ни Astro, ни клиента
// Supabase, а меряет он смысл только на НАСТОЯЩЕМ снимке, не на обрезанной фикстуре.
// Вторая редакция этой сборки разошлась бы с первой молча: прогон мерил бы не то, что поедет.
//
// ⚠⚠ Запросы к базе остались в эндпоинте: здесь только чистое превращение строк в снимок.

export type MatrixRaw = {
  class_code: string; category_code: string; p_code: string; statement_type: string
  conditions_for_use: string | null; h_codes: string[] | null; signal_word: string | null
}
export type ScopeRaw = { table_id: number; class_code: string; category_code: string }
export type BlockRaw = { block_id: number; table_id: number; column_type: string; p_code: string }
export type RecRaw = { block_id: number; level: string; scope: string; audience: string; condition_text: string | null }
export type ComboRaw = { code: string; components: string[] | null; text_en: string | null }
export type PTextRaw = { code: string; text_en: string | null }

export type PrecedenceSnapshotRaws = {
  matrixRaw: MatrixRaw[]
  scopes: ScopeRaw[]
  blocks: BlockRaw[]
  recs: RecRaw[]
  combosRaw: ComboRaw[]
  pSingles: PTextRaw[]
}

export function buildPrecedenceSnapshot(
  { matrixRaw, scopes, blocks, recs, combosRaw, pSingles }: PrecedenceSnapshotRaws,
) {
  // ── Словарь условий: один на колонку 5 Annex IV и на условия ECHA ─────────
  // ⚠ Текст условия повторяется десятками строк. Словарь режет снимок вдвое и
  // ничего не меняет по смыслу: индекс разворачивается обратно при чтении.
  const conds: string[] = []
  const condIndex = new Map<string, number>()
  const cond = (text: string | null | undefined): number | null => {
    const t = (text ?? '').trim()
    if (!t) return null
    const hit = condIndex.get(t)
    if (hit !== undefined) return hit
    conds.push(t)
    condIndex.set(t, conds.length - 1)
    return conds.length - 1
  }

  const matrix = matrixRaw.map((r) => [
    r.class_code, r.category_code, r.p_code, r.statement_type, cond(r.conditions_for_use),
  ])

  // ── Пара «класс + категория» → H-коды и сигнальное слово ──────────────────
  // ⚠⚠ ПРИ РАСХОЖДЕНИИ ВНУТРИ ПАРЫ — ПАДАЕМ, А НЕ ВЫБИРАЕМ. Замерено: сегодня
  // расхождений нет ни по `h_codes`, ни по `signal_word` (0 из 105 пар). Но
  // если завтра появится, молча взятая первая строка отдаст веществу ЧУЖОЙ
  // набор фраз — а сборка при этом останется зелёной. Лучше красная сборка.
  const hidxMap = new Map<string, { cls: string; cat: string; h: string[]; sw: string | null }>()
  for (const r of matrixRaw) {
    const key = `${r.class_code}|${r.category_code}`
    const h = (r.h_codes ?? []).slice().sort()
    const prev = hidxMap.get(key)
    if (!prev) { hidxMap.set(key, { cls: r.class_code, cat: r.category_code, h, sw: r.signal_word }); continue }
    if (prev.h.join(',') !== h.join(',') || prev.sw !== r.signal_word) {
      throw new Error(
        `build: p-precedence — пара ${key} описана в clp_matrix_full по-разному: ` +
        `[${prev.h}] «${prev.sw}» против [${h}] «${r.signal_word}»`,
      )
    }
  }
  const hidx = [...hidxMap.values()].map((v) => [v.cls, v.cat, v.h, v.sw])

  // ── Шкала ECHA: рекомендация × блок × охват таблицы ───────────────────────
  const blockById = new Map(blocks.map((b) => [b.block_id, b]))
  const scopesByTable = new Map<number, ScopeRaw[]>()
  for (const s of scopes) {
    const list = scopesByTable.get(s.table_id) ?? []
    list.push(s)
    scopesByTable.set(s.table_id, list)
  }
  const echa: unknown[][] = []
  let orphans = 0
  for (const r of recs) {
    const b = blockById.get(r.block_id)
    if (!b) { orphans++; continue }
    for (const s of scopesByTable.get(b.table_id) ?? []) {
      echa.push([s.class_code, s.category_code, b.p_code, b.column_type,
        r.level, r.scope, r.audience, cond(r.condition_text)])
    }
  }
  if (orphans) throw new Error(`build: p-precedence — ${orphans} рекомендаций ECHA без блока`)

  /**
   * ⭐⭐ КОДЫ, КОТОРЫМ ECHA ДАЁТ УРОВЕНЬ ХОТЬ ГДЕ-ТО. Замер session 66: 82.
   *
   * ⚠⚠ СЧИТАЕТСЯ ПО ВСЕЙ ТАБЛИЦЕ, А НЕ ПО МАССИВУ `echa` ВЫШЕ. Разница видна не
   * здесь, а в проверке: снимок `scripts/fixtures/p-precedence.json` держит
   * строки лишь нескольких классов, и вывод «кода у ECHA нет нигде» из такого
   * куска был бы ложью. Движку нужен факт обо ВСЕЙ методичке, поэтому он едет
   * отдельным полем — см. `PrecedenceData.gradedCodes`.
   *
   * ⚠ Берём блоки с рекомендацией, БЕЗ соединения с охватом: «ECHA оценила код»
   * не зависит от того, разобран ли охват таблицы. Замер: и так и так 82,
   * блоков без охвата ноль — если разойдётся, сборка ниже упадёт.
   */
  const gradedCodes = [...new Set(
    recs.map((r) => blockById.get(r.block_id)?.p_code).filter((c): c is string => !!c),
  )].sort()
  if (!gradedCodes.length) throw new Error('build: p-precedence — gradedCodes пуст, шкала ECHA не прочиталась')
  const gradedInEcha = new Set(echa.map((r) => r[2] as string))
  const missed = gradedCodes.filter((c) => !gradedInEcha.has(c))
  if (missed.length) {
    throw new Error(
      `build: p-precedence — ${missed.length} кодов со шкалой ECHA потерялись при соединении с охватом ` +
      `(${missed.slice(0, 8).join(', ')}): у таблицы нет строки в echa_p_table_scope`,
    )
  }

  const combos = combosRaw
    .filter((c) => (c.components ?? []).length > 0)
    .map((c) => [c.code, c.components as string[]])

  const text: [string, string][] = []
  for (const r of [...pSingles, ...combosRaw]) if (r.text_en) text.push([r.code, r.text_en])

  return {
    counts: {
      matrix: matrix.length,
      echa: echa.length,
      echaRecommendations: recs.length,
      combos: combos.length,
      pairs: hidx.length,
      conditions: conds.length,
      texts: text.length,
      gradedCodes: gradedCodes.length,
    },
    conds, matrix, echa, combos, hidx, text, gradedCodes,
  }
}
