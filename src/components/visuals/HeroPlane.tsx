import { useEffect, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'

interface HeroPlaneProps {
  reducedMotion?: boolean
  inView?: boolean
  lang?: 'pt' | 'en'
}

const PROJECTS = [
  { x: 0.22, y: 0.55, label: 'Churn' },
  { x: 0.48, y: 0.35, label: 'P.U.L.S.E.' },
  { x: 0.68, y: 0.62, label: 'UniGym' },
  { x: 0.75, y: 0.28, label: 'MRV&CO' },
  { x: 0.35, y: 0.72, label: 'Accord' },
  { x: 0.58, y: 0.48, label: 'Databricks' },
]

export function HeroPlane({ reducedMotion = false, inView = true, lang = 'pt' }: HeroPlaneProps) {
  const shouldReduceMotion = useReducedMotion() || reducedMotion
  const svgRef = useRef<SVGSVGElement>(null)
  const [cursor, setCursor] = useState({ x: 0.5, y: 0.4 })
  const [cursorActive, setCursorActive] = useState(false)
  const [size, setSize] = useState({ w: 600, h: 420 })

  useEffect(() => {
    const el = svgRef.current?.parentElement
    if (!el) return
    const ro = new ResizeObserver(([entry]) => {
      setSize({ w: entry.contentRect.width, h: entry.contentRect.height })
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const handleMouseMove = (e: React.MouseEvent<SVGSVGElement>) => {
    if (shouldReduceMotion) return
    const rect = e.currentTarget.getBoundingClientRect()
    setCursor({
      x: (e.clientX - rect.left) / rect.width,
      y: (e.clientY - rect.top) / rect.height,
    })
  }

  const handleMouseEnter = () => {
    if (!shouldReduceMotion) setCursorActive(true)
  }

  const handleMouseLeave = () => {
    setCursorActive(false)
  }

  const { w, h } = size
  const cx = cursor.x * w
  const cy = cursor.y * h
  const ticksX = Math.floor(w / 80)
  const ticksY = Math.floor(h / 60)

  return (
    <>
    <svg
      ref={svgRef}
      viewBox={`0 0 ${w} ${h}`}
      width="100%"
      height="100%"
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      aria-hidden="true"
      style={{ display: 'block', overflow: 'visible' }}
    >
      {/* Eixos */}
      <line x1={0} y1={h * 0.8} x2={w} y2={h * 0.8} stroke="var(--grid)" strokeWidth={1} />
      <line x1={w * 0.1} y1={0} x2={w * 0.1} y2={h} stroke="var(--grid)" strokeWidth={1} />

      {/* Ticks eixo X */}
      {Array.from({ length: ticksX }, (_, i) => {
        const tx = w * 0.1 + (i + 1) * ((w * 0.9) / ticksX)
        return (
          <g key={`tx-${i}`}>
            <line x1={tx} y1={h * 0.8 - 3} x2={tx} y2={h * 0.8 + 3} stroke="var(--muted-2)" strokeWidth={1} />
            <text
              x={tx}
              y={h * 0.8 + 14}
              textAnchor="middle"
              fill="var(--muted-2)"
              fontFamily="var(--font-mono)"
              fontSize={9}
            >
              {(i + 1).toString().padStart(2, '0')}
            </text>
          </g>
        )
      })}

      {/* Ticks eixo Y */}
      {Array.from({ length: ticksY }, (_, i) => {
        const ty = h * 0.8 - (i + 1) * ((h * 0.75) / ticksY)
        return (
          <g key={`ty-${i}`}>
            <line x1={w * 0.1 - 3} y1={ty} x2={w * 0.1 + 3} y2={ty} stroke="var(--muted-2)" strokeWidth={1} />
            <text
              x={w * 0.1 - 8}
              y={ty + 4}
              textAnchor="end"
              fill="var(--muted-2)"
              fontFamily="var(--font-mono)"
              fontSize={9}
            >
              {((i + 1) * 20).toString()}
            </text>
          </g>
        )
      })}

      {/* Seta eixo X */}
      <polygon
        points={`${w},${h * 0.8} ${w - 8},${h * 0.8 - 4} ${w - 8},${h * 0.8 + 4}`}
        fill="var(--muted-2)"
      />
      {/* Seta eixo Y */}
      <polygon
        points={`${w * 0.1},0 ${w * 0.1 - 4},8 ${w * 0.1 + 4},8`}
        fill="var(--muted-2)"
      />

      {/* Label eixos */}
      <text x={w - 2} y={h * 0.8 + 14} textAnchor="end" fill="var(--muted)" fontFamily="var(--font-mono)" fontSize={9}>{lang === 'en' ? 'experience' : 'experiência'}</text>
      <text x={w * 0.1 + 6} y={12} fill="var(--muted)" fontFamily="var(--font-mono)" fontSize={9}>{lang === 'en' ? 'impact' : 'impacto'}</text>

      {/* Pontos de projeto */}
      {PROJECTS.map((pt, i) => {
        const px = w * 0.1 + pt.x * w * 0.88
        const py = h * 0.8 - pt.y * h * 0.75
        return (
          <motion.g
            key={pt.label}
            variants={!shouldReduceMotion ? {
              hidden: { opacity: 0, scale: 0 },
              show: {
                opacity: 1,
                scale: 1,
                transition: { delay: 0.8 + i * 0.12, duration: 0.3, ease: [0.34, 1.56, 0.64, 1] },
              },
            } : undefined}
            initial={!shouldReduceMotion && inView ? 'hidden' : undefined}
            animate={!shouldReduceMotion && inView ? 'show' : undefined}
          >
            <circle cx={px} cy={py} r={4} fill="var(--signal)" opacity={0.8} />
            <circle cx={px} cy={py} r={8} fill="var(--signal)" opacity={0.1} />
          </motion.g>
        )
      })}

      {/* Crosshair que segue o cursor — aparece apenas após onMouseEnter */}
      {!shouldReduceMotion && cursorActive && (
        <motion.g
          animate={{ x: cx, y: cy, opacity: 1 }}
          initial={{ opacity: 0 }}
          transition={{ type: 'spring', stiffness: 200, damping: 28, mass: 0.5 }}
          style={{ originX: '0px', originY: '0px' }}
        >
          <line x1={-w} y1={0} x2={w} y2={0} stroke="var(--signal)" strokeWidth={0.5} strokeDasharray="3 4" opacity={0.4} />
          <line x1={0} y1={-h} x2={0} y2={h} stroke="var(--signal)" strokeWidth={0.5} strokeDasharray="3 4" opacity={0.4} />
          <circle cx={0} cy={0} r={3} fill="var(--signal)" opacity={0.6} />
          <text
            x={6}
            y={-6}
            fill="var(--signal)"
            fontFamily="var(--font-mono)"
            fontSize={8}
            opacity={0.7}
          >
            ({(cursor.x * 100).toFixed(0)}, {((1 - cursor.y) * 100).toFixed(0)})
          </text>
        </motion.g>
      )}
    </svg>
    {inView && (
      <p style={{
        fontFamily: 'var(--font-mono)',
        fontSize: 'var(--text-xs)',
        color: 'var(--muted)',
        fontStyle: 'italic',
        marginTop: 'var(--space-2)',
        textAlign: 'center',
      }}>
        {lang === 'en' ? 'Six data points plotted by experience × impact.' : 'Seis pontos plotados por experiência × impacto.'}
      </p>
    )}
    </>
  )
}
