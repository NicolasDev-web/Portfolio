import { BufferAttribute, BufferGeometry, ShapeUtils, Vector2 } from 'three'
import { BAIRROS, FORTALEZA_H, FORTALEZA_W } from '../data/fortaleza'
import { COAST } from './geo'

/* ============================================================
   OS LOTES — os 121 bairros como placas de terra separadas por valas.
   Uma geometria só: a altura e o tom de cada bairro vêm de uma textura
   de estado, então a cidade inteira é uma chamada de desenho.
   ============================================================ */

/** Unidades do mapa por unidade da cena. Norte = −z, leste = +x. */
const U = 100
export const toX = (x: number) => (x - FORTALEZA_W / 2) / U
export const toZ = (y: number) => (y - FORTALEZA_H / 2) / U

export const BEVEL = 0.07
const VALA = 0.13
const BORDA = 0.075

type P = [number, number]

const hash = (x: number, y: number) => {
  const s = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453
  return s - Math.floor(s) - 0.5
}
/** Pseudoaleatório fixo por número, para a cena ser sempre a mesma. */
export const noise = (n: number) => hash(n, n * 0.37) + 0.5

const parse = (d: string): P[] => {
  const n = d.match(/-?\d+/g)!.map(Number)
  let x = 0
  let y = 0
  const out: P[] = []
  for (let i = 0; i < n.length; i += 2) {
    x += n[i]
    y += n[i + 1]
    out.push([x, y])
  }
  const [a, z] = [out[0], out[out.length - 1]]
  if (a[0] === z[0] && a[1] === z[1]) out.pop()
  return out
}

/** Tira farpas da malha (ida e volta quase pela mesma linha). */
const despike = (ring: P[]): P[] => {
  let r = ring
  for (let pass = 0; pass < 6; pass++) {
    const next = r.filter((p, i) => {
      const a = r[(i + r.length - 1) % r.length]
      const b = r[(i + 1) % r.length]
      const ux = a[0] - p[0], uy = a[1] - p[1], vx = b[0] - p[0], vy = b[1] - p[1]
      const lu = Math.hypot(ux, uy), lv = Math.hypot(vx, vy)
      return lu > 0 && lv > 0 && (ux * vx + uy * vy) / (lu * lv) < 0.93
    })
    if (next.length === r.length || next.length < 4) break
    r = next
  }
  return r
}

/** Quebra as retas e treme de leve o traço: corte à mão, não de máquina.
    Depende só da posição, então os dois lados da vala tremem juntos. */
const handCut = (ring: P[], step: number): P[] => {
  const out: P[] = []
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % ring.length]
    const n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / step))
    for (let k = 0; k < n; k++) {
      const x = a[0] + ((b[0] - a[0]) * k) / n
      const y = a[1] + ((b[1] - a[1]) * k) / n
      const key = Math.round(x) + Math.round(y) * 0.013
      out.push([toX(x + hash(key, 1) * 9), toZ(y + hash(key, 2) * 9)])
    }
  })
  return out
}

/** Recuo para dentro. Os anéis da fonte são todos anti-horários na tela. */
const inset = (ring: P[], by: number): P[] =>
  ring.map((p, i) => {
    const a = ring[(i + ring.length - 1) % ring.length]
    const b = ring[(i + 1) % ring.length]
    const la = Math.hypot(p[0] - a[0], p[1] - a[1]) || 1
    const lb = Math.hypot(b[0] - p[0], b[1] - p[1]) || 1
    const n1: P = [(p[1] - a[1]) / la, -(p[0] - a[0]) / la]
    const n2: P = [(b[1] - p[1]) / lb, -(b[0] - p[0]) / lb]
    const k = by / Math.max(0.42, 1 + n1[0] * n2[0] + n1[1] * n2[1])
    return [p[0] + (n1[0] + n2[0]) * k, p[1] + (n1[1] + n2[1]) * k]
  })

export interface Lot {
  id: number
  /** Centro na cena. */
  x: number
  z: number
  /** Classes 0–4: renda, saneamento, segurança. */
  levels: readonly [number, number, number]
  ring: P[]
}

export const inside = (ring: readonly P[], x: number, z: number) => {
  let hit = false
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, zi] = ring[i]
    const [xj, zj] = ring[j]
    if (zi > z !== zj > z && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) hit = !hit
  }
  return hit
}

/** Lotes + chão das valas. aLot = [índice do bairro, metros de perímetro];
    position.y = 0 base, 1 alto da parede, 2 tampo, 3 chão da vala. */
export function buildLots(step: number): { lots: Lot[]; geometry: BufferGeometry } {
  const pos: number[] = []
  const nor: number[] = []
  const lot: number[] = []
  const idx: number[] = []
  const push = (x: number, k: number, z: number, nx: number, ny: number, nz: number, i: number, u: number) => {
    pos.push(x, k, z)
    nor.push(nx, ny, nz)
    lot.push(i, u)
    return pos.length / 3 - 1
  }
  const cap = (ring: P[], k: number, i: number) => {
    const base = pos.length / 3
    ring.forEach(([x, z]) => push(x, k, z, 0, 1, 0, i, 0))
    for (const [a, b, c] of ShapeUtils.triangulateShape(ring.map((p) => new Vector2(p[0], p[1])), [])) {
      const [pa, pb, pc] = [ring[a], ring[b], ring[c]]
      const up = (pb[0] - pa[0]) * (pc[1] - pa[1]) - (pb[1] - pa[1]) * (pc[0] - pa[0]) < 0
      idx.push(base + a, base + (up ? b : c), base + (up ? c : b))
    }
  }

  const lots = BAIRROS.map(([id, cx, cy, renda, saneamento, seguranca, d], i): Lot => {
    const raw = parse(d)
    const edge = handCut(despike(raw), step)
    const outer = inset(edge, VALA)
    const top = inset(edge, VALA + BORDA)
    cap(raw.map(([x, y]): P => [toX(x), toZ(y)]), 3, i)
    cap(top, 2, i)
    let u = 0
    outer.forEach((a, j) => {
      const m = (j + 1) % outer.length
      const b = outer[m]
      const len = Math.hypot(b[0] - a[0], b[1] - a[1])
      if (len < 1e-5) return
      const nx = -(b[1] - a[1]) / len
      const nz = (b[0] - a[0]) / len
      const w = [push(a[0], 0, a[1], nx, 0, nz, i, u), push(b[0], 0, b[1], nx, 0, nz, i, u + len),
        push(b[0], 1, b[1], nx, 0, nz, i, u + len), push(a[0], 1, a[1], nx, 0, nz, i, u)]
      const s = Math.SQRT1_2
      const [ta, tb] = [top[j], top[m]]
      const v = [push(a[0], 1, a[1], nx * s, s, nz * s, i, u), push(b[0], 1, b[1], nx * s, s, nz * s, i, u + len),
        push(tb[0], 2, tb[1], nx * s, s, nz * s, i, u + len), push(ta[0], 2, ta[1], nx * s, s, nz * s, i, u)]
      for (const q of [w, v]) idx.push(q[0], q[1], q[2], q[0], q[2], q[3])
      u += len
    })
    return { id, x: toX(cx), z: toZ(cy), levels: [renda, saneamento, seguranca], ring: outer }
  })

  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3))
  geometry.setAttribute('normal', new BufferAttribute(new Float32Array(nor), 3))
  geometry.setAttribute('aLot', new BufferAttribute(new Float32Array(lot), 2))
  geometry.setIndex(idx)
  return { lots, geometry }
}

/** O litoral na cena, prolongado além da cidade só para a água não acabar no nada. */
const SHORE: P[] = [
  [toX(-4200), toZ(-2300)],
  [toX(-1700), toZ(-1330)],
  [toX(-420), toZ(-640)],
  [toX(250), toZ(-190)],
  ...COAST.map(([x, y]): P => [toX(x), toZ(y)]),
  [toX(3900), toZ(2560)],
  [toX(6400), toZ(5000)],
]

/** Lado da área coberta pelo mapa de distância. */
export const FIELD = 84

/** Distância até a linha da costa: positiva no mar, negativa em terra. */
export function shoreField(size: number): Float32Array {
  const out = new Float32Array(size * size)
  const sea: P[] = [...SHORE, [90, -90], [-90, -90]]
  for (let j = 0; j < size; j++) {
    for (let i = 0; i < size; i++) {
      const x = ((i + 0.5) / size - 0.5) * FIELD
      const z = ((j + 0.5) / size - 0.5) * FIELD
      let best = 1e9
      for (let k = 0; k < SHORE.length - 1; k++) {
        const [ax, az] = SHORE[k]
        const dx = SHORE[k + 1][0] - ax
        const dz = SHORE[k + 1][1] - az
        const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)))
        const ex = x - ax - dx * t
        const ez = z - az - dz * t
        best = Math.min(best, ex * ex + ez * ez)
      }
      out[j * size + i] = Math.sqrt(best) * (inside(sea, x, z) ? 1 : -1)
    }
  }
  return out
}

export const shorePath = (offset: number): P[] => {
  const pts = COAST.map(([x, y]): P => [toX(x), toZ(y)])
  return pts.map((p, i) => {
    const a = pts[Math.max(0, i - 2)]
    const b = pts[Math.min(pts.length - 1, i + 2)]
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1
    return [p[0] + ((b[1] - a[1]) / l) * offset, p[1] - ((b[0] - a[0]) / l) * offset]
  })
}
