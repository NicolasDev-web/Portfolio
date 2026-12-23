import {
  BufferAttribute, BufferGeometry, CanvasTexture, Color, CylinderGeometry, DoubleSide, DynamicDrawUsage,
  ExtrudeGeometry, Group, InstancedBufferAttribute, InstancedBufferGeometry, InstancedMesh, LinearMipmapLinearFilter,
  Matrix4, Mesh, MeshBasicMaterial, PerspectiveCamera, PlaneGeometry, Quaternion, Scene, ShaderMaterial, ShapePath,
  SphereGeometry, SRGBColorSpace, Vector2, Vector3, Vector4,
} from 'three'
import type { Material, Texture } from 'three'
import { ITEMS, LANES, LINKS, MONTH_COUNT } from '../data/heroGraph'
import { LETTERS } from '../data/heroLetters'
import { createStage, SCENE } from '../three/stage'
import {
  FONT_CAP, PX, groundY, laneX, monthDepth, projectGround, shadowOf, sunAt, unproject,
} from './field'
import type { FieldLayout, FieldState } from './field'
import { CROUCHING, FIGURE_BOX, FIGURE_SCALE, FIGURE_SPOTS, STANDING } from './figures'
import type { Figure } from './figures'
import {
  bladeFragment, bladeVertex, chalkFragment, chalkVertex, figureShadowFragment, figureShadowVertex, groundFragment,
  groundVertex, letterFragment, letterVertex, stakeShadowFragment,
} from './shaders'

/* As cores vão aos shaders sem converter: a conta é toda em sRGB. */
const raw = (hex: string) => {
  const n = parseInt(hex.slice(1), 16)
  return new Vector3((n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255)
}

/** Contorno da letra (M L H V Q Z, absolutos) para o three. */
function toPath(d: string): ShapePath {
  const path = new ShapePath()
  let x = 0
  let y = 0
  for (const [, cmd, args] of d.matchAll(/([MLHVQZ])([^MLHVQZ]*)/g)) {
    const n = (args.match(/-?[\d.]+/g) ?? []).map(Number)
    if (cmd === 'Z') path.currentPath?.closePath()
    else if (cmd === 'H') n.forEach((v) => path.lineTo((x = v), y))
    else if (cmd === 'V') n.forEach((v) => path.lineTo(x, (y = v)))
    else if (cmd === 'Q') {
      for (let i = 0; i < n.length; i += 4) path.quadraticCurveTo(n[i], n[i + 1], (x = n[i + 2]), (y = n[i + 3]))
    } else {
      for (let i = 0; i < n.length; i += 2) {
        x = n[i]
        y = n[i + 1]
        if (cmd === 'M' && i === 0) path.moveTo(x, y)
        else path.lineTo(x, y)
      }
    }
  }
  return path
}

/** Borda em volta da máscara, para o desfoque não vazar. */
const PAD = 0.1

function wordMask(l: FieldLayout): CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = 1024
  canvas.height = 256
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = '#000'
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  const pad = l.cap * PAD
  const sx = canvas.width / (l.wordW + pad * 2)
  const sy = canvas.height / (l.cap + pad * 2)
  const u = l.cap / FONT_CAP
  ctx.fillStyle = '#fff'
  ctx.strokeStyle = '#fff'
  ctx.lineWidth = 22
  for (const g of l.glyphs) {
    ctx.setTransform(u * sx, 0, 0, -u * sy, (g.x - l.wordX + pad) * sx, (l.cap + pad) * sy)
    const shape = new Path2D(LETTERS[g.char]?.d ?? '')
    ctx.fill(shape)
    ctx.stroke(shape)
  }
  const texture = new CanvasTexture(canvas)
  texture.minFilter = LinearMipmapLinearFilter
  return texture
}

function figureTexture(figure: Figure): CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = 128
  canvas.height = 256
  const ctx = canvas.getContext('2d')!
  ctx.scale(canvas.width / FIGURE_BOX.w, canvas.height / FIGURE_BOX.h)
  for (const part of figure.parts) {
    ctx.fillStyle = part.fill
    ctx.fill(new Path2D(part.d))
  }
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  texture.minFilter = LinearMipmapLinearFilter
  texture.anisotropy = 4
  return texture
}

/** Fitas de largura fixa em px, coladas no chão. */
class Chalk {
  readonly geometry = new BufferGeometry()
  private pos: Float32Array
  private line: Float32Array
  private count = 0
  private max: number

  constructor(max: number) {
    this.max = max
    this.pos = new Float32Array(max * 4 * 3)
    this.line = new Float32Array(max * 4 * 4)
    const index = new Uint16Array(max * 6)
    for (let i = 0; i < max; i++) index.set([0, 1, 2, 2, 1, 3].map((v) => v + i * 4), i * 6)
    this.geometry.setAttribute('position', new BufferAttribute(this.pos, 3).setUsage(DynamicDrawUsage))
    this.geometry.setAttribute('aLine', new BufferAttribute(this.line, 4).setUsage(DynamicDrawUsage))
    this.geometry.setIndex(new BufferAttribute(index, 1))
  }

  reset() {
    this.count = 0
  }

  /** `points` em px da tela. */
  strip(l: FieldLayout, points: [number, number][], width: number, alpha: number, dashed = false) {
    let along = 0
    const top = l.horizon + 1
    let prev: number[] | null = null
    points.forEach(([x, y], i) => {
      const [ax, ay] = points[Math.max(0, i - 1)]
      const [bx, by] = points[Math.min(points.length - 1, i + 1)]
      const len = Math.hypot(bx - ax, by - ay) || 1
      const nx = (-(by - ay) / len) * width
      const ny = ((bx - ax) / len) * width
      if (i) along += Math.hypot(x - points[i - 1][0], y - points[i - 1][1])
      const cur: number[] = []
      for (const side of [-1, 1]) {
        const g = unproject(l, x + nx * side, Math.max(top, y + ny * side))
        cur.push(g.x, groundY(l, g.x, g.d) + 0.004, -g.d, side, along)
      }
      if (prev && this.count < this.max) {
        const q = [...prev, ...cur]
        for (let v = 0; v < 4; v++) {
          const o = this.count * 4 + v
          this.pos.set(q.slice(v * 5, v * 5 + 3), o * 3)
          this.line.set([q[v * 5 + 3], q[v * 5 + 4], alpha, dashed ? 1 : 0], o * 4)
        }
        this.count++
      }
      prev = cur
    })
  }

  segment(l: FieldLayout, a: [number, number], b: [number, number], width: number, alpha: number, dashed = false) {
    const n = Math.max(1, Math.min(16, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 60)))
    this.strip(l, Array.from({ length: n + 1 }, (_, i): [number, number] => [a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n]), width, alpha, dashed)
  }

  commit() {
    this.geometry.setDrawRange(0, this.count * 6)
    this.geometry.attributes.position.needsUpdate = true
    this.geometry.attributes.aLine.needsUpdate = true
  }
}

function random(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }
}

export interface HeroScene {
  invalidate: () => void
  /** Refaz o que depende do tamanho da tela ou da palavra. */
  rebuild: () => void
  dispose: () => void
}

export function createHeroScene(canvas: HTMLCanvasElement, state: FieldState, onFirstFrame: () => void): HeroScene {
  const scene = new Scene()
  const camera = new PerspectiveCamera(40, 1, 1, 200)
  camera.matrixAutoUpdate = false

  const mask = { value: null as Texture | null }
  const shared = {
    uD: { value: 1 },
    uSpread: { value: 1 },
    uWord: { value: new Vector4() },
    uSun: { value: new Vector2() },
    uMask: mask,
    uMonths: { value: new Vector2() },
    uFront: { value: 2 },
    uPhase: { value: 0 },
    uOlive: { value: raw('#7C9150') },
    uGreen: { value: raw('#56793F') },
    uDeep: { value: raw('#3C6236') },
    uShadow: { value: new Vector3(0.53, 0.58, 0.56) },
    uMist: { value: raw(SCENE.sky) },
  }
  const cursorUniform = { value: new Vector3() }
  const lanes = { value: new Vector4() }

  const groundMaterial = new ShaderMaterial({ vertexShader: groundVertex, fragmentShader: groundFragment, side: DoubleSide, uniforms: { ...shared, uLanes: lanes } })
  const bladeMaterial = new ShaderMaterial({
    vertexShader: bladeVertex, fragmentShader: bladeFragment, side: DoubleSide,
    uniforms: { ...shared, uCursor: cursorUniform, uTall: { value: 1 } },
  })
  const letterMaterial = new ShaderMaterial({
    vertexShader: letterVertex, fragmentShader: letterFragment,
    uniforms: {
      uFace: { value: raw(SCENE.olive) }, uSide: { value: raw('#46552F') }, uRim: { value: raw('#C6CD93') }, uSpan: { value: new Vector2() },
    },
  })
  /* Riscos e sombras passam por cima do capim: precisam ser nítidos. */
  const flat = { transparent: true, depthWrite: false, depthTest: false, side: DoubleSide }
  const chalkMaterial = new ShaderMaterial({ vertexShader: chalkVertex, fragmentShader: chalkFragment, uniforms: { uColor: { value: raw(SCENE.paper) } }, ...flat })
  const stakeShadowMaterial = new ShaderMaterial({ vertexShader: chalkVertex, fragmentShader: stakeShadowFragment, uniforms: { uColor: { value: raw('#2A3D22') } }, ...flat })
  const tapeMaterial = new MeshBasicMaterial({ color: SCENE.paper, side: DoubleSide, transparent: true })

  const ground = new Mesh(new BufferGeometry(), groundMaterial)
  const blades = new Mesh(new InstancedBufferGeometry() as BufferGeometry, bladeMaterial)
  const word = new Group()
  const links = new Chalk(LINKS.length * 17)
  const live = new Chalk(140)
  const linkMesh = new Mesh(links.geometry, chalkMaterial)
  const liveMesh = new Mesh(live.geometry, chalkMaterial)

  /* Estacas: haste listrada de baliza e uma bola, um lote de cada. */
  const rodGeometry = new CylinderGeometry(0.0145, 0.0145, 1, 6, 6).translate(0, 0.5, 0)
  const cream = new Color(SCENE.paper)
  const dark = new Color(SCENE.forest)
  {
    const y = rodGeometry.attributes.position
    const tones = new Float32Array(y.count * 3)
    for (let i = 0; i < y.count; i++) (Math.round(y.getY(i) * 6) % 2 ? dark : cream).toArray(tones, i * 3)
    rodGeometry.setAttribute('color', new BufferAttribute(tones, 3))
  }
  const ballGeometry = new SphereGeometry(0.038, 18, 12)
  {
    const y = ballGeometry.attributes.position
    const tones = new Float32Array(y.count * 3)
    for (let i = 0; i < y.count; i++) {
      const k = 0.62 + 0.38 * Math.min(1, Math.max(0, y.getY(i) / 0.038 + 0.75))
      tones.set([k, k, k], i * 3)
    }
    ballGeometry.setAttribute('color', new BufferAttribute(tones, 3))
  }
  const stakeMaterial = new MeshBasicMaterial({ vertexColors: true, transparent: true })
  const rods = new InstancedMesh(rodGeometry, stakeMaterial, ITEMS.length)
  const balls = new InstancedMesh(ballGeometry, stakeMaterial, ITEMS.length)
  const accent = new Color(SCENE.accent)
  ITEMS.forEach((_, i) => balls.setColorAt(i, cream))

  const stakeShadow = new BufferGeometry()
  const shadowPos = new Float32Array(ITEMS.length * 12)
  const shadowLine = new Float32Array(ITEMS.length * 16)
  stakeShadow.setAttribute('position', new BufferAttribute(shadowPos, 3).setUsage(DynamicDrawUsage))
  stakeShadow.setAttribute('aLine', new BufferAttribute(shadowLine, 4).setUsage(DynamicDrawUsage))
  stakeShadow.setIndex(ITEMS.flatMap((_, i) => [0, 1, 2, 2, 1, 3].map((v) => v + i * 4)))
  const stakeShadowMesh = new Mesh(stakeShadow, stakeShadowMaterial)

  const people = [STANDING, CROUCHING].map((figure) => {
    const map = figureTexture(figure)
    const body = new Mesh(new PlaneGeometry(1, 1), new MeshBasicMaterial({ map, transparent: true, alphaTest: 0.08 }))
    const shade = new Mesh(
      new PlaneGeometry(1, 1),
      new ShaderMaterial({ vertexShader: figureShadowVertex, fragmentShader: figureShadowFragment, uniforms: { uMap: { value: map }, uColor: { value: raw('#22361E') } }, ...flat }),
    )
    return { figure, body, shade, map }
  })
  const tape = new Mesh(new BufferGeometry(), tapeMaterial)

  scene.add(ground, linkMesh, stakeShadowMesh, ...people.map((p) => p.shade), liveMesh, blades, word, rods, balls, ...people.map((p) => p.body), tape)
  scene.traverse((o) => {
    o.frustumCulled = false
  })
  linkMesh.renderOrder = 1
  stakeShadowMesh.renderOrder = 2
  people.forEach((p) => {
    p.shade.renderOrder = 2
    p.body.renderOrder = 5
  })
  liveMesh.renderOrder = 3
  rods.renderOrder = 4
  balls.renderOrder = 4
  tape.renderOrder = 6

  let letterKey = ''
  let sunFor = -1

  const buildGround = (l: FieldLayout) => {
    const cols = 40
    const rows = 48
    const pos: number[] = []
    const index: number[] = []
    const bottom = l.h + 40
    for (let r = 0; r <= rows; r++) {
      /* Linhas igualmente espaçadas na tela; a primeira é a crista. */
      const sy = l.horizon + ((bottom - l.horizon) * r) / rows
      const d = r ? unproject(l, l.w / 2, sy).d : l.D
      const half = ((l.w / 2 + 30) * d) / l.f
      for (let c = 0; c <= cols; c++) {
        const x = ((c / cols) * 2 - 1) * half
        pos.push(x, groundY(l, x, d), -d)
        if (r && c) {
          const i = r * (cols + 1) + c
          index.push(i - cols - 2, i - 1, i - cols - 1, i - cols - 1, i - 1, i)
        }
      }
    }
    ground.geometry.dispose()
    ground.geometry = new BufferGeometry()
    ground.geometry.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3))
    ground.geometry.setIndex(index)
  }

  const buildBlades = (l: FieldLayout) => {
    const count = Math.round(Math.min(l.small ? 6500 : 21000, (l.w * (l.h - l.horizon)) / (l.small ? 24 : 26)))
    const next = random(7)
    const base = new Float32Array(count * 3)
    const rnd = new Float32Array(count * 4)
    for (let i = 0; i < count; i++) {
      /* Parte sempre na crista, para o horizonte ter borda de capim. */
      const edge = i < count * 0.09
      const sy = edge ? l.horizon + 0.5 + next() * 5 : l.horizon + (l.h + 26 - l.horizon) * next()
      const d = Math.min(l.D - 0.001, unproject(l, l.w / 2, sy).d)
      const x = ((next() * 2 - 1) * (l.w / 2 + 20) * d) / l.f
      base.set([x, groundY(l, x, d) - 0.004, -d], i * 3)
      rnd.set([edge ? next() * 0.6 : next(), next(), next(), next()], i * 4)
    }
    const geometry = new InstancedBufferGeometry()
    geometry.setAttribute('position', new BufferAttribute(new Float32Array([-1, 0, 0, 1, 0, 0, -0.75, 0.5, 0, 0.75, 0.5, 0, 0, 1, 0]), 3))
    geometry.setIndex([0, 1, 2, 2, 1, 3, 2, 3, 4])
    geometry.setAttribute('aBase', new InstancedBufferAttribute(base, 3))
    geometry.setAttribute('aRnd', new InstancedBufferAttribute(rnd, 4))
    geometry.instanceCount = count
    blades.geometry.dispose()
    blades.geometry = geometry
  }

  const buildWord = (l: FieldLayout) => {
    word.children.forEach((m) => (m as Mesh).geometry.dispose())
    word.clear()
    const u = l.cap / PX / FONT_CAP
    /* O chanfro engrossa os fios da Bodoni, finos demais para a tela. */
    const bevel = Math.max(4, 0.55 / (u * PX))
    for (const g of l.glyphs) {
      const outline = LETTERS[g.char]
      if (!outline) continue
      const geometry = new ExtrudeGeometry(toPath(outline.d).toShapes(), {
        depth: (l.small ? 0.16 : 0.5) / u, curveSegments: 10, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 1,
      })
      const mesh = new Mesh(geometry, letterMaterial)
      const depth = (l.small ? 0.16 : 0.5) + bevel * u
      mesh.scale.setScalar(u)
      mesh.position.set((g.x - l.w / 2) / PX, groundY(l, 0, l.D) - g.drop / PX, -l.D - depth)
      mesh.frustumCulled = false
      word.add(mesh)
    }
    letterMaterial.uniforms.uSpan.value.set(groundY(l, 0, l.D), l.cap / PX)
    mask.value?.dispose()
    mask.value = wordMask(l)
    const pad = (l.cap * PAD) / PX
    shared.uWord.value.set((l.wordX - l.w / 2) / PX - pad, l.wordW / PX + pad * 2, groundY(l, 0, l.D) - pad, l.cap / PX + pad * 2)
  }

  /** Mundo → posição de um ponto da caixa da figura. */
  const onFigure = (l: FieldLayout, spot: { lane: number; month: number }, px: number, py: number) => {
    const d = monthDepth(l, spot.month)
    const x = laneX(l, spot.lane)
    const unit = (l.pole * FIGURE_SCALE) / FIGURE_BOX.foot
    return new Vector3(x + (px - FIGURE_BOX.w / 2) * unit, groundY(l, x, d) + (FIGURE_BOX.foot - py) * unit, -d)
  }

  const buildFigures = (l: FieldLayout) => {
    const sun = shared.uSun.value
    const spots = [FIGURE_SPOTS.standing, FIGURE_SPOTS.crouching]
    people.forEach(({ body, shade }, i) => {
      const corners = [[0, 0], [FIGURE_BOX.w, 0], [0, FIGURE_BOX.h], [FIGURE_BOX.w, FIGURE_BOX.h]] as const
      corners.forEach(([px, py], v) => {
        const p = onFigure(l, spots[i], px, py)
        body.geometry.attributes.position.setXYZ(v, p.x, p.y, p.z)
        const s = v < 2 ? shadowOf(l, sun, p.x, p.y, -p.z) : { x: p.x, d: -p.z }
        shade.geometry.attributes.position.setXYZ(v, s.x, groundY(l, s.x, s.d) + 0.004, -s.d)
      })
      body.geometry.attributes.position.needsUpdate = true
      shade.geometry.attributes.position.needsUpdate = true
    })
    const a = onFigure(l, spots[0], ...STANDING.hand)
    const b = onFigure(l, spots[1], ...CROUCHING.hand)
    const n = 14
    const pos: number[] = []
    const index: number[] = []
    for (let i = 0; i <= n; i++) {
      const t = i / n
      const y = a.y + (b.y - a.y) * t - Math.sin(t * Math.PI) * 0.02
      const x = a.x + (b.x - a.x) * t
      pos.push(x, y + 0.006, a.z + 0.002, x, y - 0.006, a.z + 0.002)
      if (i) index.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2, i * 2 - 1, i * 2 + 1)
    }
    tape.geometry.dispose()
    tape.geometry = new BufferGeometry()
    tape.geometry.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3))
    tape.geometry.setIndex(index)
  }

  const rebuild = () => {
    const l = state.layout
    if (!l.w || !l.h) return
    /* Lente deslocada: o horizonte sobe na tela sem inclinar a câmera. */
    const near = 1
    const far = l.D * 2
    camera.projectionMatrix.makePerspective(
      ((-l.w / 2) * near) / l.f, ((l.w / 2) * near) / l.f, (l.eyeY * near) / l.f, ((l.eyeY - l.h) * near) / l.f, near, far,
    )
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
    shared.uD.value = l.D
    shared.uSpread.value = (l.h - l.horizon) / (l.rho - 1)
    shared.uMonths.value.set(l.dStart, (l.dEnd - l.dStart) / MONTH_COUNT)
    shared.uFront.value = l.D / l.dEnd
    lanes.value.set(laneX(l, 0), laneX(l, LANES[0].to), laneX(l, LANES[1].to), laneX(l, 1))
    bladeMaterial.uniforms.uTall.value = l.small ? 0.8 : 1
    buildGround(l)
    buildBlades(l)
    const key = `${l.glyphs.map((g) => `${g.char}${g.x.toFixed(1)}`).join()}|${l.cap}|${l.w}|${l.horizon}`
    if (key !== letterKey) buildWord(l)
    letterKey = key
    links.reset()
    LINKS.forEach(({ a, b, shared: tags }) => {
      const p = l.spots[a]
      const q = l.spots[b]
      links.segment(l, projectGround(l, p.x, p.d), projectGround(l, q.x, q.d), 1.1, 0.16 + 0.07 * Math.min(3, tags.length))
    })
    links.commit()
    sunFor = -1
  }

  const matrix = new Matrix4()
  const turn = new Quaternion()
  const upward = new Vector3(0, 1, 0)
  const aim = new Vector3()
  const foot = new Vector3()
  const size = new Vector3()

  const update = () => {
    const l = state.layout
    if (sunFor !== state.scroll) {
      sunFor = state.scroll
      const sun = sunAt(l, state.scroll)
      shared.uSun.value.set(sun.x, sun.y)
      buildFigures(l)
    }
    shared.uPhase.value = state.phase

    const sun = shared.uSun.value
    ITEMS.forEach((_, i) => {
      const { x, d } = l.spots[i]
      const scale = l.f / d
      const y = groundY(l, x, d)
      const hx = x + state.heads[i].x / scale
      const hy = y + l.pole - state.heads[i].y / scale
      foot.set(x, y, -d)
      aim.set(hx - x, hy - y, 0)
      const length = aim.length()
      turn.setFromUnitVectors(upward, aim.divideScalar(length))
      matrix.compose(foot, turn, size.set(1, length, 1))
      rods.setMatrixAt(i, matrix)
      const active = i === state.active
      matrix.compose(aim.set(hx, hy, -d), turn.identity(), size.setScalar(active ? 1.55 : 1))
      balls.setMatrixAt(i, matrix)
      balls.setColorAt(i, active ? accent : cream)

      const tip = shadowOf(l, sun, hx, hy, d)
      const r = active ? 0.07 : 0.046
      const run = d - tip.d
      const reach = 1.1
      const ex = x + (tip.x - x) * reach
      const ed = d - run * reach
      ;[[x - r, d], [x + r, d], [ex - r, ed], [ex + r, ed]].forEach(([px, pd], v) => {
        shadowPos.set([px, groundY(l, px, pd) + 0.003, -pd], (i * 4 + v) * 3)
        shadowLine.set([v % 2 ? 1 : -1, v < 2 ? 0 : 1, 1, Math.min(0.12, (r * 2.4) / (run * reach))], (i * 4 + v) * 4)
      })
    })
    rods.instanceMatrix.needsUpdate = true
    balls.instanceMatrix.needsUpdate = true
    if (balls.instanceColor) balls.instanceColor.needsUpdate = true
    stakeShadow.attributes.position.needsUpdate = true
    stakeShadow.attributes.aLine.needsUpdate = true

    live.reset()
    const { on } = state
    const c = state.cursor
    if (on > 0) {
      const g = unproject(l, c.x, c.y)
      cursorUniform.value.set(g.x * PX, Math.log(l.D / g.d) * shared.uSpread.value, on)
      /* A cruz segue os eixos do chão: um mês inteiro e uma faixa inteira. */
      live.strip(l, Array.from({ length: 25 }, (_, i): [number, number] => projectGround(l, ((i / 12 - 1) * (l.w / 2) * g.d) / l.f, g.d)), 1.1, 0.8 * on, true)
      const edge = unproject(l, c.x, l.h - 40).d
      live.segment(l, projectGround(l, g.x, l.D * 0.995), projectGround(l, g.x, edge), 1.1, 0.8 * on, true)
      const ring = 7 * (l.f / g.d / PX) ** 0.5
      live.strip(l, Array.from({ length: 25 }, (_, i): [number, number] => [c.x + Math.cos((i / 24) * Math.PI * 2) * ring, c.y + Math.sin((i / 24) * Math.PI * 2) * ring * 0.62]), 1.3, on)
      for (const i of state.nearest) live.segment(l, [c.x, c.y], projectGround(l, l.spots[i].x, l.spots[i].d), 1.3, 0.95 * on)
    } else cursorUniform.value.z = 0
    if (state.active >= 0) {
      for (const k of LINKS) {
        if (k.a !== state.active && k.b !== state.active) continue
        const p = l.spots[k.a]
        const q = l.spots[k.b]
        live.segment(l, projectGround(l, p.x, p.d), projectGround(l, q.x, q.d), 1.2, 0.5)
      }
    }
    live.commit()
  }

  let first = true
  const stage = createStage({
    canvas,
    maxDpr: state.layout.small ? 1.5 : 1.75,
    onResize: () => {},
    frame: (_dt, time) => {
      const more = state.step(time)
      update()
      stage.renderer.render(scene, camera)
      if (first) {
        first = false
        onFirstFrame()
      }
      return more
    },
  })
  rebuild()

  return {
    invalidate: stage.invalidate,
    rebuild: () => {
      rebuild()
      stage.invalidate()
    },
    dispose: () => {
      const materials = new Set<Material>()
      scene.traverse((o) => {
        if (!(o instanceof Mesh)) return
        o.geometry.dispose()
        materials.add(o.material as Material)
        if (o instanceof InstancedMesh) o.dispose()
      })
      materials.forEach((m) => m.dispose())
      people.forEach((p) => p.map.dispose())
      mask.value?.dispose()
      stage.dispose()
    },
  }
}

