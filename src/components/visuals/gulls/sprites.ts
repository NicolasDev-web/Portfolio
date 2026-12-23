import { KEYS } from './motion'
import type { KeyPose } from './motion'

/* ============================================================
   GAIVOTA EM ASCII — papel recortado em blocos, com letras dentro.

   A pose sai do movimento real (motion.ts), interpolado entre quadros. Ela
   é pintada em cinza numa tela pequena e cada célula da grade vira um
   bloco claro com um caractere: denso na sombra, leve na luz.

   Guarda-se só a grade de letras de cada pose, não a imagem: são poucos
   bytes, e em voo cada letra é copiada de um molde único.
   ============================================================ */

/** Poses por batida: quatro entre cada dois quadros do vídeo. */
export const FLAP_FRAMES = KEYS.length * 4
/** Inclinações do corpo, de -TILTS (descendo) a +TILTS (subindo). */
export const TILTS = 4
const TILT_STEP = 0.075

/** Quanto a ave ocupa em volta do centro, em comprimentos do corpo. */
export const REACH = { side: 1.14, up: 1.32, down: 1.34 }

/** Do mais escuro ao mais claro; cada degrau alterna entre os seus. */
const RAMP = ['@@%B', '8&%#', 'WMk0', 'XYzx', 'tjf/', '[}{?', '~+<i', ';:!l', ':;,.']
const GLYPHS = [...new Set(RAMP.join(''))]

type Point = [number, number]

/** Curva fechada no tempo: a batida emenda nela mesma, sem tranco. */
function pose(phase: number, part: keyof KeyPose): Point[] {
  const n = KEYS.length
  const i = Math.floor(phase)
  const t = phase - i
  const [a, b, c, d] = [-1, 0, 1, 2].map((k) => KEYS[(i + k + n) % n][part])
  const at = (j: number) => {
    /* Tangentes a 80%: soltas o bastante para fluir, sem passar do ponto. */
    const m1 = (c[j] - a[j]) * 0.4
    const m2 = (d[j] - b[j]) * 0.4
    return ((2 * t ** 3 - 3 * t * t + 1) * b[j] + (t ** 3 - 2 * t * t + t) * m1 + (3 * t * t - 2 * t ** 3) * c[j] + (t ** 3 - t * t) * m2) / 1000
  }
  return Array.from({ length: b.length / 2 }, (_, j) => [at(j * 2), at(j * 2 + 1)])
}

/** Ponto numa curva suave que passa por `points`; `u` de 0 a 1. */
function along(points: Point[], u: number): Point {
  const last = points.length - 1
  const i = Math.min(last - 1, Math.floor(u * last))
  const t = u * last - i
  const p = [-1, 0, 1, 2].map((k) => points[Math.min(last, Math.max(0, i + k))])
  return [0, 1].map((a) => {
    const [p0, p1, p2, p3] = p.map((q) => q[a])
    return p1 + 0.5 * t * (p2 - p0 + t * (2 * p0 - 5 * p1 + 4 * p2 - p3 + t * (3 * (p1 - p2) + p3 - p0)))
  }) as Point
}

const mix = (a: Point, b: Point, k: number): Point => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]

/** Pinta a pose em cinza; `unit` é o comprimento do corpo em px. */
function paint(ctx: CanvasRenderingContext2D, unit: number, phase: number) {
  ctx.lineJoin = 'round'
  const fill = (points: Point[], tone: number, edge: number) => {
    const n = Math.round(255 * Math.min(1, Math.max(0, tone)))
    ctx.fillStyle = ctx.strokeStyle = `rgb(${n} ${n} ${n})`
    ctx.lineWidth = unit * edge
    ctx.beginPath()
    points.forEach(([x, y], i) => (i ? ctx.lineTo(x * unit, y * unit) : ctx.moveTo(x * unit, y * unit)))
    ctx.closePath()
    ctx.fill()
    ctx.stroke()
  }

  const wing = (points: Point[], base: number) => {
    const front = points.slice(0, 5)
    const back = [...points.slice(5).reverse(), points[4]]
    const STRIPS = 14
    for (let i = 0; i < STRIPS; i++) {
      const [u, v] = [i / STRIPS, (i + 1) / STRIPS]
      const [a, b, c, d] = [along(front, u), along(front, v), along(back, v), along(back, u)]
      /* Mão preta, como a da ave do vídeo; borda de trás branca até o punho. */
      const hand = Math.max(0, (u - 0.55) / 0.45)
      const tone = base * (1 - hand * 0.95)
      fill([a, b, mix(b, c, 0.78), mix(a, d, 0.78)], tone, 0.035)
      fill([mix(a, d, 0.74), mix(b, c, 0.74), c, d], u < 0.62 ? 0.9 : tone, 0.02)
    }
  }

  const body = pose(phase, 'body')
  const ring = [...body, body[0]]
  const outline = Array.from({ length: 48 }, (_, i) => along(ring, i / 48))
  wing(pose(phase, 'far'), 0.4)
  fill(outline, 0.97, 0.015)
  /* Ventre na sombra, cauda escura, olho e ponta do bico. */
  fill([body[7], body[8], body[9], body[10], mix(body[10], body[2], 0.35), mix(body[8], body[4], 0.3)], 0.66, 0)
  fill([body[0], mix(body[0], body[1], 0.5), mix(body[0], body[11], 0.6)], 0.12, 0.02)
  fill([mix(body[5], body[6], 0.45), body[6], mix(body[6], body[7], 0.4)], 0.2, 0.02)
  wing(pose(phase, 'near'), 0.56)
}

export interface GullStyle {
  /** Comprimento do corpo e altura da letra, em px da tela. */
  size: number
  cell: number
  flip: boolean
  paper: string
  ink: string
  dpr: number
}

export interface GullSprites {
  /** Desenha com o centro do corpo em (x, y), em px do canvas. */
  draw: (ctx: CanvasRenderingContext2D, x: number, y: number, frame: number, tilt: number) => void
}

/** Amostras por célula em cada eixo. */
const SAMPLES = 4

export function createSprites({ size, cell, flip, paper, ink, dpr }: GullStyle): GullSprites {
  const cw = Math.max(1, Math.round(cell * 0.62 * dpr))
  const ch = Math.max(1, Math.round(cell * 0.96 * dpr))
  /* Folga para as pontas das asas quando o corpo inclina. */
  const room = size * dpr * 1.14
  const left = Math.ceil((room * REACH.side) / cw)
  const top = Math.ceil((room * REACH.up) / ch)
  const cols = left * 2
  const rows = top + Math.ceil((room * REACH.down) / ch)
  const cache = new Map<number, Uint8Array>()

  /* Molde: um bloco de papel com cada caractere. */
  const atlas = document.createElement('canvas')
  atlas.width = GLYPHS.length * cw
  atlas.height = ch
  const type = atlas.getContext('2d')!
  type.fillStyle = paper
  type.fillRect(0, 0, atlas.width, ch)
  type.fillStyle = ink
  type.font = `600 ${cell * dpr}px ui-monospace, Menlo, Consolas, 'DejaVu Sans Mono', monospace`
  type.textAlign = 'center'
  type.textBaseline = 'middle'
  GLYPHS.forEach((glyph, i) => type.fillText(glyph, (i + 0.5) * cw, ch * 0.54))

  const probe = document.createElement('canvas')
  probe.width = cols * SAMPLES
  probe.height = rows * SAMPLES
  const pen = probe.getContext('2d', { willReadFrequently: true })!

  /** Grade de letras da pose: 0 é vazio, n é GLYPHS[n - 1]. */
  const build = (frame: number, tilt: number) => {
    pen.setTransform(1, 0, 0, 1, 0, 0)
    pen.clearRect(0, 0, probe.width, probe.height)
    /* Espelha a ave, nunca as letras. */
    const kx = (SAMPLES / cw) * dpr * (flip ? -1 : 1)
    pen.setTransform(kx, 0, 0, (SAMPLES / ch) * dpr, left * SAMPLES, top * SAMPLES)
    pen.rotate(-tilt * TILT_STEP)
    paint(pen, size, (frame / FLAP_FRAMES) * KEYS.length)
    const { data } = pen.getImageData(0, 0, probe.width, probe.height)
    const grid = new Uint8Array(cols * rows)
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        let cover = 0
        let light = 0
        for (let j = 0; j < SAMPLES; j++) {
          for (let i = 0; i < SAMPLES; i++) {
            const o = ((r * SAMPLES + j) * probe.width + c * SAMPLES + i) * 4
            cover += data[o + 3]
            light += data[o] * data[o + 3]
          }
        }
        if (cover < 255 * SAMPLES * SAMPLES * 0.36) continue
        const step = RAMP[Math.min(RAMP.length - 1, Math.floor((light / cover / 255) * RAMP.length))]
        grid[r * cols + c] = GLYPHS.indexOf(step[(c * 7 + r * 13) % step.length]) + 1
      }
    }
    return grid
  }

  return {
    draw: (ctx, x, y, frame, tilt) => {
      const key = frame * 16 + tilt + TILTS
      let grid = cache.get(key)
      if (!grid) cache.set(key, (grid = build(frame, tilt)))
      /* Pixel inteiro: as letras não borram. */
      const x0 = Math.round(x) - left * cw
      const y0 = Math.round(y) - top * ch
      for (let i = 0; i < grid.length; i++) {
        if (grid[i]) ctx.drawImage(atlas, (grid[i] - 1) * cw, 0, cw, ch, x0 + (i % cols) * cw, y0 + Math.floor(i / cols) * ch, cw, ch)
      }
    },
  }
}
