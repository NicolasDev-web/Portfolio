import { useEffect, useRef } from 'react'
import type { ReactNode } from 'react'
import { webglSupported } from '../three/support'
import type { FieldLayout, FieldState } from './field'
import { createHeroScene } from './scene'
import type { HeroScene as Scene } from './scene'

interface HeroSceneProps {
  state: FieldState
  layout: FieldLayout
  onReady: (ready: boolean) => void
}

/** Só o canvas. Texto, rótulos e ponteiro ficam em HTML, por cima. */
export default function HeroScene({ state, layout, onReady }: HeroSceneProps): ReactNode {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const sceneRef = useRef<Scene | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || !webglSupported()) return
    const lost = () => onReady(false)
    canvas.addEventListener('webglcontextlost', lost)
    let stop = () => {}
    try {
      const scene = createHeroScene(canvas, state, () => onReady(true))
      sceneRef.current = scene
      const unlisten = state.listen(scene.invalidate)
      stop = () => {
        unlisten()
        scene.dispose()
      }
    } catch {
      /* Sem contexto WebGL: a versão 2D já está na tela. */
    }
    return () => {
      canvas.removeEventListener('webglcontextlost', lost)
      sceneRef.current = null
      stop()
    }
  }, [state, onReady])

  useEffect(() => {
    state.setLayout(layout)
    sceneRef.current?.rebuild()
  }, [state, layout])

  return <canvas ref={canvasRef} className="hero-canvas" aria-hidden="true" />
}
