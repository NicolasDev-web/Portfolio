import { useEffect, useRef } from 'react'
import type { FieldLayout } from '../hero3d/field'
import { flock, poseAt } from './flight'
import type { GullLayer, Sky } from './flight'
import { createSprites } from './sprites'

/** O ritmo do vídeo de onde saiu o movimento; mais que isso só gasta bateria. */
const FRAME_MS = 1000 / 30
/** Quadro de asas abertas, para quem pede menos movimento. */
const STILL = 6

/** Um relógio só para as duas camadas, contado da primeira gaivota. */
let epoch = 0

/** Um pouco além do horizonte: na tela estreita, a asa de perto passa sobre o capim. */
const skyHeight = (l: FieldLayout) => Math.ceil(l.horizon + l.bow + 72)

interface GullsProps {
  layout: FieldLayout
  sky: Sky
  layer: GullLayer
  reduced: boolean
}

export function Gulls({ layout, sky, layer, reduced }: GullsProps) {
  const ref = useRef<HTMLCanvasElement>(null)
  const { textBottom, from, to } = sky

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    const free = { textBottom, from, to }
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width = Math.round(layout.w * dpr)
    canvas.height = Math.round(skyHeight(layout) * dpr)

    const token = (name: string) => getComputedStyle(canvas).getPropertyValue(name).trim()
    const paper = token('--cream-0')
    const birds = flock(layout, free, layer).map((gull) => ({
      gull,
      sprites: createSprites({ ...gull, dpr, paper, ink: token(gull.far ? '--ink-600' : '--ink-900') }),
    }))

    const draw = (time: number) => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      for (const { gull, sprites } of birds) {
        const pose = poseAt(gull, free, layout.w, time)
        if (!pose) continue
        /* Paradas, todas planam. */
        const [frame, tilt] = reduced ? [STILL, 0] : [pose.frame, pose.tilt]
        sprites.draw(ctx, pose.x * dpr, pose.y * dpr, frame, tilt)
      }
    }

    if (reduced) {
      draw(0)
      return
    }

    let raf = 0
    let last = 0
    let onScreen = false
    const tick = (now: number) => {
      raf = 0
      if (!onScreen || document.hidden) return
      raf = requestAnimationFrame(tick)
      if (now - last < FRAME_MS - 4) return
      last = now
      epoch ||= now
      draw((now - epoch) / 1000)
    }
    const wake = () => {
      if (!raf) raf = requestAnimationFrame(tick)
    }
    const io = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting
      if (onScreen) wake()
    })
    io.observe(canvas)
    document.addEventListener('visibilitychange', wake)
    return () => {
      cancelAnimationFrame(raf)
      io.disconnect()
      document.removeEventListener('visibilitychange', wake)
    }
  }, [layout, textBottom, from, to, layer, reduced])

  return (
    <canvas
      ref={ref}
      className="hero-gulls"
      data-layer={layer}
      style={{ height: skyHeight(layout) }}
      aria-hidden="true"
    />
  )
}
