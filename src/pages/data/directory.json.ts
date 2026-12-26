/**
 * Снимок каталога для MCP-сервера — статический файл `/data/directory.json`.
 *
 * ⭐⭐ ЗАЧЕМ СБОРКА, А НЕ ЗАПРОС В SUPABASE ИЗ ВОРКЕРА (s141). Соблазн был обратный: RPC
 * `directory_search` отдавал бы всегда свежие записи. Но САЙТ СТАТИЧЕСКИЙ. Запись,
 * добавленная в базу сегодня, появляется на страницах каталога только после пересборки — и
 * ассистент, отвечающий из базы, рассказывал бы про вендора, которого на странице по ссылке
 * ЕЩЁ НЕТ. Снимок сборки свеж ровно настолько, насколько свеж сам каталог, и это правильная
 * мера свежести, а не компромисс.
 *
 * ⚠⚠ И ВТОРАЯ ПРИЧИНА, ВАЖНЕЕ ПЕРВОЙ. Печатать или не печатать факт решает `printable()` —
 * семь правил о подтверждении, юридическом источнике, владельце и отозванных кодах. Повторить
 * их в SQL значит завести ВТОРУЮ редакцию правила, которая разойдётся с первой молча.
 *
 * ⚠ Тело сборки — в `src/lib/directorySnapshot.ts`: тем же кодом собирается местная выгрузка
 * для замера воркера. Здесь остался только маршрут.
 */
import type { APIRoute } from 'astro'
import { loadDirectory } from '../../lib/directoryData'
import { buildDirectorySnapshot } from '../../lib/directorySnapshot'

export const prerender = true

export const GET: APIRoute = async () => {
  const { entries, facts } = await loadDirectory()
  // ⚠ Без отступов: файл тянет воркер на каждом холодном старте.
  return new Response(JSON.stringify(buildDirectorySnapshot(entries, facts)), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  })
}
