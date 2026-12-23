import { ACESFilmicToneMapping, NoToneMapping, PCFShadowMap, SRGBColorSpace, WebGLRenderer } from 'three'

/* ============================================================
   PALCO 3D — o que toda cena do site tem em comum.

   • só desenha com o elemento na tela e a aba visível;
   • em repouso não gasta quadro: a cena chama invalidate() quando algo
     muda, ou devolve true em `frame` enquanto ainda está se mexendo;
   • limita a resolução e baixa mais um degrau se a máquina não acompanhar;
   • dispose() devolve tudo, inclusive o contexto WebGL.
   ============================================================ */

/** Cores da cena, espelho de tokens.css (o three não lê var()). */
export const SCENE = {
  sky: '#F5DDAF',
  skyTop: '#E7D3AD',
  paper: '#FFF8E9',
  sand: '#E4D1AB',
  olive: '#6D8345',
  oliveShadow: '#55623D',
  ground1: '#40825C',
  ground2: '#579254',
  ground3: '#81AA6E',
  wall: '#1D734F',
  forest: '#074020',
  night: '#062E18',
  accent: '#DF501D',
  accentFill: '#F06520',
  table: '#EBAD5B',
} as const

export interface Stage {
  renderer: WebGLRenderer
  /** Pede ao menos mais um quadro. */
  invalidate: () => void
  dispose: () => void
}

interface StageOptions {
  canvas: HTMLCanvasElement
  /** Teto de densidade de pixels. */
  maxDpr?: number
  shadows?: boolean
  /** Tom de cinema: use só se a cena pedir; altera as cores da paleta. */
  filmic?: boolean
  onResize: (width: number, height: number) => void
  /** Atualiza e desenha. Devolve true se precisa de outro quadro. */
  frame: (dt: number, time: number) => boolean
}

export function createStage({ canvas, maxDpr = 1.75, shadows = false, filmic = false, onResize, frame }: StageOptions): Stage {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' })
  renderer.outputColorSpace = SRGBColorSpace
  renderer.toneMapping = filmic ? ACESFilmicToneMapping : NoToneMapping
  renderer.shadowMap.enabled = shadows
  renderer.shadowMap.type = PCFShadowMap

  let dpr = Math.min(window.devicePixelRatio || 1, maxDpr)
  let raf = 0
  let last = 0
  let onScreen = false
  let dirty = true
  let slow = 0
  let alive = true

  const tick = (now: number) => {
    raf = 0
    if (!alive || !onScreen || document.hidden) {
      last = 0
      return
    }
    const gap = last ? now - last : 16
    last = now
    /* 40 quadros seguidos abaixo de ~40 fps: menos pixels, uma vez. */
    slow = gap > 25 && gap < 250 ? slow + 1 : 0
    if (slow > 40 && dpr > 1) {
      dpr = 1
      slow = 0
      renderer.setPixelRatio(dpr)
      resize()
    }
    dirty = false
    if (frame(Math.min(gap, 50) / 1000, now / 1000)) dirty = true
    if (dirty) raf = requestAnimationFrame(tick)
    else last = 0
  }

  const invalidate = () => {
    dirty = true
    if (!raf && alive) raf = requestAnimationFrame(tick)
  }

  const resize = () => {
    const w = canvas.clientWidth
    const h = canvas.clientHeight
    if (!w || !h) return
    renderer.setSize(w, h, false)
    onResize(w, h)
    invalidate()
  }

  renderer.setPixelRatio(dpr)
  const ro = new ResizeObserver(resize)
  ro.observe(canvas)
  const io = new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting
    if (onScreen) invalidate()
  })
  io.observe(canvas)
  document.addEventListener('visibilitychange', invalidate)

  return {
    renderer,
    invalidate,
    dispose: () => {
      alive = false
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
      document.removeEventListener('visibilitychange', invalidate)
      renderer.dispose()
      /* Sem forceContextLoss: no StrictMode o mesmo <canvas> é reusado. */
    },
  }
}
