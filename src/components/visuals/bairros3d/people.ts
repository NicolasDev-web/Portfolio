import {
  BoxGeometry, BufferAttribute, CylinderGeometry, DynamicDrawUsage, InstancedBufferAttribute, InstancedMesh, Matrix4,
  Quaternion, SphereGeometry, Vector3,
} from 'three'
import type { BufferGeometry, ShaderMaterial } from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { inside, noise, shorePath } from './lots'
import type { Lot } from './lots'
import { rgb } from './paper'

/* ============================================================
   GENTE — pouca e minúscula, só para dar escala. Uns caminham em cima
   dos lotes, outros na areia. Quem está num lote sobe e desce com ele.
   ============================================================ */

const SKIN = '#B9805A'
const HAIR = '#1E2A20'
const CREAM = '#FFF8E9'
const SUIT = '#0B4632'

function figure(): BufferGeometry {
  const part = (g: BufferGeometry, color: string | null, leg = 0) => {
    const n = g.attributes.position.count
    const c = color ? rgb(color) : new Vector3(-1, 0, 0)
    g.setAttribute('aPart', new BufferAttribute(new Float32Array(Array.from({ length: n }, () => [c.x, c.y, c.z]).flat()), 3))
    g.setAttribute('aLeg', new BufferAttribute(new Float32Array(n).fill(leg), 1))
    g.deleteAttribute('uv')
    return g
  }
  const pieces = [
    part(new BoxGeometry(0.1, 0.44, 0.12).translate(-0.065, 0.22, 0), null, 1),
    part(new BoxGeometry(0.1, 0.44, 0.12).translate(0.065, 0.22, 0), null, -1),
    part(new CylinderGeometry(0.15, 0.125, 0.38, 7).scale(1, 1, 0.66).translate(0, 0.6, 0), null),
    part(new CylinderGeometry(0.035, 0.03, 0.36, 5).rotateZ(0.16).translate(-0.18, 0.6, 0), null, -0.35),
    part(new CylinderGeometry(0.035, 0.03, 0.36, 5).rotateZ(-0.16).translate(0.18, 0.6, 0), null, 0.35),
    part(new SphereGeometry(0.095, 8, 6).translate(0, 0.9, 0.01), SKIN),
    part(new SphereGeometry(0.108, 8, 5, 0, Math.PI * 2, 0, 1.75).translate(0, 0.915, -0.018), HAIR),
  ]
  const g = mergeGeometries(pieces)
  pieces.forEach((p) => p.dispose())
  return g
}

interface Walker {
  /** Índice do lote onde pisa; −1 = chão. */
  lot: number
  path: [number, number][]
  loop: boolean
  /** Comprimento acumulado de cada ponto. */
  sum: number[]
  speed: number
  start: number
}

const walker = (lot: number, path: [number, number][], loop: boolean, speed: number, start: number): Walker => {
  const pts = loop ? [...path, path[0]] : path
  const sum = [0]
  for (let i = 1; i < pts.length; i++) sum.push(sum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]))
  return { lot, path: pts, loop, sum, speed, start }
}

/* Lotes grandes, bem espalhados: um passeio em volta do centro de cada um. */
const STROLL = [57, 88, 39, 90, 63, 10, 61, 106, 70, 83]

export class People {
  readonly mesh: InstancedMesh
  private walkers: Walker[] = []
  private m = new Matrix4()
  private q = new Quaternion()
  private p = new Vector3()
  private s = new Vector3()
  private up = new Vector3(0, 1, 0)

  constructor(lots: Lot[], material: ShaderMaterial, answerId: number, light: boolean) {
    const at = (id: number) => lots.findIndex((l) => l.id === id)
    for (const id of light ? STROLL.slice(0, 5) : STROLL) {
      const i = at(id)
      const lot = lots[i]
      const path: [number, number][] = []
      for (let k = 0; k < 14; k++) {
        const a = (k / 14) * Math.PI * 2
        /* Vai abrindo o raio enquanto couber no lote, com folga até a borda. */
        let r = 0.2
        while (r < 1.9 && inside(lot.ring, lot.x + Math.cos(a) * (r + 0.55), lot.z + Math.sin(a) * (r + 0.55))) r += 0.1
        path.push([lot.x + Math.cos(a) * r, lot.z + Math.sin(a) * r])
      }
      this.walkers.push(walker(i, path, true, 0.34 + noise(id) * 0.14, noise(id + 9) * 9))
    }
    /* A resposta tem dono: alguém parado em cima dela. */
    const home = lots[at(answerId)]
    this.walkers.push(walker(at(answerId), [[home.x + 0.15, home.z - 0.1], [home.x + 0.16, home.z]], false, 0, 0))
    const beach = shorePath(0.28)
    const spans = light ? [[118, 134]] : [[118, 134], [128, 146], [30, 46]]
    spans.forEach(([a, b], k) => this.walkers.push(walker(-1, beach.slice(a, b), false, 0.36 + k * 0.05, k * 3)))

    const geometry = figure()
    const who = new Float32Array(this.walkers.length * 4)
    this.walkers.forEach((w, i) => {
      const c = rgb(i % 3 === 1 ? SUIT : CREAM)
      who.set([c.x, c.y, c.z, w.speed ? noise(i) * 6 : -1], i * 4)
    })
    geometry.setAttribute('aWho', new InstancedBufferAttribute(who, 4))
    this.mesh = new InstancedMesh(geometry, material, this.walkers.length)
    this.mesh.instanceMatrix.setUsage(DynamicDrawUsage)
    this.mesh.castShadow = true
    this.mesh.receiveShadow = true
    this.mesh.frustumCulled = false
  }

  update(time: number, height: (lot: number) => number, size: number) {
    this.walkers.forEach((w, i) => {
      const total = w.sum[w.sum.length - 1]
      let d = w.start + time * w.speed
      let back = false
      if (w.loop) d %= total
      else {
        d %= total * 2
        if (d > total) {
          d = total * 2 - d
          back = true
        }
      }
      let k = 1
      while (k < w.sum.length - 1 && w.sum[k] < d) k++
      const [a, b] = [w.path[k - 1], w.path[k]]
      const t = Math.min(1, (d - w.sum[k - 1]) / Math.max(1e-5, w.sum[k] - w.sum[k - 1]))
      const h = w.lot < 0 ? 0.01 : height(w.lot)
      this.p.set(a[0] + (b[0] - a[0]) * t, h, a[1] + (b[1] - a[1]) * t)
      const dir = back ? -1 : 1
      this.q.setFromAxisAngle(this.up, Math.atan2((b[0] - a[0]) * dir, (b[1] - a[1]) * dir))
      /* Antes de o lote nascer, ninguém em cima. */
      const grown = w.lot < 0 ? 1 : Math.min(1, Math.max(0, (h - 0.35) * 2))
      this.s.setScalar(size * grown)
      this.mesh.setMatrixAt(i, this.m.compose(this.p, this.q, this.s))
    })
    this.mesh.instanceMatrix.needsUpdate = true
  }

  dispose() {
    this.mesh.geometry.dispose()
    this.mesh.dispose()
  }
}
