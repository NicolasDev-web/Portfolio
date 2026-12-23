import { useEffect, useRef } from 'react'

/* Cores, contornos e relógio das cenas do campo. */

export interface SceneProps {
  /** Só anda quando está na tela e o leitor aceita movimento */
  live: boolean
}

/** Contorno: caminho preenchido ou, com `w`, um traço dessa largura */
export interface Shape { d: string; w?: number }

export const C = {
  paper: '#FFF8E9', cream: '#F5DDAF', sand: '#E4D1AB',
  night: '#062E18', forest: '#074020', wall: '#1D734F', deep: '#0E5434',
  g1: '#40825C', g2: '#579254', g3: '#81AA6E', sprout: '#A3C38B',
  olive: '#6D8345', orange: '#DF501D', orangeDark: '#A8350E',
  water: '#0F5B4C', waterLight: '#5FA48A',
} as const

export const oval = (cx: number, cy: number, rx: number, ry = rx * 0.6) =>
  `M${cx - rx} ${cy}a${rx} ${ry} 0 1 0 ${2 * rx} 0a${rx} ${ry} 0 1 0 ${-2 * rx} 0Z`

export const slab = (x: number, y: number, w: number, h: number, r = 14) =>
  `M${x + r} ${y}H${x + w - r}Q${x + w} ${y} ${x + w} ${y + r}V${y + h - r}Q${x + w} ${y + h} ${x + w - r} ${y + h}H${x + r}Q${x} ${y + h} ${x} ${y + h - r}V${y + r}Q${x} ${y} ${x + r} ${y}Z`

/** Ruído fixo por índice, de 0 a 1 */
export const noise = (n: number) => {
  const v = Math.sin(n * 127.1 + 311.7) * 43758.5453
  return v - Math.floor(v)
}

/* ---------- movimento ---------- */

/** Chama `draw` a cada quadro com os segundos corridos; parada, mostra `rest`. */
export function useLoop(live: boolean, rest: number, draw: (t: number) => void) {
  const fn = useRef(draw)
  const clock = useRef(rest)
  useEffect(() => { fn.current = draw })
  useEffect(() => {
    if (!live) {
      fn.current(clock.current)
      return
    }
    let raf = 0
    let last = performance.now()
    const tick = (now: number) => {
      clock.current += Math.min(0.05, (now - last) / 1000)
      last = now
      fn.current(clock.current)
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [live])
}
