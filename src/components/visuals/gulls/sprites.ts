/* ============================================================
   GAIVOTA EM ASCII — papel recortado em blocos, com letras dentro.

   A ave é um modelo 3D mínimo (corpo e duas asas de dois ossos), visto
   de três quartos. Cada pose é pintada em cinza numa tela pequena, e
   cada célula da grade vira um bloco claro com um caractere: denso na
   sombra, leve na luz.

   As poses são feitas só quando aparecem e ficam guardadas: em voo,
   cada quadro é um drawImage.
   ============================================================ */

export const FLAP_FRAMES = 12
/** Inclinações do corpo, de -TILTS (descendo) a +TILTS (subindo). */
export const TILTS = 3
const TILT_STEP = 0.13

/** Caixa da ave em relação à envergadura. */
export const BOX = { w: 1.08, h: 0.94 }

/** Do mais escuro ao mais claro; cada degrau alterna entre os seus. */
const RAMP = ['@@%B', '8&%#', 'WMk0', 'XYzx', 'tjf/', '[}{?', '~+<i', ';:!l', ':;,.']

type Vec = [number, number, number]

const YAW = -0.58
const PITCH = 0.26
/** Da envergadura do modelo para 1. */
const UNIT = 0.32

function view([x, y, z]: Vec, tilt: number): Vec {
  /* Sobe ou desce o bico, gira para três quartos (a asa de perto cai sobre a
     cauda e a cabeça fica sempre livre) e olha um pouco de cima. */
  const tx = x * Math.cos(tilt) - y * Math.sin(tilt)
  const ty = x * Math.sin(tilt) + y * Math.cos(tilt)
  const rx = tx * Math.cos(YAW) + z * Math.sin(YAW)
  const rz = -tx * Math.sin(YAW) + z * Math.cos(YAW)
  return [rx, ty * Math.cos(PITCH) - rz * Math.sin(PITCH), ty * Math.sin(PITCH) + rz * Math.cos(PITCH)]
}

/** Bordas da asa a cada fração do comprimento: [fração, frente, trás]. */
const WING: [number, number, number][] = [
  [0, 0.36, -0.24], [0.2, 0.44, -0.2], [0.42, 0.5, -0.08], [0.6, 0.36, -0.12], [0.8, 0.12, -0.2], [1, -0.24, -0.34],
]
const WRIST = 0.42
const WING_LENGTH = 1.8

function wing(phase: number, side: 1 | -1): { front: Vec; back: Vec; at: number }[] {
  const inner = 0.48 + 0.52 * Math.sin(phase)
  /* A ponta atrasa em relação ao ombro: é o que dá o chicote da batida. */
  const outer = inner - 0.12 + 0.42 * Math.sin(phase - 1)
  return WING.map(([at, front, back]) => {
    const a = Math.min(at, WRIST) * WING_LENGTH
    const b = Math.max(0, at - WRIST) * WING_LENGTH
    const y = 0.07 + a * Math.sin(inner) + b * Math.sin(outer)
    const z = side * (0.07 + a * Math.cos(inner) + b * Math.cos(outer))
    return { front: [front, y, z], back: [back, y - 0.03, z], at }
  })
}

const gray = (v: number) => {
  const n = Math.round(255 * Math.min(1, Math.max(0, v)))
  return `rgb(${n} ${n} ${n})`
}

/** Pinta a pose em cinza; o centro da caixa é o centro do corpo. */
function paint(ctx: CanvasRenderingContext2D, w: number, h: number, frame: number, tilt: number) {
  /* O quadro 0 é o planeio: asas abertas em V raso. */
  const phase = (frame / FLAP_FRAMES) * Math.PI * 2 + 0.36
  const sx = (w / BOX.w) * UNIT
  const sy = (h / BOX.h) * UNIT
  const at = (p: Vec): [number, number] => {
    const [x, y] = view(p, tilt)
    return [w * 0.5 + x * sx, h * 0.68 - y * sy]
  }
  const shape = (points: Vec[], tone: number) => {
    ctx.fillStyle = ctx.strokeStyle = gray(tone)
    ctx.beginPath()
    points.forEach((p, i) => (i ? ctx.lineTo(...at(p)) : ctx.moveTo(...at(p))))
    ctx.closePath()
    ctx.fill()
    ctx.stroke()
  }
  const drawWing = (side: 1 | -1) => {
    const ribs = wing(phase, side)
    for (let i = 1; i < ribs.length; i++) {
      const [p, q] = [ribs[i - 1], ribs[i]]
      /* Mais luz quando a face de cima olha para o alto; ponta preta de gaivota. */
      const flat = Math.abs(q.front[2] - p.front[2]) / Math.hypot(q.front[2] - p.front[2], q.front[1] - p.front[1])
      const tone = (side > 0 ? 0.42 : 0.3) + 0.5 * flat - (q.at > 0.9 ? 0.75 : q.at > 0.7 ? 0.32 : 0)
      const mid = (r: (typeof ribs)[number], k: number): Vec => [r.front[0] + (r.back[0] - r.front[0]) * k, r.front[1] + (r.back[1] - r.front[1]) * k, r.front[2]]
      shape([p.front, q.front, mid(q, 0.55), mid(p, 0.55)], tone)
      shape([mid(p, 0.5), mid(q, 0.5), q.back, p.back], tone - 0.2)
    }
  }
  /* Corpo de perfil, engrossado para os dois lados. */
  const body: [number, number][] = [
    [-1.05, 0.05], [-0.5, 0.1], [0, 0.15], [0.4, 0.17], [0.58, 0.25], [0.76, 0.24], [0.86, 0.16],
    [1.1, 0.07], [0.86, 0.03], [0.62, -0.05], [0.3, -0.15], [-0.1, -0.14], [-0.5, -0.06], [-1.09, -0.05],
  ]
  ctx.lineWidth = w * 0.006
  ctx.lineJoin = 'round'
  drawWing(-1)
  shape(body.map(([x, y]) => [x, y, 0]), 0.95)
  shape([[-1.05, 0.05, 0.12], [-0.6, 0.06, 0.1], [-0.6, 0, -0.1], [-1.09, -0.05, -0.12]], 0.5)
  shape(body.slice(7).map(([x, y]) => [x, y * 0.7 - 0.03, 0]), 0.52)
  shape([[0.85, 0.16, 0], [1.12, 0.07, 0], [0.85, 0.03, 0]], 0.08)
  drawWing(1)
}

export interface GullStyle {
  /** Envergadura e altura da letra, em px da tela. */
  span: number
  cell: number
  flip: boolean
  paper: string
  ink: string
  dpr: number
}

export type GullSprites = (frame: number, tilt: number) => HTMLCanvasElement

/** Amostras por célula em cada eixo. */
const SAMPLES = 4

export function createSprites({ span, cell, flip, paper, ink, dpr }: GullStyle): GullSprites {
  const cw = Math.max(1, Math.round(cell * 0.62 * dpr))
  const ch = Math.max(1, Math.round(cell * 0.96 * dpr))
  const cols = Math.ceil((span * BOX.w * dpr) / cw)
  const rows = Math.ceil((span * BOX.h * dpr) / ch)
  const cache = new Map<number, HTMLCanvasElement>()

  const probe = document.createElement('canvas')
  probe.width = cols * SAMPLES
  probe.height = rows * SAMPLES
  const pen = probe.getContext('2d', { willReadFrequently: true })!

  const build = (frame: number, tilt: number) => {
    pen.setTransform(1, 0, 0, 1, 0, 0)
    pen.clearRect(0, 0, probe.width, probe.height)
    /* Espelha a ave, nunca as letras. */
    if (flip) pen.setTransform(-1, 0, 0, 1, probe.width, 0)
    paint(pen, probe.width, probe.height, frame, tilt * TILT_STEP)
    const { data } = pen.getImageData(0, 0, probe.width, probe.height)

    const sprite = document.createElement('canvas')
    sprite.width = cols * cw
    sprite.height = rows * ch
    const ctx = sprite.getContext('2d')!
    ctx.font = `600 ${cell * dpr}px ui-monospace, Menlo, Consolas, 'DejaVu Sans Mono', monospace`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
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
        if (cover < 255 * SAMPLES * SAMPLES * 0.3) continue
        const tone = light / cover / 255
        const step = RAMP[Math.min(RAMP.length - 1, Math.floor(tone * RAMP.length))]
        ctx.fillStyle = paper
        ctx.fillRect(c * cw, r * ch, cw, ch)
        ctx.fillStyle = ink
        ctx.fillText(step[(c * 7 + r * 13) % step.length], (c + 0.5) * cw, (r + 0.54) * ch)
      }
    }
    return sprite
  }

  return (frame, tilt) => {
    const key = frame * 16 + tilt + TILTS
    let sprite = cache.get(key)
    if (!sprite) cache.set(key, (sprite = build(frame, tilt)))
    return sprite
  }
}
