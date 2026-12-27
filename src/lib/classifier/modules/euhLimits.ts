// src/lib/classifier/modules/euhLimits.ts
// EUH031 и EUH032: газ при контакте с кислотами (Annex II 1.2.2 и 1.2.3), s143.
//
// ⭐⭐⭐ ДВА РАЗНЫХ ОТВЕТА, И ИХ НЕЛЬЗЯ СМЕШИВАТЬ:
//   • у четырёх записей Annex VI фраза стоит В КОЛОНКЕ ПРЕДЕЛОВ («EUH031: C ≥ 5 %» у гипохлорита
//     натрия). Это готовое правило для смеси: предел достигнут, значит фраза идёт на этикетку;
//   • у остальных (метабисульфит натрия, азид натрия, фосфиды) фраза стоит без предела. Для смеси
//     CLP расчёта не даёт: Annex II спрашивает, выделяет ли газ САМА СМЕСЬ. Здесь движок фразу не
//     ставит и не молчит, а говорит, что решать надо по химии или испытанием.
//
// До s143 строки «EUH031: C ≥ 5 %» терялись: `sclFor` ищет класс опасности, а у этой строки его нет.
// ⛔ Чисел в файле нет, пределы приходят с компонентом. Строки для человека по-английски.

import type { NormalizedComponent, SclRow, Supplemental } from '../types.ts';

const STATEMENTS = [
  {
    code: 'EUH031', section: 'Annex II 1.2.2', text: 'Contact with acids liberates toxic gas.',
    raw: 'For substances and mixtures which react with acids to evolve gases classified for acute toxicity in category 3 in dangerous amounts, such as sodium hypochlorite, barium polysulphide.',
  },
  {
    code: 'EUH032', section: 'Annex II 1.2.3', text: 'Contact with acids liberates very toxic gas.',
    raw: 'For substances and mixtures which react with acids to evolve gases classified for acute toxicity in category 1 or 2 in dangerous amounts, such as salts of hydrogen cyanide, sodium azide.',
  },
] as const;

const pct = (n: number): string => Number(n.toPrecision(4)).toString();

export function acidGasStatements(components: NormalizedComponent[]): Supplemental[] {
  const out: Supplemental[] = [];
  const live = components.filter((c) => c.conc > 0);

  for (const s of STATEMENTS) {
    const reached: { c: NormalizedComponent; row: SclRow; ruleKey: string }[] = [];
    const open: NormalizedComponent[] = [];
    for (const c of live) {
      const rows = (c.input.scl ?? []).map((row, i) => ({ row, ruleKey: `SCL:${c.input.indexNumber ?? c.id}:${i + 1}` }))
        .filter(({ row }) => row.hCode === s.code && row.limitLow != null);
      const hit = rows.find(({ row }) => c.conc >= row.limitLow! && (row.limitHigh == null || c.conc < row.limitHigh));
      if (hit) reached.push({ c, ...hit });
      else if (!rows.length && (c.input.euhCodes ?? []).includes(s.code)) open.push(c);
    }

    if (reached.length) {
      out.push({
        kind: 'EUH', code: s.code,
        text: `${s.text} — ${reached.map(({ c, row }) => `${c.name} is present at ${pct(c.conc)} %, at or above ${pct(row.limitLow!)} %, the limit that Annex VI sets for this statement`).join('; ')}. It goes on the label as supplemental information (CLP Article 25(1)).`,
        ruleKey: reached[0]!.ruleKey,
        raw: reached.map(({ row }) => row.raw).join('; '),
        componentIds: reached.map(({ c }) => c.id),
      });
    } else if (open.length) {
      const one = open.length === 1;
      out.push({
        kind: 'NOTE', code: null,
        text: `${s.code} (${s.text.slice(0, -1)}) is left open: ${open.map((c) => `${c.name} ${pct(c.conc)} %`).join(', ')} carr${one ? 'ies' : 'y'} it in Annex VI without a concentration limit, and CLP has no calculation for mixtures. The statement is required if the mixture itself gives off such a gas with acids in dangerous amounts (${s.section}): decide it from the chemistry or a test.`,
        ruleKey: null,
        raw: s.raw,
        componentIds: open.map((c) => c.id),
      });
    }
  }
  return out;
}
