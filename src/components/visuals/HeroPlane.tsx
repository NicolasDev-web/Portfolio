import { useEffect, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { easings, durations } from '@/lib/motion'

interface HeroPlaneProps {
  reducedMotion?: boolean
  inView?: boolean
  lang?: 'pt' | 'en'
}

/* ============================================================
   HERO PLANE — plano cartesiano interativo.

   Repintado para a rampa de tinta: agora vive dentro do cartão
   flutuante, sobre --cream-0, sem a grade global de fundo que
   existia antes.

   Onde a cor separava as camadas, agora separam peso de traço,
   padrão de tracejado, forma do marcador e opacidade:
   • eixos      — traço contínuo, hairline
   • ticks      — traço contínuo mais curto, opacidade menor
   • projetos   — disco sólido + halo, marcador CHEIO
   • crosshair  — tracejado + anel VAZADO, nunca sólido
   ============================================================ */

const PROJECTS = [
  { x: 0.22, y: 0.55, label: 'Agiliza AI' },
  { x: 0.48, y: 0.35, label: 'Reforma' },
  { x: 0.68, y: 0.62, label: 'Bairros' },
  { x: 0.75, y: 0.28, label: 'MRV&CO' },
  { x: 0.35, y: 0.72, label: 'Accord' },
  { x: 0.58, y: 0.48, label: 'Databricks' },
  { x: 0.24, y: 0.24, label: 'Pix' },
]

export function HeroPlane({ reducedMotion = false, inView = true, lang = 'pt' }: HeroPlaneProps) {
  const shouldReduceMotion = useReducedMotion() || reducedMotion
  const svgRef = useRef<SVGSVGElement>(null)
  const [cursor, setCursor] = useState({ x: 0.5, y: 0.4 })
  const [cursorActive, setCursorActive] = useState(false)
  const [size, setSize] = useState({ w: 600, h: 420 })
  const hideTimer = useRef<number | null>(null)

  useEffect(() => () => {
    if (hideTimer.current !== null) window.clearTimeout(hideTimer.current)
  }, [])

  useEffect(() => {
    const el = svgRef.current?.parentElement
    if (!el) return
    const ro = new ResizeObserver(([entry]) => {
      setSize({ w: entry.contentRect.width, h: entry.contentRect.height })
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  /* Pointer events, não mouse events: o crosshair também responde ao
     dedo. No toque não existe "hover", então ele aparece onde o dedo
     encosta, acompanha o arrasto horizontal e permanece um instante
     depois de soltar — tempo de ler a coordenada que o dedo cobria.
     `touch-action: pan-y` (no svg) mantém a rolagem vertical da página. */
  const track = (e: React.PointerEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    setCursor({
      x: Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width)),
      y: Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height)),
    })
  }

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (shouldReduceMotion) return
    track(e)
  }

  const handlePointerEnter = (e: React.PointerEvent<SVGSVGElement>) => {
    if (shouldReduceMotion) return
    if (hideTimer.current !== null) window.clearTimeout(hideTimer.current)
    track(e)
    setCursorActive(true)
  }

  const handlePointerLeave = (e: React.PointerEvent<SVGSVGElement>) => {
    if (e.pointerType === 'mouse') {
      setCursorActive(false)
      return
    }
    if (hideTimer.current !== null) window.clearTimeout(hideTimer.current)
    hideTimer.current = window.setTimeout(() => setCursorActive(false), 1600)
  }

  const { w, h } = size
  const cx = cursor.x * w
  const cy = cursor.y * h
  const ticksX = Math.floor(w / 80)
  const ticksY = Math.floor(h / 60)

  return (
    <svg
      ref={svgRef}
      viewBox={`0 0 ${w} ${h}`}
      width="100%"
      height="100%"
      onPointerMove={handlePointerMove}
      onPointerEnter={handlePointerEnter}
      onPointerDown={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
      onPointerCancel={handlePointerLeave}
      aria-hidden="true"
      style={{ display: 'block', overflow: 'visible', touchAction: 'pan-y' }}
    >
      {/* Eixos — hairline contínua */}
      <line x1={0} y1={h * 0.8} x2={w} y2={h * 0.8} stroke="var(--ink-300)" strokeWidth={1} />
      <line x1={w * 0.1} y1={0} x2={w * 0.1} y2={h} stroke="var(--ink-300)" strokeWidth={1} />

      {/* Ticks eixo X */}
      {Array.from({ length: ticksX }, (_, i) => {
        const tx = w * 0.1 + (i + 1) * ((w * 0.9) / ticksX)
        return (
          <g key={`tx-${i}`}>
            <line x1={tx} y1={h * 0.8 - 3} x2={tx} y2={h * 0.8 + 3} stroke="var(--ink-300)" strokeWidth={1} opacity={0.7} />
            {/* Ticks sob o rótulo do eixo ficam só com o traço — o número
                colidia com "EXPERIÊNCIA" (~84px a partir da borda). */}
            {tx < w - 84 && <text
              x={tx}
              y={h * 0.8 + 14}
              textAnchor="middle"
              fill="var(--text-muted)"
              fontFamily="var(--font-mono)"
              fontSize={9}
            >
              {(i + 1).toString().padStart(2, '0')}
            </text>}
          </g>
        )
      })}

      {/* Ticks eixo Y */}
      {Array.from({ length: ticksY }, (_, i) => {
        const ty = h * 0.8 - (i + 1) * ((h * 0.75) / ticksY)
        return (
          <g key={`ty-${i}`}>
            <line x1={w * 0.1 - 3} y1={ty} x2={w * 0.1 + 3} y2={ty} stroke="var(--ink-300)" strokeWidth={1} opacity={0.7} />
            <text
              x={w * 0.1 - 8}
              y={ty + 4}
              textAnchor="end"
              fill="var(--text-muted)"
              fontFamily="var(--font-mono)"
              fontSize={9}
            >
              {((i + 1) * 20).toString()}
            </text>
          </g>
        )
      })}

      {/* Setas dos eixos */}
      <polygon
        points={`${w},${h * 0.8} ${w - 8},${h * 0.8 - 4} ${w - 8},${h * 0.8 + 4}`}
        fill="var(--ink-300)"
      />
      <polygon
        points={`${w * 0.1},0 ${w * 0.1 - 4},8 ${w * 0.1 + 4},8`}
        fill="var(--ink-300)"
      />

      {/* Rótulos dos eixos — meta, mais pesado que os ticks */}
      <text
        x={w - 2}
        y={h * 0.8 + 14}
        textAnchor="end"
        fill="var(--text-secondary)"
        fontFamily="var(--font-mono)"
        fontSize={9}
        letterSpacing="0.14em"
      >
        {lang === 'en' ? 'EXPERIENCE' : 'EXPERIÊNCIA'}
      </text>
      <text
        x={w * 0.1 + 6}
        y={12}
        fill="var(--text-secondary)"
        fontFamily="var(--font-mono)"
        fontSize={9}
        letterSpacing="0.14em"
      >
        {lang === 'en' ? 'IMPACT' : 'IMPACTO'}
      </text>

      {/* Pontos de projeto — marcador CHEIO, o oposto do crosshair vazado */}
      {PROJECTS.map((pt, i) => {
        const px = w * 0.1 + pt.x * w * 0.88
        const py = h * 0.8 - pt.y * h * 0.75
        /* Rótulo à esquerda só quando ele realmente não cabe à direita —
           medido contra a largura atual, não contra uma fração fixa:
           num plano estreito, virar cedo demais empilha rótulos. */
        const flip = px + 9 + pt.label.length * 6 > w
        return (
          <motion.g
            key={pt.label}
            variants={!shouldReduceMotion ? {
              hidden: { opacity: 0, scale: 0 },
              show: {
                opacity: 1,
                scale: 1,
                transition: { delay: 0.8 + i * 0.12, duration: durations.ui, ease: easings.reveal },
              },
            } : undefined}
            initial={!shouldReduceMotion && inView ? 'hidden' : undefined}
            animate={!shouldReduceMotion && inView ? 'show' : undefined}
          >
            <circle cx={px} cy={py} r={9} fill="var(--text-primary)" opacity={0.08} />
            <circle cx={px} cy={py} r={3.5} fill="var(--text-primary)" />
            <text
              x={flip ? px - 9 : px + 9}
              y={py - 7}
              textAnchor={flip ? 'end' : 'start'}
              fill="var(--text-muted)"
              fontFamily="var(--font-mono)"
              fontSize={9}
              letterSpacing="0.06em"
            >
              {pt.label}
            </text>
          </motion.g>
        )
      })}

      {/* Crosshair — tracejado + anel VAZADO. Só após onMouseEnter. */}
      {!shouldReduceMotion && cursorActive && (
        <motion.g
          animate={{ x: cx, y: cy, opacity: 1 }}
          initial={{ opacity: 0 }}
          transition={{ type: 'spring', stiffness: 200, damping: 28, mass: 0.5 }}
          style={{ originX: '0px', originY: '0px' }}
        >
          <line x1={-w} y1={0} x2={w} y2={0} stroke="var(--text-primary)" strokeWidth={0.75} strokeDasharray="3 5" opacity={0.45} />
          <line x1={0} y1={-h} x2={0} y2={h} stroke="var(--text-primary)" strokeWidth={0.75} strokeDasharray="3 5" opacity={0.45} />
          <circle cx={0} cy={0} r={5} fill="none" stroke="var(--text-primary)" strokeWidth={1} opacity={0.8} />
          <text
            x={9}
            y={-9}
            fill="var(--text-primary)"
            fontFamily="var(--font-mono)"
            fontSize={8}
            opacity={0.75}
          >
            ({(cursor.x * 100).toFixed(0)}, {((1 - cursor.y) * 100).toFixed(0)})
          </text>
        </motion.g>
      )}
    </svg>
  )
}
