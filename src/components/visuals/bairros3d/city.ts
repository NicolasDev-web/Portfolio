import {
  DirectionalLight, Group, Mesh, PerspectiveCamera, PlaneGeometry, Scene, Vector2, Vector3,
} from 'three'
import type { BufferGeometry, Material, Object3D, ShaderMaterial } from 'three'
import { createStage } from '../three/stage'
import type { Stage } from '../three/stage'
import { project } from './geo'
import { buildLots, inside, noise, toX, toZ } from './lots'
import type { Lot } from './lots'
import {
  ANSWER, LANES, RAMP, groundMaterial, lotDepthMaterial, lotMaterial, paperMaterial, paperTexture, rgb, shoreTexture,
  stateTexture,
} from './paper'
import type { Shared } from './paper'
import { People } from './people'

/* ============================================================
   A CIDADE — cena, câmera, gesto e relógio. Não sabe nada de React:
   o componente manda (tema, maquete, pausa) e recebe avisos (bairro
   apontado, quadro desenhado).
   ============================================================ */

/** 0 cidade inteira · 1 renda · 2 saneamento · 3 segurança · 4 onde morar */
export type Theme = 0 | 1 | 2 | 3 | 4
export const QUIZ: Theme = 4

/** Mesmo resultado do NeighborhoodMap: dashboard/morar.html com
    r=6000, e=30000, q=2, n=0020302, m=x. Primeiro da lista e os outros nove. */
export const FIRST = 75
export const OTHERS = [42, 94, 96, 74, 86, 97, 81, 76, 100]

export type LandmarkId = 'castelao' | 'farol'
const LANDMARKS: Record<LandmarkId, { file: string; at: [number, number]; radius: number }> = {
  /* Posições de dashboard/historias.js (MARCOS). */
  castelao: { file: 'arena-castelao.glb', at: project(-3.8067, -38.5217), radius: 1.55 },
  farol: { file: 'farol-do-mucuripe.glb', at: project(-3.7078217, -38.4704039), radius: 1.55 },
}
/** Raio do pedestal dentro dos arquivos. */
const PEDESTAL = 34

/** Altura da faixa n (1 a 5): degraus iguais, porque a faixa é ordem, não medida. */
const STEP = 0.52
const heightOf = (band: number) => band * STEP
const FLAT = heightOf(2)

const SUN = new Vector3(-0.80, 0.56, -0.42).normalize()
const EL_MIN = 0.62
const EL_MAX = 1.22
/** Pose inicial: quase de frente para o norte, com um pouco do lado do sol. */
export const HOME = { az: -0.2, el: 0.92 }
const FOV = 24

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v))
const smooth = (t: number) => t * t * (3 - 2 * t)
/** Sobe, passa um tico do ponto e assenta. */
const settle = (t: number) => {
  const c = 1.35
  return 1 + (c + 1) * (t - 1) ** 3 + c * (t - 1) ** 2
}

interface LotState {
  from: [number, number, number, number, number]
  to: [number, number, number, number, number]
  now: [number, number, number, number, number]
  start: number
  span: number
  dip: number
  glow: number
}

export interface Anchor {
  x: number
  y: number
  visible: boolean
}

export interface CityOptions {
  canvas: HTMLCanvasElement
  still: boolean
  /** Celular: menos malha, sombra menor, menos gente. */
  light: boolean
  /** Retângulo livre para a cidade, em px do canvas. */
  frame: (width: number, height: number) => { x: number; y: number; w: number; h: number }
  onHover: (id: number | null) => void
  /** Primeiro arrasto, toque ou clique. */
  onTouch: () => void
  /** Depois de cada quadro: posiciona rótulos HTML. */
  onDraw: (at: { hover: Anchor | null; answer: Anchor; sea: Anchor; north: number }) => void
}

export interface City {
  setTheme: (theme: Theme) => void
  setMoving: (moving: boolean) => void
  setHover: (id: number | null) => void
  showLandmark: (id: LandmarkId | null) => Promise<void>
  recenter: () => void
  dispose: () => void
}

export function createCity(o: CityOptions): City {
  const scene = new Scene()
  const camera = new PerspectiveCamera(FOV, 1, 4, 220)
  const paper = paperTexture()
  const state = stateTexture()
  const shore = shoreTexture(o.light ? 96 : 144)
  const shared: Shared = {
    uPaper: { value: paper },
    uSun: { value: SUN },
    uTime: { value: 0 },
    uView: { value: new Vector2(1, 1) },
    uClose: { value: 0 },
  }

  const { lots, geometry } = buildLots(o.light ? 85 : 42)
  const indexOf = new Map(lots.map((l, i) => [l.id, i]))
  const mats: Material[] = []
  const keep = <M extends Material>(m: M) => {
    mats.push(m)
    return m
  }

  const city = new Mesh(geometry, keep(lotMaterial(shared, state)))
  city.customDepthMaterial = keep(lotDepthMaterial(state))
  city.castShadow = city.receiveShadow = true
  city.frustumCulled = false

  const ground = new Mesh(new PlaneGeometry(84, 84).rotateX(-Math.PI / 2), keep(groundMaterial(shared, shore)))
  ground.position.y = -0.015
  ground.receiveShadow = true
  const people = new People(lots, keep(paperMaterial(shared, '#FFF8E9', true)), FIRST, o.light)

  const sun = new DirectionalLight(0xffffff, 1)
  sun.castShadow = true
  sun.shadow.mapSize.setScalar(o.light ? 1024 : 2048)
  /** A sombra cobre a cidade toda ou, de perto, só o entorno da maquete. */
  const aimSun = (at: Vector3 | null) => {
    const r = at ? 7 : 23
    sun.target.position.set(at?.x ?? 0, 0, at?.z ?? 0)
    sun.position.copy(SUN).multiplyScalar(50).add(sun.target.position)
    Object.assign(sun.shadow.camera, { left: -r, right: r, top: at ? r : 20, bottom: at ? -r : -20, near: 10, far: 90 })
    sun.shadow.camera.updateProjectionMatrix()
    sun.shadow.normalBias = at ? 0.012 : 0.03
  }
  sun.shadow.bias = -0.0006
  aimSun(null)
  sun.shadow.radius = o.light ? 1.6 : 2.6
  scene.add(ground, city, people.mesh, sun, sun.target)

  /* ---------- bairros: altura e tom ---------- */
  const zero = (): LotState['now'] => [0, 0, 0, 0, 0]
  const cells: LotState[] = lots.map(() => ({ from: zero(), to: zero(), now: zero(), start: 0, span: 1, dip: 0, glow: 0 }))
  const data = state.image.data as Float32Array
  let theme: Theme | null = null
  let hover = -1
  /* Dois relógios: o da troca de tema sempre anda; o do passeio pode parar. */
  let clock = 0
  let stroll = 0
  let settleAt = 0
  let moving = !o.still

  const ramp = RAMP.map(rgb)
  const orange = rgb(ANSWER)
  const goal = (lot: Lot, t: Theme): LotState['to'] => {
    if (t === QUIZ) {
      if (lot.id === FIRST) return [orange.x, orange.y, orange.z, heightOf(4.6), 1]
      const c = OTHERS.includes(lot.id) ? ramp[3] : ramp[0]
      return [c.x, c.y, c.z, OTHERS.includes(lot.id) ? heightOf(3) : heightOf(0.8), 0]
    }
    const band = t === 0 ? 2 : lot.levels[t - 1]
    /* Na cidade inteira cada lote tem um verde um pouco diferente, como talhões. */
    const c = t === 0 ? ramp[1].clone().lerp(ramp[2], 0.15 + noise(lot.id + 60) * 0.85) : ramp[band]
    return [c.x, c.y, c.z, t === 0 ? FLAT : heightOf(band + 1), 0]
  }
  /** Quando a onda chega: oeste→leste, leste→oeste, norte→sul; as outras, do centro. */
  const arrival = (lot: Lot, t: Theme) => {
    const east = clamp(lot.x / 34 + 0.5, 0, 1)
    if (t === 1) return east * 1.7
    if (t === 2) return (1 - east) * 1.7
    if (t === 3) return clamp(lot.z / 29 + 0.5, 0, 1) * 1.7
    return (Math.hypot(lot.x, lot.z) / 21) * 1.5 + noise(lot.id + 600) * 0.25
  }

  const setTheme = (t: Theme) => {
    if (t === theme) return
    const birth = theme === null
    theme = t
    settleAt = clock
    lots.forEach((lot, i) => {
      const c = cells[i]
      c.from = [...c.now]
      c.to = goal(lot, t)
      if (birth) c.from = [c.to[0] * 0.55, c.to[1] * 0.7, c.to[2] * 0.7, 0, c.to[4]]
      c.start = clock + arrival(lot, t) * (birth ? 1.5 : 1)
      c.span = birth ? 1.1 : 0.85
      c.dip = birth ? 0 : 0.16
      if (o.still) {
        c.start = clock - 9
        c.dip = 0
      }
      settleAt = Math.max(settleAt, c.start + c.span)
    })
    stage.invalidate()
  }

  const updateLots = (dt: number) => {
    cells.forEach((c, i) => {
      const t = clamp((clock - c.start) / c.span, 0, 1)
      const k = settle(t)
      const f = smooth(t)
      for (let n = 0; n < 5; n++) c.now[n] = c.from[n] + (c.to[n] - c.from[n]) * (n === 3 ? k : f)
      if (t > 0 && t < 1) c.now[3] -= Math.sin(t * Math.PI) * c.dip
      const want = i === hover ? 1 : 0
      c.glow = o.still ? want : c.glow + (want - c.glow) * (1 - Math.exp(-dt * 14))
      if (Math.abs(want - c.glow) < 0.004) c.glow = want
      data.set(c.now.slice(0, 4), i * 4)
      data[(LANES + i) * 4] = c.glow
      data[(LANES + i) * 4 + 1] = c.now[4]
    })
    state.needsUpdate = true
  }
  const glowing = () => cells.some((c, i) => c.glow !== (i === hover ? 1 : 0))

  /* ---------- câmera ---------- */
  let W = 1
  let H = 1
  let fitDist = 80
  const fitCenter = new Vector3()
  const orbit = { az: HOME.az, el: HOME.el, dist: 80, target: new Vector3(), ox: 0, oy: 0 }
  const want = { az: HOME.az, el: HOME.el }
  const spin = { az: 0, el: 0 }
  let focus: { id: LandmarkId; at: Vector3 } | null = null
  const v = new Vector3()

  const place = (az: number, el: number, dist: number, target: Vector3) => {
    camera.position.set(
      target.x + Math.sin(az) * Math.cos(el) * dist,
      target.y + Math.sin(el) * dist,
      target.z + Math.cos(az) * Math.cos(el) * dist,
    )
    camera.lookAt(target)
    camera.updateMatrixWorld()
  }

  /** Distância em que a cidade, na pose inicial, cabe no retângulo livre. */
  const fit = () => {
    const box = o.frame(W, H)
    camera.clearViewOffset()
    camera.aspect = W / H
    camera.updateProjectionMatrix()
    const pts = lots.flatMap((l) => l.ring.filter((_, i) => i % 6 === 0))
    let lo = 20
    let hi = 200
    let b = [0, 0, 0, 0]
    for (let k = 0; k < 16; k++) {
      const mid = (lo + hi) / 2
      place(HOME.az, HOME.el, mid, fitCenter)
      b = [9, -9, 9, -9]
      for (const [x, z] of pts) {
        v.set(x, 1, z).project(camera)
        b = [Math.min(b[0], v.x), Math.max(b[1], v.x), Math.min(b[2], v.y), Math.max(b[3], v.y)]
      }
      if (((b[1] - b[0]) / 2) * W > box.w || ((b[3] - b[2]) / 2) * H > box.h) lo = mid
      else hi = mid
    }
    fitDist = hi
    orbit.ox = -(box.x + box.w / 2 - ((b[0] + b[1]) / 4 + 0.5) * W)
    orbit.oy = -(box.y + box.h / 2 - (0.5 - (b[2] + b[3]) / 4) * H)
    camera.setViewOffset(W, H, orbit.ox, orbit.oy, W, H)
    if (!focus) orbit.dist = fitDist
  }

  const updateCamera = (dt: number): boolean => {
    if (!drag) {
      want.az += spin.az * dt
      want.el = clamp(want.el + spin.el * dt, EL_MIN, EL_MAX)
      const brake = Math.exp(-dt * 3.2)
      spin.az *= brake
      spin.el *= brake
      if (Math.abs(spin.az) + Math.abs(spin.el) < 0.004) spin.az = spin.el = 0
    }
    const near = focus ? (o.light ? 17 : 14) : fitDist
    const target = focus ? focus.at : fitCenter
    const sway = moving && !focus ? Math.sin(stroll * 0.16) * 0.05 : 0
    const k = o.still ? 1 : 1 - Math.exp(-dt * 3.4)
    const turn = o.still || drag ? 1 : 1 - Math.exp(-dt * 7)
    orbit.az += (want.az + sway - orbit.az) * turn
    orbit.el += (want.el - orbit.el) * turn
    orbit.dist += (near - orbit.dist) * k
    orbit.target.lerp(target, k)
    shared.uClose.value += ((focus ? 1 : 0) - shared.uClose.value) * k
    place(orbit.az, orbit.el, orbit.dist, orbit.target)
    return spin.az !== 0 || spin.el !== 0 || Math.abs(orbit.dist - near) > 0.02 ||
      orbit.target.distanceTo(target) > 0.01 || Math.abs(want.az - orbit.az) > 0.001 && !moving ||
      Math.abs(want.el - orbit.el) > 0.001
  }

  /* ---------- apontar um bairro ---------- */
  const pick = (px: number, py: number): number => {
    const dir = v.set((px / W) * 2 - 1, 1 - (py / H) * 2, 0.5).unproject(camera).sub(camera.position).normalize()
    const p = camera.position
    let best = Infinity
    let found = -1
    lots.forEach((lot, i) => {
      const h = cells[i].now[3]
      if (h < 0.05) return
      const t = (h - p.y) / dir.y
      if (t > 0 && t < best && inside(lot.ring, p.x + dir.x * t, p.z + dir.z * t)) {
        best = t
        found = i
      }
      /* paredes */
      for (let a = 0, b = lot.ring.length - 1; a < lot.ring.length; b = a++) {
        const [x1, z1] = lot.ring[b]
        const ex = lot.ring[a][0] - x1
        const ez = lot.ring[a][1] - z1
        const den = dir.x * ez - dir.z * ex
        if (Math.abs(den) < 1e-9) continue
        const s = ((x1 - p.x) * ez - (z1 - p.z) * ex) / den
        const u = ((x1 - p.x) * dir.z - (z1 - p.z) * dir.x) / den
        const y = p.y + dir.y * s
        if (s > 0 && s < best && u >= 0 && u <= 1 && y >= 0 && y <= h) {
          best = s
          found = i
        }
      }
    })
    return found
  }
  const point = (i: number) => {
    if (i === hover) return
    hover = i
    o.onHover(i < 0 ? null : lots[i].id)
    stage.invalidate()
  }

  let drag: { id: number; x: number; y: number; t: number; far: boolean; touch: boolean; x0: number; y0: number } | null = null
  const local = (e: PointerEvent): [number, number] => {
    const r = o.canvas.getBoundingClientRect()
    return [e.clientX - r.left, e.clientY - r.top]
  }
  const down = (e: PointerEvent) => {
    if (e.button !== 0 || drag) return
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t: e.timeStamp, far: false, touch: e.pointerType !== 'mouse' }
    spin.az = spin.el = 0
  }
  const move = (e: PointerEvent) => {
    if (!drag) {
      if (e.pointerType === 'mouse') point(pick(...local(e)))
      return
    }
    if (e.pointerId !== drag.id) return
    if (!drag.far && Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) < 6) return
    if (!drag.far) {
      drag.far = true
      o.canvas.setPointerCapture(e.pointerId)
      o.canvas.dataset.drag = ''
      point(-1)
      o.onTouch()
    }
    const dt = Math.max(0.004, (e.timeStamp - drag.t) / 1000)
    const da = -(e.clientX - drag.x) * (drag.touch ? 0.009 : 0.0055)
    /* No toque o eixo vertical é da página. */
    const de = drag.touch ? 0 : (e.clientY - drag.y) * 0.004
    want.az += da
    want.el = clamp(want.el + de, EL_MIN, EL_MAX)
    spin.az = spin.az * 0.6 + clamp(da / dt, -4, 4) * 0.4
    spin.el = spin.el * 0.6 + clamp(de / dt, -2, 2) * 0.4
    drag.x = e.clientX
    drag.y = e.clientY
    drag.t = e.timeStamp
    stage.invalidate()
  }
  const up = (e: PointerEvent) => {
    if (!drag || e.pointerId !== drag.id) return
    const { far, touch, t } = drag
    drag = null
    delete o.canvas.dataset.drag
    if (o.still || e.timeStamp - t > 90) spin.az = spin.el = 0
    if (!far && e.type === 'pointerup') {
      const i = pick(...local(e))
      point(touch && i === hover ? -1 : i)
      o.onTouch()
    }
    stage.invalidate()
  }
  const leave = (e: PointerEvent) => {
    if (e.pointerType === 'mouse' && !drag) point(-1)
  }
  const { canvas } = o
  canvas.addEventListener('pointerdown', down)
  canvas.addEventListener('pointermove', move)
  canvas.addEventListener('pointerup', up)
  canvas.addEventListener('pointercancel', up)
  canvas.addEventListener('pointerleave', leave)

  /* ---------- maquetes ---------- */
  const loaded = new Map<LandmarkId, Group>()
  let landing: { group: Group; t: number } | null = null
  let alive = true
  let asked: LandmarkId | null = null

  const baseUnder = (x: number, z: number, r: number) => {
    let h = 0
    for (let k = 0; k <= 12; k++) {
      const a = (k / 12) * Math.PI * 2
      const d = k === 12 ? 0 : r * 0.92
      lots.forEach((l, i) => {
        if (inside(l.ring, x + Math.cos(a) * d, z + Math.sin(a) * d)) h = Math.max(h, cells[i].now[3])
      })
    }
    return h
  }

  const load = async (id: LandmarkId): Promise<Group> => {
    const ready = loaded.get(id)
    if (ready) return ready
    const [{ GLTFLoader }, { MeshoptDecoder }] = await Promise.all([
      import('three/examples/jsm/loaders/GLTFLoader.js'),
      import('three/examples/jsm/libs/meshopt_decoder.module.js'),
    ])
    const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
    const { file, at, radius } = LANDMARKS[id]
    const gltf = await loader.loadAsync(`${import.meta.env.BASE_URL}models/${file}`)
    repaint(gltf.scene)
    const group = new Group()
    gltf.scene.scale.setScalar(radius / PEDESTAL)
    group.add(gltf.scene)
    group.position.set(toX(at[0]), 0, toZ(at[1]))
    loaded.set(id, group)
    return group
  }

  /** Troca os materiais do arquivo por papel fosco nas cores do site. */
  const byColor = new Map<string, ShaderMaterial>()
  const repaint = (root: Object3D) => {
    root.traverse((node) => {
      const mesh = node as Mesh
      if (!mesh.isMesh) return
      const old = mesh.material as Material & { map?: { dispose: () => void } | null; color?: { r: number; g: number; b: number } }
      const tone = toneFor(old.name, old.color)
      if (!byColor.has(tone)) byColor.set(tone, keep(paperMaterial(shared, tone)))
      mesh.material = byColor.get(tone)!
      mesh.castShadow = mesh.receiveShadow = true
      old.map?.dispose()
      old.dispose()
    })
  }

  const showLandmark = async (id: LandmarkId | null) => {
    asked = id
    if (!id) {
      loaded.forEach((g) => scene.remove(g))
      landing = null
      if (focus) want.el = HOME.el
      focus = null
      aimSun(null)
      stage.invalidate()
      return
    }
    const group = await load(id)
    if (!alive || asked !== id) return
    loaded.forEach((g) => scene.remove(g))
    scene.add(group)
    landing = { group, t: o.still ? 1 : 0 }
    focus = { id, at: new Vector3(group.position.x, 1.6, group.position.z) }
    want.el = 0.68
    aimSun(focus.at)
    stage.invalidate()
  }

  /* ---------- quadro ---------- */
  const anchor = (x: number, y: number, z: number): Anchor => {
    v.set(x, y, z).project(camera)
    const px = (v.x * 0.5 + 0.5) * W
    const py = (0.5 - v.y * 0.5) * H
    return { x: px, y: py, visible: v.z < 1 && px > 0 && px < W && py > 0 && py < H }
  }

  const stage: Stage = createStage({
    canvas,
    shadows: true,
    maxDpr: o.light ? 1.5 : 1.75,
    onResize: (w, h) => {
      W = w
      H = h
      stage.renderer.getDrawingBufferSize(shared.uView.value)
      fit()
    },
    frame: (dt) => {
      clock += dt
      if (moving) stroll += dt
      shared.uTime.value = stroll
      updateLots(dt)
      const flying = updateCamera(dt)
      people.update(stroll, (i) => cells[i].now[3], (o.light ? 1.05 : 0.86) * (1 - shared.uClose.value))
      if (landing) {
        landing.t = Math.min(1, landing.t + dt / 1.5)
        const { group, t } = landing
        const e = 1 - (1 - t) ** 3
        const base = baseUnder(group.position.x, group.position.z, 1.5)
        group.position.y = base + (1 - e) * 7
        group.scale.setScalar(0.55 + 0.45 * e)
        if (focus) focus.at.y = base + (o.light ? 0.2 : 0.7)
      }
      stage.renderer.render(scene, camera)
      const h = hover >= 0 ? lots[hover] : null
      const first = lots[indexOf.get(FIRST)!]
      o.onDraw({
        hover: h && anchor(h.x, cells[hover].now[3], h.z),
        answer: anchor(first.x, cells[indexOf.get(FIRST)!].now[3] + 0.2, first.z),
        sea: anchor(-1.8, 0, -17.6),
        north: orbit.az,
      })
      return moving || flying || clock < settleAt || glowing() || (!!landing && landing.t < 1)
    },
  })

  return {
    setTheme,
    setMoving: (m) => {
      moving = m && !o.still
      stage.invalidate()
    },
    setHover: (id) => point(id === null ? -1 : (indexOf.get(id) ?? -1)),
    showLandmark,
    recenter: () => {
      /* Volta pelo caminho mais curto, sem desfazer voltas inteiras. */
      const turns = Math.round((want.az - HOME.az) / (Math.PI * 2)) * Math.PI * 2
      want.az = HOME.az + turns
      want.el = focus ? 0.68 : HOME.el
      spin.az = spin.el = 0
      stage.invalidate()
    },
    dispose: () => {
      alive = false
      canvas.removeEventListener('pointerdown', down)
      canvas.removeEventListener('pointermove', move)
      canvas.removeEventListener('pointerup', up)
      canvas.removeEventListener('pointercancel', up)
      canvas.removeEventListener('pointerleave', leave)
      loaded.forEach((g) => g.traverse((n) => {
        if ((n as Mesh).isMesh) (n as Mesh<BufferGeometry>).geometry.dispose()
      }))
      people.dispose()
      geometry.dispose()
      ground.geometry.dispose()
      sun.dispose()
      mats.forEach((m) => m.dispose())
      for (const t of [paper, state, shore]) t.dispose()
      stage.dispose()
    },
  }
}

/** Cor da maquete pelo nome do material de origem; o resto vai pela claridade. */
function toneFor(name: string, color?: { r: number; g: number; b: number }): string {
  const rules: [RegExp, string][] = [
    [/Pedestal/, '#E4D1AB'],
    /* copas das árvores do Castelão */
    [/ffffff_r90/, '#40825C'],
    [/Agua|Mar_/, '#1D734F'],
    [/Espuma|Friso|Faixa|Vela|Cobertura/, '#FFF8E9'],
    [/Areia/, '#E4D1AB'],
    [/Gramado|Grama/, '#579254'],
    [/Folha|Copa|7f8a3a/, '#40825C'],
    [/Terra|Rua|Calcada|Piso/, '#C9C48F'],
    [/Asfalto/, '#55623D'],
    [/Reboco_Amarelo/, '#EBAD5B'],
    [/Telha/, '#B89B62'],
    [/Arquibancada/, '#81AA6E'],
    [/Vidro_Lanterna/, '#FFF8E9'],
    [/Vidro|Esquadrias/, '#1D734F'],
    [/Casas/, '#F5DDAF'],
    [/Pessoas/, '#FFF8E9'],
  ]
  for (const [re, tone] of rules) if (re.test(name)) return tone
  const l = color ? color.r * 0.3 + color.g * 0.6 + color.b * 0.1 : 0.5
  return l > 0.7 ? '#FFF8E9' : l > 0.4 ? '#E4D1AB' : l > 0.2 ? '#A9B27E' : l > 0.08 ? '#55623D' : '#0D502A'
}
