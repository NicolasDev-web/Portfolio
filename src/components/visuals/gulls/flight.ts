import type { FieldLayout } from '../hero3d/field'
import { FLAP_FRAMES, REACH, TILTS } from './sprites'

/* ============================================================
   VOO — onde cada gaivota está em cada instante.
   Função pura do tempo: as duas camadas, uma troca de idioma ou uma
   volta à aba nunca fazem o bando saltar.
   ============================================================ */

export type GullLayer = 'back' | 'front'

/** Céu livre de texto acima de `textBottom`, em px da seção. */
export interface Sky {
  textBottom: number
  /** Trecho sem texto, da esquerda à direita; vazio se from >= to. */
  from: number
  to: number
}

export interface Gull {
  /** Comprimento do corpo, em px. */
  size: number
  cell: number
  flip: boolean
  far: boolean
  /** Segundos de uma travessia, e do ciclo com a pausa fora da tela. */
  crossing: number
  cycle: number
  /** Onde já está no ciclo quando a página abre (0 a 1 da travessia). */
  start: number
  /** Altura de cruzeiro do centro, e o quanto sobe no trecho livre. */
  y: number
  rise: number
  sway: number
  /** Segundos de uma batida, quantas seguidas, e o intervalo entre uma série e outra. */
  flap: number
  beats: number
  rhythm: number
}

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))
const smooth = (v: number) => {
  const t = clamp(v, 0, 1)
  return t * t * (3 - 2 * t)
}

/** O corpo sobe na descida das asas e cai na subida, em comprimentos do corpo. */
const BOUNCE = 0.07

/** Topo da seção ocupado pelo menu. */
const NAV = 64

/** Onde a batida para de asas abertas, planando (em fração da batida). */
const GLIDE = 0.2

export function flock(l: FieldLayout, sky: Sky, layer: GullLayer): Gull[] {
  const room = l.horizon - sky.textBottom
  type Rest = Omit<Gull, 'size' | 'cell' | 'crossing' | 'cycle' | 'y' | 'rise' | 'far'>
  /* `k`: 0 é o mais alto que cabe sob o texto; 1, com o corpo rente ao campo. */
  const make = (size: number, cell: number, speed: number, k: number, { climb, pause, ...gull }: Rest & { climb: number; pause: number }): Gull => {
    const highest = sky.textBottom + 12 + size * (REACH.up + BOUNCE) + gull.sway
    const y = highest + Math.max(0, l.horizon - size * 0.6 - highest) * k
    const crossing = (l.w + size * REACH.side * 2) / speed
    const fits = sky.to - sky.from > size * REACH.side * 2 + 60
    const ceiling = NAV + size * (REACH.up + BOUNCE) + gull.sway
    return { ...gull, size, cell, y, crossing, cycle: crossing + pause, far: layer === 'back', rise: fits ? Math.max(0, y - ceiling) * climb : 0 }
  }

  if (layer === 'front') {
    const size = clamp(l.cap * 0.44, 52, Math.min(150, room * 0.48))
    return [make(size, l.small ? 6 : clamp(size / 12.5, 7.5, 11), l.small ? 30 : 62, l.small ? 0 : 0.12, {
      flip: false, start: 0.16, sway: l.small ? 2 : 12, flap: 0.74, beats: 4, rhythm: 6.4, climb: 0, pause: 8,
    })]
  }
  const size = l.small ? 36 : clamp(l.w * 0.043, 50, 74)
  const cell = l.small ? 5 : 6.5
  const flying = [
    make(size, cell, l.small ? 19 : 34, 0, { flip: true, start: l.small ? 0.3 : 0.5, sway: 3, flap: 0.6, beats: 6, rhythm: 6.6, climb: 0.8, pause: 5 }),
  ]
  if (!l.small) {
    flying.push(
      make(size * 0.82, cell * 0.92, 28, 0.04, { flip: true, start: 0.36, sway: 3, flap: 0.54, beats: 7, rhythm: 7.3, climb: 0.5, pause: 8 }),
      make(size * 0.92, cell, 38, 0.42, { flip: false, start: 0.86, sway: 8, flap: 0.57, beats: 5, rhythm: 5.8, climb: 0.2, pause: 4 }),
    )
  }
  return flying
}

/** Altura do centro quando a ave está em `x`. */
function height(g: Gull, sky: Sky, x: number, w: number): number {
  const half = g.size * REACH.side
  const from = sky.from + half
  const to = sky.to - half
  /* Sobe só depois de a asa inteira ter passado do texto. */
  const ramp = Math.min(from + (to - from) / 2, from + g.rise * 1.9) - from
  const up = sky.from <= 0 ? 1 : smooth((x - from) / ramp)
  const down = sky.to >= w ? 1 : smooth((to - x) / ramp)
  return g.y - (g.rise > 0 ? g.rise * Math.min(up, down) : 0) + Math.sin(x / (g.size * 2.6)) * g.sway
}

export interface Pose {
  x: number
  y: number
  frame: number
  tilt: number
}

/** Fração da batida (0 a 1). Arranca e assenta devagar, sem trocar de pose num salto. */
function wingbeat(g: Gull, time: number): number {
  const t = (time + g.start * 10) % g.rhythm
  const length = g.beats * g.flap
  const ramp = g.flap * 0.9
  /* Velocidade em trapézio: sobe em `ramp`, segue constante, desce em `ramp`. */
  const reach = (s: number) => {
    const a = clamp(s, 0, length)
    const up = Math.min(a, ramp) ** 2 / (2 * ramp)
    const flat = clamp(a - ramp, 0, length - 2 * ramp)
    const d = clamp(a - (length - ramp), 0, ramp)
    return up + flat + d - d ** 2 / (2 * ramp)
  }
  const beats = (reach(t) / reach(length)) * (g.beats - 1)
  /* Planando, as asas ainda cedem um pouco ao vento. */
  const glide = t > length ? Math.sin(((t - length) / (g.rhythm - length)) * Math.PI * 2) * 0.035 : 0
  return (GLIDE + beats + glide + 1) % 1
}

/** null enquanto descansa fora da tela. */
export function poseAt(g: Gull, sky: Sky, w: number, time: number): Pose | null {
  const p = ((time + g.start * g.crossing) % g.cycle) / g.crossing
  if (p >= 1) return null
  const half = g.size * REACH.side
  const dir = g.flip ? -1 : 1
  const x = (g.flip ? 1 - p : p) * (w + half * 2) - half
  const y = height(g, sky, x, w)
  const slope = (height(g, sky, x + dir * 8, w) - height(g, sky, x - dir * 8, w)) / 16
  const beat = wingbeat(g, time)
  return {
    x,
    y: y - Math.sin((beat - 0.43) * Math.PI * 2) * g.size * BOUNCE,
    frame: Math.round(beat * FLAP_FRAMES) % FLAP_FRAMES,
    tilt: clamp(Math.round(-slope * 6), -TILTS, TILTS),
  }
}
