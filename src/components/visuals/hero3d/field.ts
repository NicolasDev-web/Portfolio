import { ITEMS, LANES, MONTH_COUNT, monthLabel } from '../data/heroGraph'
import type { Lang } from '@/content/cv'

/* ============================================================
   CAMPO — a geometria do topo, sem three.js.

   A mesma conta posiciona o fundo em CSS/SVG, o grafo 2D, os rótulos
   em HTML e a câmera 3D. Por isso a cena 3D entra por cima do fundo
   sem nada mudar de lugar.

   Câmera na origem, olhando para -Z, sem inclinação (as letras ficam de
   frente, como no pôster). `d` é a distância até a câmera; o chão é uma
   encosta que desce da crista (d = D) até quem olha.
   ============================================================ */

/** Pixels por unidade do mundo na crista do campo. */
export const PX = 100

/** Avanço de cada letra da Campo Display, em unidades da fonte (2000/em). */
const ADVANCE: Record<string, number> = { D: 1272, A: 1315, O: 1279, S: 1002, T: 1139 }
export const FONT_CAP = 1500
export const FONT_EM = 2000

export interface Glyph {
  char: string
  /** Borda esquerda e desnível da base, em px da tela. */
  x: number
  drop: number
}

export interface FieldLayout {
  w: number
  h: number
  small: boolean
  /** Altura da crista no centro da tela. */
  horizon: number
  /** Quanto a curva do horizonte desce nas bordas. */
  bow: number
  cap: number
  wordX: number
  wordW: number
  glyphs: Glyph[]
  /** Distância focal em px, altura do olho na tela e distância até a crista. */
  f: number
  eyeY: number
  D: number
  /** Razão entre a escala na borda de baixo e na crista. */
  rho: number
  /** Chão: altura abaixo do olho = a + b·d + k·X². */
  a: number
  b: number
  k: number
  dStart: number
  dEnd: number
  laneHalf: number
  /** Altura das estacas, em unidades. */
  pole: number
  /** Posição de cada item: X e d no chão. */
  spots: { x: number; d: number }[]
}

export function wordAdvance(word: string): number {
  return [...word].reduce((sum, c) => sum + (ADVANCE[c] ?? 1200), 0)
}

export interface FieldInput {
  w: number
  /** Altura real da seção. */
  h: number
  /** Altura da janela sem contar a barra do navegador (100svh). */
  view: number
  /** Até onde vai o texto em HTML no céu, em px. */
  textBottom: number
}

const spacing = (w: number) => (w < 768 ? 24 : w < 1000 ? 44 : 30)

/** Menor altura em que texto, palavra e campo cabem sem se atropelar. */
export function minHeight({ w, view, textBottom }: FieldInput, word: string): number {
  return Math.ceil(textBottom + spacing(w) + capHeight(w, view, word) + (w < 768 ? 350 : 262))
}

function capHeight(w: number, view: number, word: string): number {
  const gutter = Math.max(16, Math.min(40, w * 0.03))
  const widest = ((w - gutter * 2) * FONT_CAP) / wordAdvance(word)
  /* DATA é mais curta que DADOS: o teto pela altura as deixa parecidas. */
  return Math.round(Math.max(60, Math.min(widest, w < 1000 ? view * 0.3 : view * 0.335 - Math.max(0, 800 - view) * 0.25)))
}

export function computeLayout({ w, h, view, textBottom }: FieldInput, word: string): FieldLayout {
  const small = w < 768
  const cap = capHeight(w, view, word)
  const horizon = Math.round(Math.max(view * (small ? 0.47 : w < 1000 ? 0.5 : 0.585), textBottom + spacing(w) + cap))
  const bow = Math.max(4, w * 0.009)
  const wordW = (wordAdvance(word) * cap) / FONT_CAP
  const wordX = (w - wordW) / 2

  const f = 2 * Math.max(w, h * 0.8)
  const D = f / PX
  const eyeY = horizon - cap * 0.55
  const rho = small ? 1.7 : w < 1000 ? 2 : 2.5
  const dn = D / rho
  const eC = (horizon - eyeY) / PX
  const eN = (h - eyeY) / (PX * rho)
  const b = (eC - eN) / (D - dn)
  const a = eN - b * dn
  const k = bow / PX / (w / 2 / PX) ** 2

  const pole = small ? 0.23 : Math.min(0.29, Math.max(0.2, (h - horizon) * 0.00078))
  const depthAt = (sy: number) => (a * f) / (sy - eyeY - f * b)
  const dStart = depthAt(horizon + pole * PX + (small ? 26 : 40))
  const dEnd = depthAt(h - (small ? 116 : Math.min(104, 40 + (h - horizon) * 0.18)))
  const laneHalf = ((small ? 0.47 : 0.44) * Math.min(w, 1500) * dEnd) / f

  const layout: FieldLayout = {
    w, h, small, horizon, bow, cap, wordX, wordW, glyphs: [], f, eyeY, D, rho, a, b, k, dStart, dEnd, laneHalf, pole, spots: [],
  }

  let x = wordX
  for (const char of word) {
    const adv = ((ADVANCE[char] ?? 1200) * cap) / FONT_CAP
    const mid = (x + adv / 2 - w / 2) / PX
    layout.glyphs.push({ char, x, drop: k * mid * mid * PX + 1.5 })
    x += adv
  }

  layout.spots = ITEMS.map((it) => {
    const lane = LANES.find((l) => l.id === it.lane)!
    const mid = (lane.from + lane.to) / 2
    return {
      x: laneX(layout, mid + (it.spread * (lane.to - lane.from)) / 2),
      d: monthDepth(layout, it.month + 0.5),
    }
  })
  return layout
}

export const laneX = (l: FieldLayout, fraction: number) => (fraction * 2 - 1) * l.laneHalf
/** Linear no chão: a perspectiva é que abre os meses recentes. */
export const monthDepth = (l: FieldLayout, month: number) => l.dStart + ((l.dEnd - l.dStart) * month) / MONTH_COUNT
export const depthMonth = (l: FieldLayout, d: number) => ((d - l.dStart) / (l.dEnd - l.dStart)) * MONTH_COUNT
/** Altura do chão no mundo (Y para cima, olho em 0). */
export const groundY = (l: FieldLayout, x: number, d: number) => -(l.a + l.b * d + l.k * x * x)

export function project(l: FieldLayout, x: number, y: number, d: number): [number, number] {
  return [l.w / 2 + (l.f * x) / d, l.eyeY - (l.f * y) / d]
}
export const projectGround = (l: FieldLayout, x: number, d: number) => project(l, x, groundY(l, x, d), d)

export function unproject(l: FieldLayout, sx: number, sy: number): { x: number; d: number } {
  let d = l.D
  let x = 0
  for (let i = 0; i < 4; i++) {
    d = (l.f * (l.a + l.k * x * x)) / Math.max(1, sy - l.eyeY - l.f * l.b)
    x = ((sx - l.w / 2) * d) / l.f
  }
  return { x, d }
}

/** Curva do horizonte em px, para o chão desenhado em SVG. */
export function crestPath(l: FieldLayout): string {
  /* Parábola exata: uma quadrática com o controle no dobro do desnível. */
  const y = l.horizon + l.bow
  return `M0 ${y} Q${l.w / 2} ${l.horizon - l.bow} ${l.w} ${y}V${l.h}H0Z`
}

/** Direção da luz: quanto a sombra anda por unidade de chão. */
export function sunAt(l: FieldLayout, scroll: number): { x: number; y: number } {
  /* O topo já saiu quase todo da tela em 60% da rolagem. */
  const p = Math.min(1, scroll * 1.6)
  const v = 0.56 + 0.4 * p
  const tip = l.horizon + (l.h - l.horizon) * v
  const d = (l.a * l.f) / (tip - l.eyeY - l.f * l.b)
  const t = l.D - d
  const cap = l.cap / PX
  const slope = l.a + l.b * d - (l.a + l.b * l.D)
  return { x: ((0.3 + 1.1 * p) * cap) / t, y: (cap + slope) / t }
}

/** Onde cai no chão a sombra de um ponto do mundo. */
export function shadowOf(l: FieldLayout, sun: { x: number; y: number }, x: number, y: number, d: number) {
  let t = (y - groundY(l, x, d)) / sun.y
  for (let i = 0; i < 4; i++) t = Math.max(0, (y - groundY(l, x + sun.x * t, d - t)) / sun.y)
  return { x: x + sun.x * t, d: d - t }
}

/* ============================================================
   ESTADO DA INTERAÇÃO
   Mutável de propósito: muda a cada quadro e não passa pelo React.
   Rótulos, SVG e cena 3D leem daqui; quem chamar step() primeiro no
   quadro faz a conta, os outros recebem o mesmo resultado.
   ============================================================ */

/** Raio (px) em que uma estaca sente o cursor, e o quanto ela se inclina. */
const PULL_RADIUS = 170
const PULL = 0.3

export class FieldState {
  layout: FieldLayout
  reduced = false
  scroll = 0
  heads = ITEMS.map(() => ({ x: 0, y: 0, vx: 0, vy: 0 }))
  cursor = { x: 0, y: 0, vx: 0, vy: 0 }
  /** 0 a 1: presença da cruz. */
  on = 0
  /** Índices dos três mais próximos, do mais perto ao mais longe. */
  nearest: number[] = []
  active = -1
  /** Vento: só anda enquanto há interação, e para devagar. */
  energy = 0
  phase = 0

  private target = { x: 0, y: 0 }
  private present = false
  private focused = -1
  private last = -1
  private moving = false
  private listeners = new Set<() => void>()

  constructor(layout: FieldLayout) {
    this.layout = layout
  }

  listen(fn: () => void) {
    this.listeners.add(fn)
    return () => {
      this.listeners.delete(fn)
    }
  }
  wake() {
    this.listeners.forEach((fn) => fn())
  }

  setLayout(layout: FieldLayout) {
    this.layout = layout
    this.wake()
  }
  setReduced(reduced: boolean) {
    this.reduced = reduced
    this.wake()
  }
  setScroll(p: number) {
    if (this.reduced || p === this.scroll) return
    this.scroll = p
    this.wake()
  }
  /** Posição do ponteiro, em px do topo. */
  point(x: number, y: number) {
    if (this.reduced) return
    this.target = { x, y }
    if (!this.present && this.on < 0.05) Object.assign(this.cursor, { x, y, vx: 0, vy: 0 })
    this.present = true
    this.energy = Math.min(1, this.energy + 0.12)
    this.wake()
  }
  leave() {
    this.present = false
    this.wake()
  }
  focus(i: number) {
    this.focused = i
    this.wake()
  }

  /** Base e cabeça de uma estaca na tela. */
  stake(i: number) {
    const l = this.layout
    const s = l.spots[i]
    const [bx, by] = projectGround(l, s.x, s.d)
    const height = (l.pole * l.f) / s.d
    return { bx, by, height, hx: bx + this.heads[i].x, hy: by - height + this.heads[i].y, scale: l.f / s.d / PX }
  }

  /** Estaca sob o ponteiro, para o clique no campo. */
  hit(x: number, y: number): number {
    const best = ITEMS.map((_, i) => {
      const s = this.stake(i)
      return [Math.hypot(x - s.bx, y - Math.min(s.by, Math.max(s.by - s.height, y))), i]
    }).sort((p, q) => p[0] - q[0])[0]
    return best[0] < 60 ? best[1] : -1
  }

  coordinate(lang: Lang): string {
    const { x, d } = unproject(this.layout, this.cursor.x, this.cursor.y)
    const u = (x / this.layout.laneHalf + 1) / 2
    const lane = LANES.find((l) => u < l.to) ?? LANES[LANES.length - 1]
    return `${monthLabel(depthMonth(this.layout, d), lang)} · ${lane.label[lang].toLowerCase()}`
  }

  step(time: number): boolean {
    if (time === this.last) return this.moving
    const dt = this.last < 0 || time - this.last > 0.25 ? 1 / 60 : time - this.last
    this.last = time

    const c = this.cursor
    const n = Math.max(1, Math.ceil(dt / 0.006))
    const h = dt / n
    const goalOn = this.present ? 1 : 0
    this.on += (goalOn - this.on) * Math.min(1, dt * 12)
    if (Math.abs(goalOn - this.on) < 0.01) this.on = goalOn

    let rest = this.on === goalOn
    for (let i = 0; i < n; i++) {
      /* As mesmas molas do gráfico antigo: cruz 200/28/0,5; pontos 220/18. */
      c.vx += ((this.target.x - c.x) * 400 - c.vx * 56) * h
      c.vy += ((this.target.y - c.y) * 400 - c.vy * 56) * h
      c.x += c.vx * h
      c.y += c.vy * h
    }
    if (Math.abs(c.vx) + Math.abs(c.vy) > 1) rest = false

    const dist = ITEMS.map((_, i) => {
      const s = this.stake(i)
      /* Distância até a estaca inteira, não só até o pé. */
      const y = Math.min(s.by, Math.max(s.by - s.height, c.y))
      return Math.hypot(c.x - s.bx, c.y - y)
    })
    const limit = this.layout.small ? 110 : PULL_RADIUS
    this.heads.forEach((head, i) => {
      const s = this.stake(i)
      const force = this.present ? Math.max(0, 1 - dist[i] / limit) * PULL : 0
      const gx = (c.x - s.bx) * force
      const gy = Math.max(-s.height * 0.2, Math.min(s.height * 0.35, (c.y - (s.by - s.height)) * force))
      for (let j = 0; j < n; j++) {
        head.vx += ((gx - head.x) * 220 - head.vx * 18) * h
        head.vy += ((gy - head.y) * 220 - head.vy * 18) * h
        head.x += head.vx * h
        head.y += head.vy * h
      }
      if (Math.abs(head.vx) + Math.abs(head.vy) > 0.6 || Math.abs(gx - head.x) + Math.abs(gy - head.y) > 0.3) rest = false
    })

    this.nearest = this.present || this.on > 0
      ? dist.map((v, i) => [v, i]).sort((p, q) => p[0] - q[0]).slice(0, 3).map((p) => p[1])
      : []
    this.active = this.focused >= 0 ? this.focused : this.present ? this.nearest[0] : -1

    this.energy *= Math.exp(-dt / 1.1)
    if (this.energy < 0.015) this.energy = 0
    this.phase += dt * this.energy * 3.2
    if (this.energy > 0) rest = false

    this.moving = !rest
    return this.moving
  }
}
