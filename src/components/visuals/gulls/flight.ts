import type { FieldLayout } from '../hero3d/field'
import { BOX, FLAP_FRAMES, TILTS } from './sprites'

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
  span: number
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
  /** Segundos de um batimento e de uma sequência batidas + planeio. */
  flap: number
  beats: number
  rhythm: number
}

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))
const smooth = (v: number) => {
  const t = clamp(v, 0, 1)
  return t * t * (3 - 2 * t)
}

/** Topo da seção ocupado pelo menu. */
const NAV = 64

export function flock(l: FieldLayout, sky: Sky, layer: GullLayer): Gull[] {
  const room = l.horizon - sky.textBottom
  /* A mais alta que uma ave pode voar sob o texto, e a mais baixa sobre o campo. */
  const between = (span: number, k: number) => {
    const half = (span * BOX.h) / 2
    const top = sky.textBottom + half + 10
    return top + Math.max(0, l.horizon - half * 0.9 - top) * k
  }
  const make = (span: number, cell: number, speed: number, k: number, rest: Omit<Gull, 'span' | 'cell' | 'crossing' | 'cycle' | 'y' | 'rise' | 'far'> & { climb: number; pause: number }): Gull => {
    const y = between(span, k)
    const { climb, pause, ...gull } = rest
    const crossing = (l.w + span * 1.2) / speed
    const fits = sky.to - sky.from > span * 2
    const highest = NAV + (span * BOX.h) / 2
    return { ...gull, span, cell, y, crossing, cycle: crossing + pause, far: layer === 'back', rise: fits ? Math.max(0, y - highest) * climb : 0 }
  }

  if (layer === 'front') {
    const span = clamp(l.cap * 0.82, 104, Math.min(280, room * 1.05))
    return [make(span, l.small ? 6.5 : clamp(span / 25, 7.5, 11), l.small ? 26 : 54, 0.3, {
      flip: false, start: 0.16, sway: l.small ? 4 : 16, flap: 1.15, beats: 3, rhythm: 7.5, climb: 0, pause: 9,
    })]
  }
  const far = l.small ? 72 : clamp(l.w * 0.088, 100, 150)
  const cell = l.small ? 5.5 : 7
  const flying = [
    make(far, cell, l.small ? 17 : 30, 0.04, { flip: true, start: l.small ? 0.3 : 0.5, sway: 3, flap: 0.82, beats: 4, rhythm: 6.2, climb: 0.72, pause: 5 }),
  ]
  if (!l.small) {
    flying.push(
      make(far * 0.8, cell * 0.92, 25, 0, { flip: true, start: 0.38, sway: 3, flap: 0.74, beats: 5, rhythm: 7.1, climb: 0.45, pause: 8 }),
      make(far * 0.9, cell, 34, 0.5, { flip: false, start: 0.86, sway: 10, flap: 0.78, beats: 3, rhythm: 5.4, climb: 0.2, pause: 4 }),
    )
  }
  return flying
}

/** Altura do centro quando a ave está em `x`. */
function height(g: Gull, sky: Sky, x: number, w: number): number {
  const half = (g.span * BOX.w) / 2
  const from = sky.from + half
  const to = sky.to - half
  /* Sobe só depois de a asa inteira ter passado do texto. */
  const ramp = Math.min(from + (to - from) / 2, from + g.rise * 1.9) - from
  const up = sky.from <= 0 ? 1 : smooth((x - from) / ramp)
  const down = sky.to >= w ? 1 : smooth((to - x) / ramp)
  return g.y - (g.rise > 0 ? g.rise * Math.min(up, down) : 0) + Math.sin(x / (g.span * 1.7)) * g.sway * (g.far ? 0.5 : 1)
}

export interface Pose {
  x: number
  y: number
  frame: number
  tilt: number
}

/** null enquanto descansa fora da tela. */
export function poseAt(g: Gull, sky: Sky, w: number, time: number): Pose | null {
  const p = ((time + g.start * g.crossing) % g.cycle) / g.crossing
  if (p >= 1) return null
  const run = w + g.span * 1.2
  const dir = g.flip ? -1 : 1
  const x = (g.flip ? 1 - p : p) * run - g.span * 0.6
  const y = height(g, sky, x, w)
  const slope = (height(g, sky, x + dir * 6, w) - height(g, sky, x - dir * 6, w)) / 12

  /* Bate algumas vezes e plana; subindo, não para de bater. */
  const beat = (time + g.start * 10) % g.rhythm / g.flap
  const flapping = beat < g.beats || slope < -0.16
  const phase = flapping ? beat % 1 : 0
  const lift = flapping ? Math.sin(phase * Math.PI * 2) * -g.span * 0.012 : 0
  return {
    x,
    y: y + lift,
    frame: Math.floor(phase * FLAP_FRAMES) % FLAP_FRAMES,
    tilt: clamp(Math.round(-slope * 3.4), -TILTS, TILTS),
  }
}
