// v2 - mobile layout fix
import { useEffect, useMemo, useState } from 'react'
import Fuse from 'fuse.js'
import { loadSubstancesIndex } from '../lib/substancesIndexData'
import { substanceName, substanceNameFull } from '../lib/substanceName'
import { casForDisplay, ecForDisplay, casShapeOk } from '../lib/substanceIdentifiers'
import { substanceHref } from '../lib/substanceSlug'
import { logSearchMiss, cancelSearchMiss } from '../lib/toolSignals'
import { normalizeSearchQuery, searchRows, isWaterQuery, pictogramQuery } from '../lib/searchQuery'
import { useRemoteLookup, rowsForCandidates, remoteNote } from '../lib/remoteLookup'
// ⚠⚠ Ссылка в конструктор строится СБОРЩИКОМ, а не склейкой строк. Session 52:
// ровно здесь и на девяти страницах пиктограмм стоял `?cas=${casEnc}` без
// проверки формы, и у 156 записей Annex VI в адрес уезжала склейка
// `110-45-2[1]35073-27-`; конструктор ищет `.eq('cas_number', …)`, не находит
// ничего и открывается пустым.
import { labelMakerHref } from '../lib/labelMakerLink'

interface Substance {
  cas_number: string
  iupac_name: string
  common_name: string | null
  display_name_short: string | null
  ec_number: string | null
  ghs_pictogram_codes: string[] | null
  signal_word: string | null
  /** s130: read by exactHits only (formulas and other synonyms, the index number) — not a Fuse key. */
  synonyms: string[] | null
  index_number: string | null
}

const PICTOGRAMS = [
  { code: 'GHS01', label: 'Explosive' },
  { code: 'GHS02', label: 'Flammable' },
  { code: 'GHS03', label: 'Oxidising' },
  { code: 'GHS04', label: 'Gas' },
  { code: 'GHS05', label: 'Corrosive' },
  { code: 'GHS06', label: 'Toxic' },
  { code: 'GHS07', label: 'Harmful' },
  { code: 'GHS08', label: 'Health Hazard' },
  { code: 'GHS09', label: 'Environmental' },
]

interface Props {
  /** Если задан — выбор вещества без перехода по ссылкам (например в Label Constructor) */
  onSelectSubstance?: (cas: string) => void
}

export default function SubstanceFilterBrowse({ onSelectSubstance }: Props = {}) {
  const selectMode = typeof onSelectSubstance === 'function'
  const [all, setAll] = useState<Substance[]>([])
  /**
   * ⚠ session 23: строка вещества вела на `/pictograms/<cas>/`. Маршрута с таким именем
   * на этом домене НЕТ — ссылка работала только потому, что правило `/pictograms/*`
   * уводило запрос 301 на ghssymbols.com/hazards/<cas>/. Правило снято вместе с хабом.
   *
   * Решение Сергея: ссылка должна остаться живой — у нас 109 SDS-страниц на 3 809 веществ,
   * и деваться читателю больше некуда, пока не перенесены `/hazards/`.
   * Поэтому: локальная `/sds/<slug>/` там, где страница есть (73 совпадения по CAS),
   * и АБСОЛЮТНАЯ ссылка на ghssymbols у остальных — напрямую, без хопа через редирект.
   * ⚠⚠ Session 36: раздел переехал, пометка выше закрыта. Ссылка ведёт на СВОЮ
   * страницу вещества `/substances/<имя>-<cas>/`. Прежняя абсолютная на
   * ghssymbols.com/hazards/ теперь отдаёт 301 и уводит вес на домен, который мы сливаем.
   * ⚠ Живая SDS остаётся в приоритете: таких веществ 106, страница богаче.
   */
  const [sdsSlug, setSdsSlug] = useState<Map<string, string>>(new Map())
  const [loading, setLoading] = useState(true)
  const [query, setQuery] = useState(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search)
      return params.get('q')?.trim() || params.get('search')?.trim() || ''
    }
    return ''
  })
  // `?pic=GHS08` — так на эту страницу ссылаются девять страниц пиктограмм («View all →»).
  const [picFilters, setPicFilters] = useState<string[]>(() => {
    if (typeof window === 'undefined') return []
    const raw = new URLSearchParams(window.location.search).get('pic')
    if (!raw) return []
    const codes = new Set(PICTOGRAMS.map((p) => p.code))
    return raw
      .split(',')
      .map((c) => c.trim().toUpperCase())
      .filter((c) => codes.has(c))
  })
  const [signalFilter, setSignalFilter] = useState<string>('')

  // Загрузка справочника при монтировании — из снимка /data/substances-index.json
  // (session 90), а не постранично из Supabase на каждое открытие. Почему файл,
  // а не запрос — в шапке src/pages/data/substances-index.json.ts. Реестр живых
  // SDS-страниц едет в том же файле: раньше это был второй запрос.
  useEffect(() => {
    let cancelled = false
    async function loadAll() {
      let data: Substance[] = []
      const map = new Map<string, string>()
      try {
        const snap = await loadSubstancesIndex()
        data = snap.substances.map((x): Substance => ({
          cas_number: x.cas_number, iupac_name: x.iupac_name, common_name: x.common_name,
          display_name_short: x.display_name_short, ec_number: x.ec_number,
          ghs_pictogram_codes: x.ghs_pictogram_codes, signal_word: x.signal_word,
          synonyms: x.synonyms, index_number: x.index_number,
        }))
        for (const row of snap.sdsPages) if (row.cas_number) map.set(row.cas_number, row.slug)
      } catch (e) {
        // Как и прежний молчаливый `break` — пустой список, но причина теперь в консоли.
        console.error('substance-browse: substances index failed to load', e)
      }
      if (cancelled) return
      setAll(data)
      setSdsSlug(map)
      setLoading(false)
    }
    loadAll()
    return () => {
      cancelled = true
    }
  }, [])

  // Fuse.js поиск
  const fuse = useMemo(() => new Fuse(all, {
    keys: ['cas_number', 'iupac_name', 'common_name', 'display_name_short'],
    threshold: 0.3,
    minMatchCharLength: 2,
  }), [all])

  // №149 (s91): одна чистка строки на все острова — полноширинные цифры, тире, подпись «CAS»
  const queryNorm = normalizeSearchQuery(query)

  // Filtering. s130: one list for the rows and the counter (they were two copies of the same code);
  // «GHS02» typed into the search is the pictogram filter; HCl, NaOH, EC and index numbers are exact hits first.
  const typedPictogram = pictogramQuery(queryNorm)
  const localMatched = useMemo(() => {
    let list = typedPictogram
      ? all.filter(s => (s.ghs_pictogram_codes ?? []).includes(typedPictogram))
      : queryNorm.length >= 2
        ? searchRows(all, queryNorm, () => fuse.search(queryNorm).map(r => r.item))
        : all

    if (picFilters.length > 0) {
      list = list.filter(s =>
        picFilters.every(code => (s.ghs_pictogram_codes ?? []).includes(code))
      )
    }

    if (signalFilter) {
      list = list.filter(s => s.signal_word === signalFilter)
    }

    return list
  }, [queryNorm, typedPictogram, picFilters, signalFilter, all, fuse])

  // s150: what the snapshot cannot know — a later CAS number of a group entry, a name in another language — is asked
  // from the server, only when the search box alone narrowed the list to nothing (see remoteLookup.ts).
  const askRemote = !loading && queryNorm.length >= 2 && localMatched.length === 0 && picFilters.length === 0 && !signalFilter
  const remote = useRemoteLookup(queryNorm, askRemote)
  const matched = useMemo(
    () => (askRemote && remote.candidates.length ? rowsForCandidates(all, remote.candidates) : localMatched),
    [askRemote, remote, localMatched, all],
  )
  const foundRemotely = askRemote && matched.length > 0 ? remoteNote(remote.candidates) : null
  const results = useMemo(() => matched.slice(0, 100), [matched])

  // «Искал и не нашёл» (s88, сигнал E): только по строке поиска, без фильтров
  useEffect(() => {
    const typed = query.trim()
    if (loading || queryNorm.length < 2 || picFilters.length > 0 || signalFilter) { cancelSearchMiss('substances'); return }
    // s150: a miss is a miss only after the server has answered too
    if (results.length === 0 && remote.status !== 'pending') logSearchMiss('substances', typed)
    else cancelSearchMiss('substances')
  }, [query, results, loading, picFilters, signalFilter, remote.status])

  const togglePic = (code: string) => {
    setPicFilters(prev =>
      prev.includes(code) ? prev.filter(c => c !== code) : [...prev, code]
    )
  }

  const clearAll = () => {
    setQuery('')
    setPicFilters([])
    setSignalFilter('')
  }

  const total = matched.length

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <div className="text-gray-500 text-sm">Loading substances…</div>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">

      {/* Поиск */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Search by CAS number or substance name
        </label>
        <input
          type="search"
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder="e.g. 67-64-1 or acetone"
          className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-gray-900 shadow-sm focus:border-[#062A78] focus:ring-2 focus:ring-[#062A78]/20 outline-none"
        />
      </div>

      {/* Фасеты: пиктограммы */}
      <div>
        <p className="text-sm font-medium text-gray-700 mb-3">Filter by GHS pictogram</p>
        <div className="flex flex-wrap gap-2">
          {PICTOGRAMS.map(({ code, label }) => (
            <button
              key={code}
              type="button"
              onClick={() => togglePic(code)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border-2 transition-colors ${
                picFilters.includes(code)
                  ? 'bg-[#062A78] text-white border-[#062A78]'
                  : 'bg-white text-gray-700 border-gray-300 hover:border-[#062A78]'
              }`}
            >
              <img
                src={`/pictograms/${code.toLowerCase()}.svg`}
                alt={code}
                className="w-5 h-5"
                onError={e => { (e.target as HTMLImageElement).style.display = 'none' }}
              />
              {code} · {label}
            </button>
          ))}
        </div>
      </div>

      {/* Фасет: сигнальное слово */}
      <div className="flex items-center gap-3">
        <p className="text-sm font-medium text-gray-700">Signal word:</p>
        {['Danger', 'Warning'].map(sw => (
          <button
            key={sw}
            type="button"
            onClick={() => setSignalFilter(prev => prev === sw ? '' : sw)}
            className={`px-4 py-1.5 rounded-full text-xs font-semibold border-2 transition-colors ${
              signalFilter === sw
                ? sw === 'Danger'
                  ? 'bg-rose-600 text-white border-rose-600'
                  : 'bg-amber-500 text-white border-amber-500'
                : 'bg-white text-gray-700 border-gray-300 hover:border-gray-400'
            }`}
          >
            {sw}
          </button>
        ))}
        {(picFilters.length > 0 || signalFilter || query) && (
          <button
            type="button"
            onClick={clearAll}
            className="ml-auto text-xs text-gray-400 hover:text-gray-600 underline"
          >
            Clear all filters
          </button>
        )}
      </div>

      {/* Счётчик */}
      <p className="text-sm text-gray-500">
        {total === 0
          ? remote.status === 'pending' ? 'Looking in the other language versions and in the group entries of Annex VI…' : 'No substances match these filters.'
          : total > 100
          ? `Showing first 100 of ${total} substances`
          : `${total} substance${total === 1 ? '' : 's'}`}
        {foundRemotely && <span> — {foundRemotely}</span>}
      </p>

      {/* Список */}
      {results.length === 0 ? (
        <div className="text-center py-12 text-gray-400 text-sm">
          {isWaterQuery(queryNorm)
            ? 'Water is not a hazardous substance under GHS or CLP, so it has no entry in this reference.'
            : remote.status === 'pending' ? 'Searching…' : 'No substances found. Try different filters.'}
        </div>
      ) : (
        <ul className="divide-y divide-gray-200 border border-gray-200 rounded-xl overflow-hidden bg-white shadow-sm">
          {results.map(r => {
            const name = substanceName(r)
            const slug = sdsSlug.get(r.cas_number)
            // ⚠ Ссылка только туда, где страница есть. Отбор по форме CAS обязан
            // совпадать с getStaticPaths в src/pages/substances/[slug].astro:
            // у 156 записей CAS многосоставный, страницы для них не строятся.
            // ⚠ Остров не попадает в check:seo — здесь битую ссылку поймает только человек.
            const detailHref = slug
              ? `/sds/${slug}/`
              : casShapeOk(r.cas_number)
                ? substanceHref(substanceNameFull(r), r.cas_number)
                : null
            // ⚠ Та же проверка формы, что у detailHref строкой выше. Раньше её
            // здесь не было, хотя комментарий над detailHref прямо говорит зачем
            // она нужна. У записи без годного CAS ссылка ведёт в пустой
            // конструктор — это честно, а адрес с обрезанной склейкой лгал.
            const labelHref = labelMakerHref({ cas: casShapeOk(r.cas_number) ? r.cas_number : null }) + '#build'
            const pics = r.ghs_pictogram_codes ?? []
            // ⚠⚠ Номера ЧЕРЕЗ ПРОВЕРКУ ФОРМЫ. У 156 записей в колонке CAS лежит
            // склейка форм Annex VI, у 189 — то же в EC; строка списка печатала
            // её как есть («CAS 71-41-0[1]584-02-1[2»). Правило одно на весь
            // сайт — src/lib/substanceIdentifiers.ts.
            const casShown = casForDisplay(r.cas_number)
            const ecShown = ecForDisplay(r.ec_number)
            const casEcLine = [casShown && `CAS ${casShown}`, ecShown && `EC ${ecShown}`]
              .filter(Boolean).join(' · ')

            const mainBlock = (
              <>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '8px',
                    minWidth: 0,
                  }}
                >
                  <p
                    style={{
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                      display: 'block',
                      width: '100%',
                      wordBreak: 'normal',
                      overflowWrap: 'normal',
                      minWidth: 0,
                      fontWeight: 600,
                      color: '#062A78',
                      fontSize: '0.875rem',
                      margin: 0,
                      flex: 1,
                    }}
                    title={substanceNameFull(r)}
                  >
                    {name}
                  </p>
                  {!selectMode && (
                    <span style={{ color: '#062A78', fontSize: '0.75rem', fontWeight: 500, flexShrink: 0 }}>
                      {slug ? 'SDS →' : 'Details →'}
                    </span>
                  )}
                </div>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    marginTop: '4px',
                    flexWrap: 'wrap',
                    minWidth: 0,
                  }}
                >
                  <span
                    style={{
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                      display: 'block',
                      width: '100%',
                      wordBreak: 'normal',
                      overflowWrap: 'normal',
                      minWidth: 0,
                      fontSize: '0.75rem',
                      color: '#6b7280',
                    }}
                  >
                    {casEcLine}
                  </span>
                  {r.signal_word && (
                    <span style={{
                      fontSize: '0.75rem',
                      fontWeight: 600,
                      padding: '2px 8px',
                      borderRadius: '9999px',
                      backgroundColor: r.signal_word === 'Danger' ? '#fee2e2' : '#fef3c7',
                      color: r.signal_word === 'Danger' ? '#b91c1c' : '#92400e',
                      flexShrink: 0,
                    }}>
                      {r.signal_word}
                    </span>
                  )}
                  {pics.length > 0 && (
                    <span style={{ fontSize: '0.75rem', color: '#9ca3af' }}>
                      {pics.slice(0, 4).join(' ')}
                    </span>
                  )}
                </div>
              </>
            )

            if (selectMode) {
              return (
                <li key={r.cas_number} style={{ borderBottom: '1px solid #e2e8f0', minWidth: 0, display: 'flex', alignItems: 'stretch' }}>
                  <button
                    type="button"
                    onClick={() => onSelectSubstance!(r.cas_number)}
                    style={{
                      display: 'block',
                      padding: '12px 16px',
                      textDecoration: 'none',
                      minWidth: 0,
                      flex: 1,
                      textAlign: 'left',
                      border: 'none',
                      background: 'white',
                      cursor: 'pointer',
                      font: 'inherit',
                    }}
                  >
                    {mainBlock}
                  </button>
                  {/* ⚠ В режиме выбора эта ссылка открывается В НОВОЙ ВКЛАДКЕ.
                      Иначе она уводит со страницы конструктора, где человек уже
                      настроил размер, поставщика и логотип, — и всё это теряется. */}
                  {detailHref && (
                    <a
                      href={detailHref}
                      target="_blank"
                      rel="noopener"
                      onClick={e => e.stopPropagation()}
                      style={{
                        flexShrink: 0,
                        display: 'flex',
                        alignItems: 'center',
                        padding: '12px 14px',
                        borderLeft: '1px solid #e2e8f0',
                        fontSize: '0.75rem',
                        fontWeight: 600,
                        color: '#64748b',
                        textDecoration: 'none',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {slug ? 'SDS ↗' : 'Page ↗'}
                    </a>
                  )}
                </li>
              )
            }

            return (
              <li key={r.cas_number} style={{ borderBottom: '1px solid #e2e8f0', minWidth: 0, display: 'flex', alignItems: 'stretch' }}>
                <a
                  href={detailHref ?? labelHref}
                  style={{ display: 'block', padding: '12px 16px', textDecoration: 'none', minWidth: 0, flex: 1 }}
                  onClick={(e) => {
                    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0)
                      return
                    e.preventDefault()
                    window.location.assign(detailHref ?? labelHref)
                  }}
                  onKeyDown={(e) => {
                    if (e.key !== 'Enter' && e.key !== ' ') return
                    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
                    e.preventDefault()
                    window.location.assign(detailHref ?? labelHref)
                  }}
                >
                  {mainBlock}
                </a>
                <a
                  href={labelHref}
                  style={{
                    flexShrink: 0,
                    display: 'flex',
                    alignItems: 'center',
                    padding: '12px 14px',
                    borderLeft: '1px solid #e2e8f0',
                    fontSize: '0.75rem',
                    fontWeight: 600,
                    color: '#062A78',
                    textDecoration: 'none',
                  }}
                >
                  Label
                </a>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
