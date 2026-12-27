// src/lib/pPrecedenceSnapshot.ts
// Разбор снимка движка P-фраз: ФОРМАТ и ПРОВЕРКИ, без единого обращения к сети.
//
// ⚠⚠ ЗАЧЕМ ОТДЕЛЬНЫЙ ФАЙЛ — та же причина, что у `euLanguages.ts`. `pPrecedenceData.ts`
// зовёт `fetch` с браузерным `cache: 'force-cache'`, которого нет в типах Worker'а, и
// читает относительный адрес, которого у Worker'а не бывает вовсе. MCP-сервер
// (`mcp/src/precedence.ts`) берёт ТОТ ЖЕ снимок по абсолютному адресу — значит разбор
// обязан жить там, где его может импортировать и браузер, и воркер.
//
// ⚠ Проверки целостности — ЗДЕСЬ, а не у каждого вызывающего: обрезанный снимок не
// выглядит поломкой, движок на нём отработает и выдаст МЕНЬШЕ фраз, ничего не сказав.

import type { PrecedenceData } from './pPrecedence'

/**
 * Адрес снимка. ⚠ Задаётся файлом `src/pages/data/p-precedence.json.ts`.
 *
 * ⚠⚠ `?v=` — НЕ УКРАШЕНИЕ. Снимок отдаётся с `max-age=86400`, а ниже он
 * читается с `cache: 'force-cache'`: у вернувшегося посетителя сутки лежит
 * СТАРЫЙ файл. В session 66 в снимок добавилось поле `gradedCodes`, без
 * которого движок отказывается работать, — и без смены адреса такой посетитель
 * увидел бы сломанный инструмент до конца суток. Метку менять при КАЖДОМ
 * изменении состава снимка.
 *
 * v=3 (s143): the ECHA scale was read a second time, SQL 161 corrected 55 cells.
 */
export const P_PRECEDENCE_URL = '/data/p-precedence.json?v=3'

export type Snapshot = {
  counts: Record<string, number>
  conds: string[]
  matrix: [string, string, string, string, number | null][]
  echa: [string, string, string, string, string, string, string, number | null][]
  combos: [string, string[]][]
  hidx: [string, string, string[], string | null][]
  text: [string, string][]
  /** Коды, которым ECHA даёт уровень хоть где-то. См. `PrecedenceData.gradedCodes`. */
  gradedCodes: string[]
}

export type PrecedenceBundle = {
  data: PrecedenceData
  /** Счётчики строк снимка — идут в протокол, чтобы объём данных был виден. */
  counts: Record<string, number>
}

function decode(raw: Snapshot): PrecedenceBundle {
  const condOf = (i: number | null) => (i === null || i === undefined ? null : raw.conds[i] ?? null)

  return {
    counts: raw.counts,
    data: {
      matrix: raw.matrix.map((r) => ({
        classCode: r[0], categoryCode: r[1], pCode: r[2], statementType: r[3],
        conditionText: condOf(r[4]),
      })),
      echa: raw.echa.map((r) => ({
        classCode: r[0], categoryCode: r[1], pCode: r[2], columnType: r[3],
        level: r[4] as PrecedenceData['echa'][number]['level'],
        scope: r[5] as 'label' | 'sds',
        audience: r[6] as PrecedenceData['echa'][number]['audience'],
        // ⚠ У ECHA пустое условие означает «без оговорок», а не «неизвестно».
        // Пустая строка здесь честнее `null`: движок печатает её в протокол.
        conditionText: condOf(r[7]) ?? '',
      })),
      combos: raw.combos.map((r) => ({ code: r[0], components: r[1] })),
      hazardIndex: raw.hidx.map((r) => ({
        classCode: r[0], categoryCode: r[1], hCodes: r[2], signalWord: r[3],
      })),
      gradedCodes: raw.gradedCodes,
      text: Object.fromEntries(raw.text),
    },
  }
}

/**
 * ⭐⭐ ПРОВЕРКИ И РАЗБОР — ОТДЕЛЬНО ОТ ЗАГРУЗКИ, ПОТОМУ ЧТО СНИМОК ЧИТАЕТ НЕ
 * ТОЛЬКО БРАУЗЕР. MCP-сервер (`mcp/src/precedence.ts`) берёт ТОТ ЖЕ файл, но по
 * абсолютному адресу: у Worker'а нет ни относительных путей, ни
 * `cache: 'force-cache'`, ни `pending` между запросами. Своя копия проверок на
 * той стороне однажды пропустила бы обрезанный снимок там, где эта откажет, —
 * и ассистент получил бы УКОРОЧЕННЫЙ набор фраз, ничего об этом не сказав.
 *
 * ⚠ `source` входит в тексты ошибок: вызывающий должен видеть, какой именно
 * адрес сломан, — их два.
 */
export function decodePrecedenceSnapshot(
  raw: Snapshot,
  source: string = P_PRECEDENCE_URL,
): PrecedenceBundle {
  /**
   * ⚠⚠ ПРОВЕРКА ЦЕЛОСТНОСТИ ЗДЕСЬ ОБЯЗАТЕЛЬНА. Обрезанный или устаревший
   * снимок не выглядит поломкой: движок отработает и выдаст МЕНЬШЕ фраз,
   * ничего не сказав. Это ровно тот молчаливый отказ, ради которого
   * заводился `must()` в session 31.
   */
  /**
   * ⚠⚠ ВСЕ СООБЩЕНИЯ ЗДЕСЬ — ПО-АНГЛИЙСКИ, И ЭТО НЕ ВКУСОВЩИНА.
   * `PStatementSelector` печатает `error.message` ДОСЛОВНО в блоке «The
   * precedence data did not load» на английской странице. До session 66 тут
   * лежала русская строка — посетитель увидел бы её как есть.
   */
  if (!raw?.matrix?.length || !raw?.echa?.length || !raw?.hidx?.length) {
    throw new Error(`${source}: the snapshot is empty or truncated`)
  }
  /**
   * ⚠⚠ СНИМОК СТАРОЙ СБОРКИ. До session 66 поля `gradedCodes` не было, и без
   * него движок не отличит «кода у ECHA нет нигде» от «нет для этого класса»
   * — то есть выбросит с этикетки фразы, которых Annex IV требует. Отказать
   * честнее, чем выдать укороченный набор: отказ виден, набор — нет.
   */
  if (!raw?.gradedCodes?.length) {
    throw new Error(
      `${source}: this snapshot came from an older build (no gradedCodes)`,
    )
  }
  if (
    raw.counts?.matrix !== raw.matrix.length ||
    raw.counts?.echa !== raw.echa.length ||
    raw.counts?.gradedCodes !== raw.gradedCodes.length
  ) {
    throw new Error(
      `${source}: the row counts do not match the contents ` +
      `(matrix ${raw.counts?.matrix} vs ${raw.matrix.length}, ` +
      `echa ${raw.counts?.echa} vs ${raw.echa.length}, ` +
      `gradedCodes ${raw.counts?.gradedCodes} vs ${raw.gradedCodes.length}) — the file is damaged`,
    )
  }
  return decode(raw)
}
