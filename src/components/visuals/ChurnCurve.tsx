import { useEffect, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'

interface ChurnCurveProps {
  reducedMotion?: boolean
  inView?: boolean
}

/* Gera pontos de coorte semi-aleatórios mas determinísticos */
function generateCohort(n: number) {
  const pts = []
  for (let i = 0; i < n; i++) {
    const seed = (i * 9301 + 49297) % 233280
    const x = 0.05 + ((seed % 1000) / 1000) * 0.88
    const y = 0.1 + ((seed % 800) / 800) * 0.78
    const risk = (seed % 100) / 100
    pts.push({ x, y, risk, survived: risk < 0.6 })
  }
  return pts
}

const COHORT = generateCohort(44)

/* Curva de sobrevivência — decaimento exponencial */
function survivalPath(w: number, h: number, pad: number) {
  const points = Array.from({ length: 60 }, (_, i) => {
    const t = i / 59
    const survival = Math.exp(-1.5 * t) * 0.9 + 0.1
    const x = pad + t * (w - pad * 2)
    const y = h - pad - survival * (h - pad * 2)
    return `${x},${y}`
  })
  return `M ${points.join(' L ')}`
}

export function ChurnCurve({ reducedMotion = false, inView = false }: ChurnCurveProps) {
  const shouldReduceMotion = useReducedMotion() || reducedMotion
  const [phase, setPhase] = useState(0)
  const svgW = 480, svgH = 240, pad = 40

  useEffect(() => {
    if (!inView || shouldReduceMotion) return
    const t1 = setTimeout(() => setPhase(1), 600)
    const t2 = setTimeout(() => setPhase(2), 1600)
    const t3 = setTimeout(() => setPhase(3), 2400)
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3) }
  }, [inView, shouldReduceMotion])

  if (shouldReduceMotion) {
    return (
      <svg viewBox={`0 0 ${svgW} ${svgH}`} width="100%" aria-label="Curva de sobrevivência de coorte">
        {/* Estado estático simplificado */}
        <path d={survivalPath(svgW, svgH, pad)} fill="none" stroke="var(--signal)" strokeWidth={2} />
        {COHORT.slice(0, 20).map((pt, i) => (
          <circle key={i}
            cx={pad + pt.x * (svgW - pad * 2)}
            cy={pad + pt.y * (svgH - pad * 2)}
            r={3}
            fill={pt.survived ? 'var(--muted-2)' : 'var(--signal)'}
            opacity={0.7}
          />
        ))}
      </svg>
    )
  }

  const path = survivalPath(svgW, svgH, pad)

  return (
    <div style={{ position: 'relative' }}>
      <svg viewBox={`0 0 ${svgW} ${svgH}`} width="100%" aria-hidden="true">
        {/* Eixos */}
        <line x1={pad} y1={svgH - pad} x2={svgW - pad} y2={svgH - pad} stroke="var(--grid)" strokeWidth={1} />
        <line x1={pad} y1={pad} x2={pad} y2={svgH - pad} stroke="var(--grid)" strokeWidth={1} />

        {/* Labels eixo */}
        <text x={svgW / 2} y={svgH - 6} textAnchor="middle" fontFamily="var(--font-mono)" fontSize={9} fill="var(--muted)">tempo (meses)</text>
        <text x={14} y={svgH / 2} textAnchor="middle" fontFamily="var(--font-mono)" fontSize={9} fill="var(--muted)" transform={`rotate(-90, 14, ${svgH / 2})`}>sobrevivência</text>

        {/* Curva de sobrevivência */}
        {phase >= 2 && (
          <motion.path
            d={path}
            fill="none"
            stroke="var(--signal)"
            strokeWidth={2.5}
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
          />
        )}

        {/* Área sob a curva — opacity reduzida (Tufte: fill raramente adiciona informação) */}
        {phase >= 2 && (
          <motion.path
            d={`${path} L ${svgW - pad},${svgH - pad} L ${pad},${svgH - pad} Z`}
            fill="var(--signal)"
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.04 }}
            transition={{ duration: 0.6, delay: 0.8 }}
          />
        )}

        {/* Pontos de coorte — aparecem e alguns "somem" */}
        {COHORT.map((pt, i) => {
          const cx = pad + pt.x * (svgW - pad * 2)
          const cy = pad + pt.y * (svgH - pad * 2)
          const isHighRisk = pt.risk > 0.72
          const vanished = !pt.survived && phase >= 2

          return (
            <motion.circle
              key={i}
              cx={cx}
              cy={cy}
              r={isHighRisk && phase >= 3 ? 4.5 : 2.5}
              fill={isHighRisk && phase >= 3 ? 'var(--signal)' : 'var(--muted-2)'}
              opacity={vanished ? 0 : (isHighRisk && phase >= 3 ? 0.9 : 0.5)}
              initial={{ opacity: 0, r: 0 }}
              animate={{
                opacity: phase >= 1 ? (vanished ? 0 : (isHighRisk && phase >= 3 ? 0.9 : 0.5)) : 0,
                r: phase >= 1 ? (isHighRisk && phase >= 3 ? 4.5 : 2.5) : 0,
                scale: isHighRisk && phase === 3 ? [1, 1.5, 1] : 1,
              }}
              transition={{
                opacity: { duration: 0.4, delay: 0.04 * i },
                r: { duration: 0.3, delay: 0.04 * i },
                scale: { duration: 0.6, delay: 0.05 * i + 0.3 },
              }}
            />
          )
        })}

        {/* Legenda */}
        {phase >= 3 && (
          <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }}>
            <circle cx={svgW - pad - 60} cy={pad + 16} r={4.5} fill="var(--signal)" />
            <text x={svgW - pad - 52} y={pad + 20} fontFamily="var(--font-mono)" fontSize={8} fill="var(--signal)">alto risco</text>
            <circle cx={svgW - pad - 60} cy={pad + 32} r={2.5} fill="var(--muted-2)" opacity={0.5} />
            <text x={svgW - pad - 52} y={pad + 36} fontFamily="var(--font-mono)" fontSize={8} fill="var(--muted)">baixo risco</text>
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
          Modelo ML identifica clientes de alto risco (azul) antes do cancelamento.
        </p>
      )}
    </div>
  )
}
