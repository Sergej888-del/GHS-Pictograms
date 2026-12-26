/**
 * Загрузка снимка данных движка отбора P-фраз.
 *
 * Читает `/data/p-precedence.json` — файл, который собирает на сборке
 * `src/pages/data/p-precedence.json.ts`, — и разворачивает его в
 * `PrecedenceData` для `pPrecedence.ts`.
 *
 * ⭐⭐ ПОЧЕМУ ФАЙЛ, А НЕ ЧЕТЫРЕ ЗАПРОСА В SUPABASE — расписано в шапке
 * `src/pages/data/p-precedence.json.ts`. Коротко: движку нужны ВСЕ строки до
 * первого ответа, неполные данные дают не медленный ответ, а неверный, а
 * Cloudflare кэширует статику и не кэширует Supabase.
 *
 * ⚠⚠ И ПОЧЕМУ `fetch`, А НЕ `import … from '…json'`. Импорт запёк бы 215 КБ
 * матрицы В БАНДЛ ОСТРОВА — то есть в тот код, который грузится, чтобы
 * показать пустой конструктор. Данные нужны позже (после того как появилась
 * классификация) и не нужны вовсе тому, кто просто открыл страницу. Отдельный
 * файл грузится по требованию и кэшируется у Cloudflare сам по себе.
 */
import {
  P_PRECEDENCE_URL, decodePrecedenceSnapshot, type PrecedenceBundle, type Snapshot,
} from './pPrecedenceSnapshot'

/**
 * ⚠ Реэкспорт, а не вторая редакция: формат снимка и его проверки живут в
 * `pPrecedenceSnapshot.ts` (его читает и MCP-сервер), а здесь осталась ТОЛЬКО загрузка
 * в браузере. Для вызывающих ничего не изменилось.
 */
export { P_PRECEDENCE_URL, decodePrecedenceSnapshot }
export type { PrecedenceBundle, Snapshot }

/**
 * ⚠⚠ ПАМЯТЬ НА ПРОМИС, А НЕ НА РЕЗУЛЬТАТ. Инструмент и страница протокола
 * могут попросить данные в одном кадре; память на результат заказала бы
 * загрузку дважды, память на промис — один раз.
 *
 * ⚠ При ОТКАЗЕ память сбрасывается: иначе одна неудачная загрузка навсегда
 * закрыла бы инструмент до перезагрузки страницы.
 */
let pending: Promise<PrecedenceBundle> | null = null

export function loadPrecedenceData(): Promise<PrecedenceBundle> {
  if (pending) return pending
  pending = (async () => {
    const res = await fetch(P_PRECEDENCE_URL, { cache: 'force-cache' })
    if (!res.ok) throw new Error(`${P_PRECEDENCE_URL}: HTTP ${res.status}`)
    return decodePrecedenceSnapshot((await res.json()) as Snapshot)
  })()
  pending.catch(() => { pending = null })
  return pending
}
