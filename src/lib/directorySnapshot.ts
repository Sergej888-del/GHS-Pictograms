// src/lib/directorySnapshot.ts — сборка снимка каталога для MCP-сервера (s141).
//
// ⚠ Почему отдельный файл, а не тело эндпоинта: тем же снимком кормится местный прогон
// воркера (замер CPU идёт без Supabase, по выгрузке из базы). Эндпоинт
// `src/pages/data/directory.json.ts` и этот прогон обязаны собирать ОДИН И ТОТ ЖЕ формат,
// иначе замер меряет не то, что поедет на прод.
//
// ⚠⚠ Что печатать, решает `printable()` из directoryModel — то же правило, что и на
// карточках. Вторая редакция этого правила (например, на SQL внутри RPC) однажды разошлась
// бы с первой молча: ассистент назвал бы услугу, которой на странице нет, и сослался бы при
// этом на саму страницу.

import { countryNameOf } from './directoryGeo'
import {
  buildCard, entryHref, jurisdictionsOf, opsSummaryOf, printable, serviceScopeText,
  type DirectoryEntry, type DirectoryFact,
} from './directoryModel'

export interface DirectorySnapshotRow {
  slug: string
  href: string
  category: string
  subcategory: string | null
  title: string
  vendor: string | null
  country: string | null
  countryName: string | null
  tier: DirectoryEntry['tier']
  /** Партнёрская связь: ассистент называет её рядом с вендором, на порядок она не влияет. */
  affiliate: boolean
  description: string
  jurisdictions: string[]
  services: string[]
  sectors: string[]
  markets: string
  alsoIn: string[]
  lastVerified: string
}

export interface DirectorySnapshotBody {
  generated: string
  counts: { entries: number; categories: number }
  entries: DirectorySnapshotRow[]
}

/** Грубый порог: ловит катастрофу (не тот ключ, пустой импорт), а не колебания состава. */
export const DIRECTORY_SNAPSHOT_MIN = 250

export function buildDirectorySnapshot(
  entries: readonly DirectoryEntry[],
  facts: DirectoryFact[],
  generated: string = new Date().toISOString(),
): DirectorySnapshotBody {
  const rows = entries.filter((e) => e.state === 'live').map((e) => {
    const card = buildCard(e, facts)
    const own = (kind: 'sector' | 'service_scope') => (card.facts[kind] ?? []).filter(printable)
    return {
      slug: e.slug,
      href: entryHref(e),
      category: e.category,
      subcategory: e.subcategory,
      title: e.title,
      vendor: e.vendor,
      country: e.hq_country,
      countryName: countryNameOf(e.hq_country),
      tier: e.tier,
      affiliate: e.affiliate !== null && e.affiliate !== undefined,
      description: e.description,
      // Пять бейджей режимов карточки — то же, что печатает страница.
      jurisdictions: jurisdictionsOf(card),
      services: own('service_scope').map(serviceScopeText),
      sectors: own('sector').map((f) => f.value),
      markets: opsSummaryOf(card),
      alsoIn: e.also_in ?? [],
      lastVerified: e.last_verified,
    }
  })

  /**
   * ⚠⚠ ПУСТОЙ ИЛИ ОБРЕЗАННЫЙ СНИМОК — КРАСНАЯ СБОРКА. Воркер с коротким каталогом не
   * падает: он молча отвечает «ничего не нашлось» на вендора, который в каталоге есть.
   * Отказ виден, недостача — нет.
   */
  if (rows.length < DIRECTORY_SNAPSHOT_MIN) {
    throw new Error(`directory.json: в снимке ${rows.length} живых записей, ожидалось не меньше ${DIRECTORY_SNAPSHOT_MIN}`)
  }

  return {
    generated,
    counts: { entries: rows.length, categories: new Set(rows.map((r) => r.category)).size },
    entries: rows,
  }
}
