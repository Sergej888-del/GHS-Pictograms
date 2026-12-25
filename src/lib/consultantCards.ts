// src/lib/consultantCards.ts (s140): the published cards that consultants have filled in, read once per build.
//
// The anonymous key reads rows with status = 'published' only (policy in scripts/sql/156-consultant-profiles.sql).
import { supabase } from './supabase'
import { must } from './mustQuery'
import { CARD_COLS, orderCards, type ConsultantCardData } from './consultantProfile'

let cache: Promise<ConsultantCardData[]> | null = null
export function loadConsultantCards(): Promise<ConsultantCardData[]> {
  return (cache ??= (async () => {
    const rows = must(
      'consultant_profiles for /directory/independent-consultants/',
      await supabase.from('consultant_profiles').select(CARD_COLS).eq('status', 'published').order('id').range(0, 999),
    ) as unknown as ConsultantCardData[]
    if (rows.length >= 1000) throw new Error('build: consultant_profiles reached 1000 rows, page through them')
    return orderCards(rows)
  })())
}
