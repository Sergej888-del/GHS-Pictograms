// src/lib/classifier/modules/euhLimits.ts
// EUH031 and EUH032: gas in contact with acids (Annex II 1.2.2 and 1.2.3), s143.
//
// Two different answers that must not be mixed up:
//   - four entries of Annex VI carry the statement in the column of LIMITS ("EUH031: C >= 5 %" of sodium hypochlorite). That is
//     a ready rule for a mixture: the limit is reached, so the statement goes on the label;
//   - the others (sodium metabisulphite, sodium azide, phosphides) carry it without a limit. CLP has no calculation for a mixture
//     then: Annex II asks whether the MIXTURE gives off the gas. The engine does not print the statement and does not keep quiet
//     either, it says that the chemistry or a test decides.
//
// Before s143 the rows "EUH031: C >= 5 %" were lost: `sclFor` looks for a hazard class, and such a row has none.
// No numbers in this file: the limits come with the ingredient.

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
