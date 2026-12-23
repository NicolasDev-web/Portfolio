import { achievements, experience, projects } from '@/content/cv'
import type { Lang } from '@/content/cv'

/* ============================================================
   GRAFO DO TOPO — dados.
   Um eixo é o tempo (mês de início); o outro são três faixas.
   `spread` só afasta itens do mesmo mês dentro da faixa: não é medida.
   ============================================================ */

export type LaneId = 'work' | 'projects' | 'achievements'

export interface Lane {
  id: LaneId
  label: Record<Lang, string>
  /** Um item da faixa, para o nome acessível do link. */
  one: Record<Lang, string>
  href: string
  /** Começo e fim da faixa, em fração da largura do campo. */
  from: number
  to: number
}

export const LANES: Lane[] = [
  { id: 'work', label: { pt: 'Trabalho', en: 'Work' }, one: { pt: 'trabalho', en: 'work' }, href: '#experience', from: 0, to: 0.3 },
  { id: 'projects', label: { pt: 'Projetos', en: 'Projects' }, one: { pt: 'projeto', en: 'project' }, href: '#projects', from: 0.3, to: 0.72 },
  { id: 'achievements', label: { pt: 'Conquistas', en: 'Achievements' }, one: { pt: 'conquista', en: 'achievement' }, href: '#achievements', from: 0.72, to: 1 },
]

/** Mês 0 do campo. */
const START = { year: 2025, month: 8 }
/** Ago/2025 a dez/2026, inclusive. */
export const MONTH_COUNT = 17

const MONTHS: Record<Lang, string[]> = {
  pt: ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'],
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
}

export function monthLabel(index: number, lang: Lang): string {
  const m = START.month - 1 + Math.min(MONTH_COUNT - 1, Math.max(0, Math.floor(index)))
  return `${MONTHS[lang][m % 12]} ${START.year + Math.floor(m / 12)}`
}

const at = (year: number, month: number) => (year - START.year) * 12 + month - START.month

/** Meses com nome na beira do campo. */
export const TICKS = [at(2025, 8), at(2026, 1), at(2026, 7), at(2026, 12)]

export interface FieldItem {
  id: string
  lane: LaneId
  /** Meses desde ago/2025. */
  month: number
  spread: number
  label: string
  short: string
  tags: readonly string[]
}

/** As tags vêm do cv.ts; se o id mudar lá, o item fica sem ligação. */
const tagsOf = (id: string): readonly string[] => {
  const entry = [...experience, ...projects].find((e) => e.id === id)
  return entry?.tags ?? achievements.find((a) => a.id === id)?.tags.pt ?? []
}

const item = (id: string, lane: LaneId, month: number, spread: number, label: string, short = label): FieldItem =>
  ({ id, lane, month, spread, label, short, tags: tagsOf(id) })

export const ITEMS: FieldItem[] = [
  item('stronghold', 'work', at(2025, 8), -0.12, 'Stronghold'),
  item('accord', 'work', at(2026, 3), -0.1, 'Accord'),
  item('mrv', 'work', at(2026, 5), 0.7, 'MRV&CO'),
  item('databricks', 'achievements', at(2026, 5), 0, 'Databricks'),
  item('google-ambassador', 'achievements', at(2026, 8), 0.3, 'Google'),
  item('aspire-leaders', 'achievements', at(2026, 9), -0.46, 'Aspire'),
  item('bairros-de-fortaleza', 'projects', at(2026, 10), 0.48, 'Bairros de Fortaleza', 'Bairros'),
  item('gohacks', 'achievements', at(2026, 11), 0.6, 'GoHacks'),
  item('agiliza-ai', 'projects', at(2026, 11), 0.02, 'Agiliza AI'),
  item('pergunte-a-reforma', 'projects', at(2026, 11), -0.76, 'Pergunte à Reforma', 'Reforma'),
  item('rastro', 'projects', at(2026, 11), 0.84, 'Rastro'),
  item('pix-brasil', 'projects', at(2026, 12), -0.3, 'Pix'),
]

export interface FieldLink {
  a: number
  b: number
  shared: string[]
}

/** Pares com ao menos uma tecnologia em comum. */
export const LINKS: FieldLink[] = ITEMS.flatMap((p, a) =>
  ITEMS.slice(a + 1).flatMap((q, k) => {
    const shared = p.tags.filter((t) => q.tags.includes(t))
    return shared.length ? [{ a, b: a + 1 + k, shared }] : []
  }),
)
