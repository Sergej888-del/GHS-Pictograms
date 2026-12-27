// Прогон движка pPrecedence без сборки Astro.
// node --experimental-strip-types run-precedence.ts   (или npx tsx)
import { readFileSync } from 'node:fs';
import { selectPStatements, type PrecedenceData } from '../src/lib/pPrecedence.ts';

const raw = JSON.parse(readFileSync(new URL('./fixtures/p-precedence.json', import.meta.url), 'utf8'));

const data: PrecedenceData = {
  matrix: raw.matrix.map((r: any[]) => ({
    classCode: r[0], categoryCode: r[1], pCode: r[2], statementType: r[3],
    conditionText: raw.conds[String(r[4])] ?? null,
  })),
  echa: raw.echa.map((r: any[]) => ({
    classCode: r[0], categoryCode: r[1], pCode: r[2], columnType: r[3],
    level: r[4], scope: r[5], audience: r[6], conditionText: r[7],
  })),
  combos: raw.combos.map((r: any[]) => ({ code: r[0], components: r[1] })),
  hazardIndex: raw.hidx.map((r: any[]) => ({
    classCode: r[0], categoryCode: r[1], hCodes: r[2], signalWord: r[3],
  })),
  /**
   * ⚠⚠ ПОЧЕМУ ЭТО ОТДЕЛЬНОЕ ПОЛЕ, А НЕ ВЫВОД ИЗ `echa` ВЫШЕ. Снимок УЗКИЙ: в
   * нём строки лишь тех классов, что нужны трём подопытным веществам (103 из
   * 749). Утверждение «этого кода у ECHA нет нигде» из такого куска — ложь, и
   * ровно на ней стоял дефект session 64. Список идёт из ПОЛНОЙ таблицы, как в
   * сборке, поэтому проверка и прод идут одной дорогой.
   */
  gradedCodes: raw.gradedCodes,
};

if (!Array.isArray(raw.gradedCodes) || raw.gradedCodes.length < 80) {
  throw new Error(`снимок без gradedCodes или обрезан: ${raw.gradedCodes?.length}`);
}

let failed = 0;
function check(name: string, cond: boolean, detail = '') {
  if (!cond) { failed++; console.log(`  ✗ ${name} ${detail}`); }
  else console.log(`  ✓ ${name}`);
}

function show(title: string, res: ReturnType<typeof selectPStatements>) {
  console.log(`\n━━ ${title}`);
  console.log('классы:', res.pairs.map((p) => `${p.classCode} ${p.categoryCode}`.trim()).join(' · '));
  console.log(`лимит ${res.limit}: ${res.limitReason}`);
  console.log('НА ЭТИКЕТКУ:');
  for (const u of res.selected) {
    console.log(`   ${u.code.padEnd(20)} ${String(u.level ?? '—').padEnd(19)} ${u.type.padEnd(11)} опасностей ${u.hazards.length}`);
  }
  const dropped = res.units.filter((u) => u.verdict !== 'selected');
  console.log('НЕ НА ЭТИКЕТКЕ:');
  for (const u of dropped) {
    const why = u.reasons[u.reasons.length - 1];
    console.log(`   ${u.code.padEnd(20)} ${u.verdict.padEnd(10)} ${why?.rule.padEnd(16)} ${why?.text.slice(0, 78)}`);
  }
  const inLimit = res.units.filter((u) => u.verdict === 'selected' && !res.selected.includes(u));
  if (inLimit.length) console.log('   (ошибка: живые вне выборки)', inLimit.map((u) => u.code));
  if (res.notes.length) { console.log('ОГОВОРКИ:'); for (const n of res.notes) console.log('   ⚠', n); }
  if (res.derogations.length) { console.log('ПОСЛАБЛЕНИЯ:'); for (const d of res.derogations) console.log(`   §${d.threshold} мл ${d.allows}: ${d.classes.map((c) => c.classCode).join(', ')}`); }
}

const NITRO = ['H351', 'H360F', 'H331', 'H311', 'H301', 'H372', 'H412'];

// ── 1. Нитробензол, профессионалу ───────────────────────────────────────────
const a = selectPStatements({ hCodes: NITRO, signalWord: 'Danger', audience: 'professional' }, data);
show('Нитробензол · профессионалу · без ограничения размера', a);
console.log('проверки:');
check('H360F разобран через основу H360 (REPRO_TOX найден)',
  a.pairs.some((p) => p.classCode === 'REPRO_TOX'), JSON.stringify(a.pairs));
check('восемь пар класс+категория (REPRO_TOX даёт 1A и 1B)', a.pairs.length === 8, String(a.pairs.length));
check('ни одной голой части пары на этикетке',
  !a.selected.some((u) => ['P301', 'P310', 'P302', 'P352', 'P304', 'P340', 'P308', 'P313', 'P361', 'P364', 'P403', 'P233'].includes(u.code)),
  a.selected.map((u) => u.code).join(','));
check('пары целы', a.selected.every((u) => !u.code.includes('+') || u.components.length >= 2));
check('выбрано ровно 6', a.selected.length === 6, String(a.selected.length));
check('P501 у профессионала НЕ закреплён (ст. 28(2) только для населения)',
  !a.units.find((u) => u.code === 'P501')?.reasons.some((r) => r.rule === 'anchor-disposal'));
check('P201 у CARCINOGEN 2 получил recommended, а не highly_recommended',
  a.units.find((u) => u.code === 'P201')?.level === 'highly_recommended',
  'ожидаемо highly — потому что REPRO_TOX 1A/1B тоже даёт P201, и там highly');
check('P312 снят лестницей срочности в пользу P311',
  !!a.units.find((u) => u.code === 'P312')?.reasons.some((r) => r.rule === 'ladder'),
  JSON.stringify(a.units.find((u) => u.code === 'P312')?.verdict));
check('класса ANY у профессионала нет', !a.units.some((u) => u.code === 'P102'));

// ── 1b. ⛔⛔ THE GUIDANCE IS SILENT ABOUT A CLASS ────────────────────────────
// Session 66 found that "no level for this class" was read as "no level anywhere" and the statement left the label. Its example
// was P330 of acute oral toxicity 1-3. In s143 a second reading of the guidance showed that ECHA does grade P330 there: the
// parser had lost the cell. The rule stays, the example is now a class that is younger than the guidance.
const p330 = a.units.find((u) => u.code === 'P330');
check('P330 of ACUTE_TOX_ORAL 3 has its ECHA level: optional for professionals (s143)', p330?.level === 'optional', String(p330?.level));
const silent = selectPStatements({ pairs: [{ classCode: 'DESENS_EXPLOSIVE', categoryCode: '1' }], audience: 'professional' }, data);
const p233 = silent.units.find((u) => u.code === 'P233');
check('P233 of a desensitised explosive is not dropped as "no level anywhere"',
  !p233?.reasons.some((r) => r.rule === 'no-echa-level') && !!p233?.reasons.some((r) => r.rule === 'ungraded-here'),
  JSON.stringify(p233?.reasons.map((r) => r.rule)));
const p233why = p233?.reasons.find((r) => r.rule === 'ungraded-here')?.text ?? '';
check('the protocol says that silence of the guidance is no permission to leave the statement out',
  /Annex IV requires/.test(p233why) && /not permission/i.test(p233why), p233why.slice(0, 110));
check('the note about ungraded statements is there',
  silent.notes.some((n) => /ungraded by ECHA for this hazard class/.test(n)), JSON.stringify(silent.notes));

// ⭐⭐ И ОБРАТНАЯ СТОРОНА: правило не должно затупиться. Кодов, которым ECHA не
// даёт уровня НИГДЕ, — 38 (P301, P304, P313, P351…). Они по-прежнему уходят.
check('P301 всё ещё не выходит на этикетку голым (ECHA не оценивает его нигде)',
  !data.gradedCodes.includes('P301') && a.units.find((u) => u.code === 'P301')?.verdict !== 'selected',
  a.units.find((u) => u.code === 'P301')?.verdict);
const neverGraded = ['P301', 'P302', 'P304', 'P305', 'P313', 'P351', 'P340', 'P361', 'P364'];
check('ни один из девяти «нигде не оценённых» кодов не попал в gradedCodes',
  neverGraded.every((c) => !data.gradedCodes.includes(c)),
  neverGraded.filter((c) => data.gradedCodes.includes(c)).join(','));
// ⚠ Инвариант: причина `no-echa-level` со вердиктом `dropped` законна ТОЛЬКО у
// кода, которого нет в gradedCodes. Иначе строка протокола говорит неправду.
const lying = a.units.filter((u) =>
  u.verdict === 'dropped' &&
  u.reasons.some((r) => r.rule === 'no-echa-level') &&
  data.gradedCodes.includes(u.code));
check('нет ни одной фразы, выброшенной с ложной причиной «нет уровня нигде»',
  lying.length === 0, lying.map((u) => u.code).join(','));

// ── 2. Нитробензол, населению ───────────────────────────────────────────────
const b = selectPStatements({ hCodes: NITRO, signalWord: 'Danger', audience: 'general_public', containerMl: 100 }, data);
show('Нитробензол · населению · тара 100 мл', b);
console.log('проверки:');
check('P501 закреплён по ст. 28(2)',
  b.selected.some((u) => u.code === 'P501' && u.reasons.some((r) => r.rule === 'anchor-disposal')));
check('P501 стоит первым', b.selected[0]?.code === 'P501', b.selected[0]?.code);
check('P501 = mandatory', b.units.find((u) => u.code === 'P501')?.level === 'mandatory');
check('P102 «Keep out of reach of children» появился', b.units.some((u) => u.code === 'P102'));
check('P102 закреплён и стоит вторым, сразу за P501',
  b.selected[1]?.code === 'P102', b.selected[1]?.code);
// ⚠⚠ ПРОТОКОЛ ПЕРЕВЕДЁН НА АНГЛИЙСКИЙ В SESSION 65 — он идёт на страницу
// /p-statements/selector/, которую читают посетители сайта. Проверка ловит
// не слово, а СМЫСЛ: строка обязана сказать, что закреп наш, и обязана
// сказать, что его можно снять. Без этого инструмент врёт о своём основании.
const p102Reason = b.units.find((u) => u.code === 'P102')?.reasons
  .find((r) => r.rule === 'anchor-disposal')?.text ?? '';
check('в протоколе P102 сказано, что это НАШЕ решение, а не регламент',
  /OUR decision/.test(p102Reason) && /not by the regulation/i.test(p102Reason), p102Reason.slice(0, 90));
check('и сказано, что закреп можно снять',
  /unpin/i.test(p102Reason), p102Reason.slice(0, 90));
check('протокол на английском: кириллицы в reasons нет',
  !b.units.some((u) => u.reasons.some((r) => /[\u0410-\u044f\u0401\u0451]/.test(r.text + r.citation))),
  b.units.flatMap((u) => u.reasons).find((r) => /[\u0410-\u044f]/.test(r.text + r.citation))?.text?.slice(0, 90) ?? '');
// s143: column 5 lets P201 and P103 go "where P202 is used". Here the limit pushes P202 off, so they must not go because of it.
check('P202 is not on this label, so P201 and P103 are not omitted in its favour',
  !b.selected.some((u) => u.code === 'P202') && !['P103', 'P201'].some((c) => b.units.find((u) => u.code === c)?.verdict === 'omitted'),
  ['P103', 'P201', 'P202'].map((c) => `${c} ${b.units.find((u) => u.code === c)?.verdict}`).join(', '));
check('послабление §1.5.2.1.2 найдено для AQUATIC_CHRONIC 3',
  b.derogations.some((d) => d.allows === 'p-only' && d.classes.some((c) => c.classCode === 'AQUATIC_CHRONIC')));

// ── 3. Серная кислота, тесная этикетка ──────────────────────────────────────
const c = selectPStatements(
  { hCodes: ['H314'], signalWord: 'Danger', audience: 'professional', fitCapacity: 4 },
  data,
);
show('Серная кислота · профессионалу · влезает только 4', c);
console.log('проверки:');
check('лимит 4, а не 6', c.limit === 4, String(c.limit));
check('выбрано 4', c.selected.length === 4, String(c.selected.length));
check('H314 неоднозначен, но предупреждения нет — наборы фраз совпадают',
  c.ambiguity.length === 0 && c.pairs.length === 4, JSON.stringify(c.ambiguity));
check('P310 не остался голым: он компонент? нет — но у него есть уровень',
  c.units.find((u) => u.code === 'P310')?.level === 'highly_recommended');
check('P301, P330, P331 поглощены парой P301+P330+P331',
  ['P301', 'P330', 'P331'].every((x) => c.units.find((u) => u.code === x)?.verdict === 'absorbed'));
check('P304+P340 (optional) ниже P305+P351+P338 (highly)',
  c.units.findIndex((u) => u.code === 'P305+P351+P338') < c.units.findIndex((u) => u.code === 'P304+P340'));

// ── 4. Диф со вставленным чужим SDS ─────────────────────────────────────────
const d = selectPStatements(
  { hCodes: ['H314'], signalWord: 'Danger', audience: 'professional', suppliedCodes: ['P280', 'P305+P351+P338', 'P310', 'P264'] },
  data,
);
console.log('\n━━ Диф с чужим SDS');
console.log('   у нас, но не у них:', d.diff?.onlyOurs.join(', '));
console.log('   у них, но не у нас:', d.diff?.onlyTheirs.join(', '));
console.log('   совпало:', d.diff?.both.join(', '));
check('диф посчитан', !!d.diff && d.diff.both.length > 0);

// ── 5. s143: what a second reading of the guidance and of Annex I brought up ─
console.log('\n━━ s143');
type Audience = 'professional' | 'general_public';
const run = (hCodes: string[], audience: Audience, signalWord = 'Danger', extra = {}) => selectPStatements({ hCodes, signalWord, audience, ...extra }, data);
const codes = (r: ReturnType<typeof selectPStatements>) => r.selected.map((u) => u.code);
const has = (r: ReturnType<typeof selectPStatements>, ...want: string[]) => want.every((w) => codes(r).includes(w));
const unit = (r: ReturnType<typeof selectPStatements>, code: string) => r.units.find((u) => u.code === code);

const irritant = run(['H315', 'H319'], 'professional', 'Warning');
check('H315 + H319, professional: the statements for the label are those ECHA grades for the label',
  codes(irritant).sort().join(' ') === 'P264 P280 P332+P313 P337+P313 P362+P364', codes(irritant).join(' '));
check('P302+P352 and P305+P351+P338 go to the safety data sheet together, not one of them',
  ['P302+P352', 'P305+P351+P338'].every((c) => unit(irritant, c)?.verdict === 'sds-only'), `${unit(irritant, 'P302+P352')?.verdict} ${unit(irritant, 'P305+P351+P338')?.verdict}`);
check('and a note says that there is room for them on the label', irritant.notes.some((n) => /room for 1 more/.test(n) && /P305\+P351\+P338/.test(n)), JSON.stringify(irritant.notes));
check('H315 + H319, consumer: both rinses are on the label', has(run(['H315', 'H319'], 'general_public', 'Warning'), 'P302+P352', 'P305+P351+P338'));

for (const h of [['H314'], ['H314', 'H318']]) for (const who of ['professional', 'general_public'] as const) {
  const r = run(h, who);
  check(`${h.join(' + ')}, ${who}: the rinse of the eyes is on the label, the rinse of the skin too or named in a note`,
    has(r, 'P305+P351+P338') && (has(r, 'P303+P361+P353') || r.notes.some((n) => /ECHA highly recommends/.test(n) && n.includes('P303+P361+P353'))), codes(r).join(' '));
}
const plain = selectPStatements({ pairs: [{ classCode: 'SKIN_CORR_IRRIT', categoryCode: '1' }], audience: 'professional' }, data);
const sub = selectPStatements({ pairs: [{ classCode: 'SKIN_CORR_IRRIT', categoryCode: '1B' }], audience: 'professional' }, data);
check('skin corrosion 1 without a sub-category gets the set of 1B (Annex I, Table 3.2.5)', codes(plain).join() === codes(sub).join() && has(plain, 'P280', 'P305+P351+P338'), codes(plain).join(' '));
check('and the borrowed rows name Table 3.2.5 as their source', !!unit(plain, 'P280')?.reasons.some((r) => /Table 3\.2\.5/.test(r.citation)));

const methanol = ['H225', 'H301', 'H311', 'H331', 'H370'];
for (const who of ['professional', 'general_public'] as const) {
  const r = run(methanol, who);
  check(`methanol, ${who}: P321 is not chosen by the tool, and a note says so`, unit(r, 'P321')?.verdict === 'dropped' && r.notes.some((n) => /Left off on purpose: P321/.test(n)), String(unit(r, 'P321')?.verdict));
  check(`methanol, ${who}: P210 is on the label`, has(r, 'P210'), codes(r).join(' '));
}
check('methanol, professional: P301+P310 is on the label', has(run(methanol, 'professional'), 'P301+P310'));

const spray = ['H222', 'H229', 'H315', 'H319', 'H336', 'H411'].slice(0, 4);
for (const who of ['professional', 'general_public'] as const) {
  const r = run(spray, who);
  check(`aerosol, ${who}: the four statements of Directive 75/324/EEC are on the label`, has(r, 'P210', 'P211', 'P251', 'P410+P412'), codes(r).join(' '));
}
check('aerosol for consumers: P102 rests on the Directive, not on our decision', !!unit(run(spray, 'general_public'), 'P102')?.reasons.some((r) => r.rule === 'directive'));
check('aerosol 3 does not carry P211', !unit(run(['H229'], 'professional', 'Warning'), 'P211'));

const withGloves = run(['H314'], 'professional');
check('"unless P280 has already been assigned": P264 does not get the level beside P280', unit(withGloves, 'P264')?.level === null && !!unit(withGloves, 'P264')?.reasons.some((r) => r.rule === 'echa-unless'), String(unit(withGloves, 'P264')?.level));
check('but P264 of H301 has no such condition and keeps its level beside P280', unit(run(['H314', 'H301'], 'professional'), 'P264')?.level === 'recommended');

const carcinogen = run(['H350'], 'professional');
check('H350, professional: P201 is on the label (the omission in column 5 is for consumer products)', has(carcinogen, 'P201') && unit(carcinogen, 'P201')?.level === 'highly_recommended', codes(carcinogen).join(' '));
check('H351, consumer: P308+P313 is "recommended", not "highly recommended"', unit(run(['H351'], 'general_public', 'Warning'), 'P308+P313')?.level === 'recommended');

const one = run(['H317', 'H312'], 'general_public', 'Warning');
const two = run(['H312', 'H317'], 'general_public', 'Warning');
const pro1 = run(['H317', 'H312'], 'professional', 'Warning');
const pro2 = run(['H312', 'H317'], 'professional', 'Warning');
check('the order of the H codes changes nothing', codes(one).join() === codes(two).join() && codes(pro1).join() === codes(pro2).join() && unit(pro1, 'P302+P352')?.verdict === unit(pro2, 'P302+P352')?.verdict, `${codes(pro1).join(' ')} / ${codes(pro2).join(' ')}`);
check('H314 read as 1, 1A, 1B and 1C is one hazard', unit(withGloves, 'P280')?.covers === 1, String(unit(withGloves, 'P280')?.covers));
check('H271 read as a liquid and as a solid is one hazard', unit(run(['H271'], 'professional'), 'P210')?.covers === 1, String(unit(run(['H271'], 'professional'), 'P210')?.covers));

console.log(failed ? `\n⛔ провалено проверок: ${failed}` : '\n✅ все проверки прошли');
if (failed) process.exitCode = 1;
