import type { Lang } from '@/content/cv'
import { ITEMS, LANES, TICKS, monthLabel } from '../data/heroGraph'
import { laneX, monthDepth, projectGround, unproject } from '../hero3d/field'
import type { FieldLayout } from '../hero3d/field'
import { FIGURE_SPOTS } from '../hero3d/figures'

type Box = [left: number, top: number, right: number, bottom: number]

/** Tamanho de quem está sentado, em alturas de estaca */
const BIGGEST = 2.5
const SMALLEST = 1.3
/** Proporção do desenho: viewBox 260 × 220, com o chão em 203 */
const RATIO = 260 / 220
const FEET = 203 / 220

const hits = (a: Box, b: Box) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1]

/** O maior lugar vago do campo: longe das estacas, dos nomes e das datas. */
export function findSeat(l: FieldLayout, lang: Lang): { left: number; top: number; width: number } | null {
  const taken: Box[] = []
  const label = (text: string, size: number) => text.length * size * 0.56 + 14
  ITEMS.forEach((item, i) => {
    const s = l.spots[i]
    const [x, y] = projectGround(l, s.x, s.d)
    const h = (l.pole * l.f) / s.d
    const half = label(l.w < 1360 ? item.short : item.label, 14) / 2
    taken.push([x - half, y - h - 34, x + half, y - h - 6], [x - 10, y - h - 8, x + 10, y + 6])
  })
  TICKS.forEach((m) => {
    const [x, y] = projectGround(l, laneX(l, 0), monthDepth(l, m + 0.5))
    const right = Math.max(x - 4, l.small ? 82 : 98)
    taken.push([right - label(monthLabel(m, lang), 13), y - 12, right, y + 12])
  })
  LANES.forEach((lane) => {
    const [x, y] = projectGround(l, laneX(l, (lane.from + lane.to) / 2), l.dEnd)
    const half = label(lane.label[lang], 15) / 2
    taken.push([x - half, y - 6, x + half, y + 28])
  })
  Object.values(FIGURE_SPOTS).forEach((f) => {
    const d = monthDepth(l, f.month)
    const [x, y] = projectGround(l, laneX(l, f.lane), d)
    const h = (l.pole * l.f) / d
    taken.push([x - h * 0.4, y - h * 1.3, x + h * 0.4, y + 6])
  })

  let best: { left: number; top: number; width: number } | null = null
  let bestScore = 0
  const floor = projectGround(l, 0, l.dEnd)[1] + 14
  for (let y = l.horizon + (floor - l.horizon) * 0.4; y <= floor; y += 8) {
    for (let x = 40; x <= l.w - 40; x += 8) {
      const { d } = unproject(l, x, y)
      const stake = (l.pole * l.f) / d
      for (let k = BIGGEST; k >= SMALLEST; k -= 0.15) {
        const h = stake * k
        const w = h * RATIO
        /* O corpo ocupa menos que o quadro do desenho */
        const body: Box = [x - w * 0.3, y - h * 0.74, x + w * 0.33, y + h * 0.03]
        if (body[0] < 6 || body[2] > l.w - 6 || taken.some((b) => hits(body, b))) continue
        /* Na dúvida, mais perto e mais para o canto */
        const score = h * (1 + Math.abs(x / l.w - 0.5) * 0.25)
        if (score > bestScore) {
          bestScore = score
          best = { left: x - w / 2, top: y - h * FEET, width: w }
        }
        break
      }
    }
  }
  return best
}
