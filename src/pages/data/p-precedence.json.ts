/**
 * Снимок данных движка отбора P-фраз — статический файл `/data/p-precedence.json`.
 *
 * Собирается НА СБОРКЕ из пяти таблиц и отдаётся как обычная статика. Читает
 * его `src/lib/pPrecedenceData.ts`, а разбирает `src/lib/pPrecedence.ts`.
 *
 * ⭐⭐ ЭТО ОТВЕТ НА РАЗВИЛКУ ИЗ ОЧЕРЕДИ №6 — «клиент или сборка». Сборка, и вот
 * почему:
 *
 * ① **Движку нужны ВСЕ строки до первого ответа.** Он не уточняет ответ по мере
 *    загрузки: неполная матрица даёт не медленный ответ, а НЕВЕРНЫЙ — фраза,
 *    которой нет в выборке, молча не попадёт на этикетку. Частичная загрузка
 *    здесь хуже отсутствия загрузки.
 * ② **Молчаливые отказы Supabase уже кусали этот проект** (session 31,
 *    claude/silent-supabase-failures.md: успешная сборка выкатила 15 страниц
 *    веществ без §10). Четыре запроса на каждое открытие инструмента — четыре
 *    повода отдать этикетку с недобранным набором фраз и не сказать ни слова.
 * ③ **Это регламент, а не пользовательские данные.** Матрица Annex IV меняется
 *    с выходом ATP, примерно раз в полтора года. Тянуть её на каждого
 *    посетителя — платить за свежесть, которой не бывает.
 * ④ **Cloudflare кэширует статику и не кэширует Supabase.** При кэше 10,9 %
 *    (очередь №3) добавлять четыре некэшируемых запроса на посетителя значит
 *    идти против единственной дешёвой победы, какая у нас есть.
 *
 * ⚠⚠ И ПОЧЕМУ ЭНДПОИНТ, А НЕ СКРИПТ ВЫГРУЗКИ С ФАЙЛОМ В GIT. Первая редакция
 * была скриптом (`npm run dump:p-precedence` → закоммитить 215 КБ). Отброшена:
 * снимок в git ОТСТАЁТ ОТ БАЗЫ МОЛЧА. Забыл прогнать после правки матрицы — и
 * инструмент отбирает по вчерашним данным, ничем себя не выдавая. Здесь файл
 * пересобирается на каждом деплое, лишнего шага нет и забыть нечего.
 *
 * ⚠ Зависимость сборки от базы этим НЕ добавляется: сборка и так тянет из
 * Supabase 4 500 страниц. Добавляется пять запросов к пяти маленьким таблицам.
 */
import type { APIRoute } from 'astro'
import { supabase } from '../../lib/supabase'
import { must } from '../../lib/mustQuery'
import {
  buildPrecedenceSnapshot,
  type BlockRaw, type ComboRaw, type MatrixRaw, type PTextRaw, type RecRaw, type ScopeRaw,
} from '../../lib/pPrecedenceBuild'

export const prerender = true

/**
 * ⚠⚠ ЧИТАЕМ СТРАНИЦАМИ ВСЕГДА. PostgREST отдаёт не больше 1 000 строк за раз, а
 * соединение ECHA уже даёт 749 — сегодня влезает, завтра нет. Молча обрезанная
 * выборка здесь означает потерянную фразу на этикетке, а не «неполный список».
 */
async function all<T>(table: string, columns: string, order: string): Promise<T[]> {
  const out: T[] = []
  const page = 1000
  for (let from = 0; ; from += page) {
    const rows = must(
      `${table} (from=${from})`,
      await supabase.from(table).select(columns).order(order).range(from, from + page - 1),
    ) as unknown as T[]
    out.push(...(rows ?? []))
    if (!rows || rows.length < page) break
  }
  return out
}

export const GET: APIRoute = async () => {
  const [matrixRaw, scopes, blocks, recs, combosRaw, pSingles] = await Promise.all([
    all<MatrixRaw>('clp_matrix_full',
      'class_code, category_code, p_code, statement_type, conditions_for_use, h_codes, signal_word', 'class_code'),
    all<ScopeRaw>('echa_p_table_scope', 'table_id, class_code, category_code', 'table_id'),
    all<BlockRaw>('echa_p_block', 'block_id, table_id, column_type, p_code', 'block_id'),
    all<RecRaw>('echa_p_recommendation', 'block_id, level, scope, audience, condition_text', 'rec_id'),
    all<ComboRaw>('p_statement_combinations', 'code, components, text_en', 'code'),
    all<PTextRaw>('p_statements', 'code, text_en', 'code'),
  ])

  // ⚠ Сама сборка — в `src/lib/pPrecedenceBuild.ts`, одна на эндпоинт и на местную выгрузку.
  const snapshot = buildPrecedenceSnapshot({ matrixRaw, scopes, blocks, recs, combosRaw, pSingles })

  /**
   * ⛔⛔ ЗАГОЛОВКОВ КЭША ЗДЕСЬ НЕТ, И ЭТО НЕ ЗАБЫВЧИВОСТЬ.
   *
   * Session 65 ставила тут `Cache-Control: public, max-age=86400` с комментарием
   * «держать у посетителя сутки безопасно». **Эта строка не работала ни дня.**
   * Сборка статическая (`output: 'static'`, `prerender = true`, `_worker.js` в
   * `dist` нет): Astro вызывает `GET` НА СБОРКЕ и записывает на диск только
   * ТЕЛО ответа. Заголовки `Response` выбрасываются — отдавать файл будет
   * Cloudflare Pages, и что он напишет в `Cache-Control`, здесь не решается.
   *
   * Замер session 66 на живом сайте: у снимка, у страницы инструмента и у
   * страницы вещества заголовок ОДИН И ТОТ ЖЕ — `public, max-age=14400,
   * must-revalidate`. Ни 86400, ни чего-либо нашего.
   *
   * ⚠ Поэтому кэш снимка задаётся там, где он действительно задаётся, —
   * в `public/_headers`, правило `/data/*`. Cloudflare Pages этот файл читает
   * (им же работает `public/_redirects`). Оставить здесь мёртвый заголовок
   * значило бы держать в коде утверждение, которое ложно, но выглядит рабочим.
   */
  return new Response(JSON.stringify(snapshot), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  })
}
