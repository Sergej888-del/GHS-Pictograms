/**
 * Два статических снимка для МЕСТНОГО прогона MCP-воркера (s141).
 *
 *   node --import tsx scripts/build-local-snapshots.ts \
 *        <dump-precedence.json> <dump-directory.json> <выходная папка>
 *
 * ⚠ Через `tsx`, как `check:directory`: файлы `src/lib` ссылаются друг на друга без
 * расширений, и голый `--experimental-strip-types` такие импорты не находит.
 *
 * Зачем. Воркер читает `/data/p-precedence.json` и `/data/directory.json` с сайта. На
 * местном прогоне сайта нет, а мерить CPU на обрезанной фикстуре бессмысленно: разбор
 * 215 КБ снимка и перебор 360 записей — это и есть то, что мы меряем. Скрипт собирает
 * НАСТОЯЩИЕ снимки из выгрузки базы теми же функциями, которыми их собирает сборка
 * (`buildPrecedenceSnapshot`, `buildDirectorySnapshot`), и кладёт рядом файлами.
 *
 * ⚠ Выгрузка — обычный JSON: `{ matrixRaw, scopes, blocks, recs, combosRaw, pSingles }`
 * и `{ entries, facts }`, колонки как в `directoryData.ts` и в эндпоинте снимка. Чем она
 * сделана — psql, Supabase CLI, SQL-консоль, — скрипту всё равно.
 *
 * ⚠⚠ Файлы НЕ коммитятся и на прод не едут: на проде их собирает сборка сайта. Этот
 * скрипт нужен ровно для одного — прогнать воркер и замерить его, не трогая живой сайт.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { buildDirectorySnapshot } from '../src/lib/directorySnapshot'
import { buildPrecedenceSnapshot, type PrecedenceSnapshotRaws } from '../src/lib/pPrecedenceBuild'
import type { DirectoryEntry, DirectoryFact } from '../src/lib/directoryModel'
import { displayValue } from '../src/lib/directoryVocab'

const [, , precedencePath, directoryPath, outDir = 'dist-local'] = process.argv
if (!precedencePath || !directoryPath) {
  console.error('нужны два файла выгрузки: <dump-precedence.json> <dump-directory.json> [выходная папка]')
  process.exit(1)
}

const read = <T>(path: string): T => JSON.parse(readFileSync(path, 'utf8')) as T

const precedence = buildPrecedenceSnapshot(read<PrecedenceSnapshotRaws>(precedencePath))

const dump = read<{ entries: DirectoryEntry[]; facts: DirectoryFact[] }>(directoryPath)
// ⚠ Тот же шаг, что делает `loadDirectory()`: словарь v2 превращает код в печатную подпись
// («saas» → «Cloud (SaaS)»). Без него снимок говорил бы кодами, а страница — словами.
const facts = dump.facts.map((f) => ({ ...f, value: displayValue(f.kind, f.value) }))
const directory = buildDirectorySnapshot(dump.entries, facts)

const dataDir = join(outDir, 'data')
mkdirSync(dataDir, { recursive: true })
for (const [name, body] of [['p-precedence.json', precedence], ['directory.json', directory]] as const) {
  const text = JSON.stringify(body)
  writeFileSync(join(dataDir, name), text)
  console.log(`${join(dataDir, name)} — ${(text.length / 1024).toFixed(0)} КБ`)
}
console.log(`matrix ${precedence.counts.matrix}, echa ${precedence.counts.echa}, записей каталога ${directory.counts.entries}`)
