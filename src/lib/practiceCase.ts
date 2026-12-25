// src/lib/practiceCase.ts (s140): the practice case for consultants who want requests from customers.
//
// A mixture with new numbers for every attempt, and a draft with some wrong lines. The number of the case (seed) is all that
// is needed to build it again, so nothing about the answer is stored or sent.
// ⛔ Server only: functions/api/consultant-profile.ts and the guard. Never import it in src/components or src/pages, or the
//    answers travel to the browser (check:dist `consultant-profiles` looks for them in the bundles).
//
// The calculation is the same in the UN GHS (3.1.3.6), EU and GB CLP (Annex I, 3.1.3.6) and US HazCom (Appendix A, A.1.3.6):
//   (100 - unknown) / ATE = sum of share / ATE of the ingredient, «unknown» only above 10 %.
// Label elements of acute oral toxicity: category 3 = Danger, skull and crossbones, Toxic if swallowed;
// category 4 = Warning, exclamation mark, Harmful if swallowed. The section numbers of a data sheet are the same as well.
// ⭐ check:dist compares some hundred cases with src/lib/ate.ts, the engine of the public calculator.

export interface CaseIngredient { name: string; share: number; data: string; ld50?: number; category?: 4; unknown?: true }
export interface CaseAnswer { ate: number; category: number; wrong: number[] }
export interface PracticeCase { no: number; ingredients: CaseIngredient[]; lines: string[] }
/** What the browser gets: no numbers that are not printed anyway. */
export interface PublicCase { no: number; ingredients: { name: string; share: number; data: string }[]; lines: string[] }

const CAT4_ESTIMATE = 500

function random(seed: number): () => number {
  let a = Math.imul(seed ^ 0x9e3779b9, 0x85ebca6b) >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const HEADINGS: readonly [string, string][] = [
  ['Section 4: First-aid measures', 'Section 4: Fire-fighting measures'],
  ['Section 8: Exposure controls and personal protection', 'Section 8: Handling and storage'],
  ['Section 10: Stability and reactivity', 'Section 10: Toxicological information'],
  ['Section 14: Transport information', 'Section 14: Disposal considerations'],
]

export function buildCase(no: number): { case: PracticeCase; answer: CaseAnswer } {
  const next = random(no)
  const int = (from: number, to: number) => from + Math.floor(next() * (to - from + 1))
  const target = int(3, 4)
  const withUnknown = next() < 0.6
  let ingredients: CaseIngredient[] = []
  let ate = 0
  // Draw again until the result is clearly inside the category: no case may hang on a rounding.
  for (let i = 0; i < 500; i++) {
    const ld50 = int(6, 28) * 10
    const a = int(target === 3 ? 12 : 4, target === 3 ? 28 : 14)
    const b = int(10, 30)
    const u = withUnknown ? int(12, 25) : 0
    ingredients = [
      { name: 'Ingredient A', share: a, data: `LD50 (oral, rat) ${ld50} mg/kg`, ld50 },
      { name: 'Ingredient B', share: b, data: 'Acute toxicity (oral), category 4. The supplier gives no LD50.', category: 4 },
      ...(u ? [{ name: 'Ingredient C', share: u, data: 'No data on acute toxicity', unknown: true as const }] : []),
      { name: u ? 'Ingredient D' : 'Ingredient C', share: 100 - a - b - u, data: 'Tested: LD50 (oral, rat) above 2000 mg/kg, not classified' },
    ]
    ate = (100 - u) / (a / ld50 + b / CAT4_ESTIMATE)
    const inside = target === 3 ? ate > 55 && ate < 275 : ate > 330 && ate < 1900
    if (inside) break
  }
  const category = target
  const cat3 = category === 3
  const label: [string, string][] = [
    [`Signal word: ${cat3 ? 'Danger' : 'Warning'}`, `Signal word: ${cat3 ? 'Warning' : 'Danger'}`],
    [`Pictogram: ${cat3 ? 'skull and crossbones' : 'exclamation mark'}`, `Pictogram: ${cat3 ? 'exclamation mark' : 'skull and crossbones'}`],
    [`Hazard statement: ${cat3 ? 'Toxic if swallowed' : 'Harmful if swallowed'}`, `Hazard statement: ${cat3 ? 'Harmful if swallowed' : 'Toxic if swallowed'}`],
  ]
  const skip = int(0, HEADINGS.length - 1)
  const other: [string, string][] = [
    ['Precautionary statement: Wash hands thoroughly after handling', 'Precautionary statement: Keep away from heat, sparks and open flames'],
    ...HEADINGS.filter((_, i) => i !== skip),
  ]
  const pairs = [...label, ...other]
  // One or two wrong lines of the label, one or two of the rest.
  const pick = (from: number, size: number, count: number): number[] => {
    const pool = Array.from({ length: size }, (_, i) => from + i)
    return Array.from({ length: count }, () => pool.splice(int(0, pool.length - 1), 1)[0]!)
  }
  const wrong = [...pick(0, label.length, int(1, 2)), ...pick(label.length, other.length, int(1, 2))].sort((x, y) => x - y)
  return {
    case: { no, ingredients, lines: pairs.map(([right, bad], i) => (wrong.includes(i) ? bad : right)) },
    answer: { ate, category, wrong },
  }
}

export function publicCase(no: number): PublicCase {
  const c = buildCase(no).case
  return { no: c.no, ingredients: c.ingredients.map(({ name, share, data }) => ({ name, share, data })), lines: c.lines }
}

/** The case of one attempt of one profile: the same after a reload, new after every answer. */
export const caseNo = (profileId: number, attempt: number): number => profileId * 10 + attempt

export type CasePart = 'ate' | 'category' | 'lines'
/** The parts that are not right. An empty list = solved. The estimate may differ by 2 %. */
export function checkCase(no: number, reply: { ate: unknown; category: unknown; wrong: unknown }): CasePart[] {
  const { answer } = buildCase(no)
  const bad: CasePart[] = []
  const ate = typeof reply.ate === 'number' ? reply.ate : Number(String(reply.ate ?? '').replace(',', '.').trim() || NaN)
  if (!(Math.abs(ate - answer.ate) <= answer.ate * 0.02)) bad.push('ate')
  if (Number(reply.category) !== answer.category) bad.push('category')
  const lines = Array.isArray(reply.wrong) ? [...new Set(reply.wrong.map(Number))].sort((x, y) => x - y) : []
  if (lines.join() !== answer.wrong.join()) bad.push('lines')
  return bad
}
