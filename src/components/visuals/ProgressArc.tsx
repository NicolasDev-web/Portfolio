import { motion, useReducedMotion } from 'framer-motion'
import { useContainerWidth } from '@/lib/responsive'

interface ProgressArcProps {
  reducedMotion?: boolean
  inView?: boolean
  lang?: 'pt' | 'en'
}

const DATA_POINTS = [
  { week: 1, strength: 22 }, { week: 3, strength: 31 }, { week: 5, strength: 38 },
  { week: 7, strength: 44 }, { week: 9, strength: 50 }, { week: 11, strength: 58 },
  { week: 13, strength: 63 }, { week: 15, strength: 71 }, { week: 17, strength: 78 },
  { week: 19, strength: 85 }, { week: 21, strength: 90 },
]

function buildPath(pts: typeof DATA_POINTS, w: number, h: number, pad: number) {
  const xScale = (v: number) => pad + (v / 21) * (w - pad * 2)
  const yScale = (v: number) => h - pad - (v / 100) * (h - pad * 2)
  return pts.map((p, i) =>
    `${i === 0 ? 'M' : 'L'} ${xScale(p.week)},${yScale(p.strength)}`
  ).join(' ')
}

export function ProgressArc({ reducedMotion = false, inView = false, lang = 'pt' }: ProgressArcProps) {
  const shouldReduceMotion = useReducedMotion() || reducedMotion
  /* viewBox acompanha o contêiner — ver ChurnCurve. */
  const { ref, compact } = useContainerWidth<HTMLDivElement>(420)
  const svgW = compact ? 320 : 420
  const svgH = compact ? 190 : 200
  const pad = compact ? 32 : 36
  const fsTick = compact ? 10 : 8

  const path = buildPath(DATA_POINTS, svgW, svgH, pad)
  const lastPt = DATA_POINTS[DATA_POINTS.length - 1]
  const xScale = (v: number) => pad + (v / 21) * (svgW - pad * 2)
  const yScale = (v: number) => svgH - pad - (v / 100) * (svgH - pad * 2)

  return (
    <div ref={ref} style={{ padding: 'var(--viz-pad)' }}>
      <svg viewBox={`0 0 ${svgW} ${svgH}`} width="100%" aria-label={lang === 'en' ? 'UniGym progression curve' : 'Curva de progressão UniGym'}>
        <defs>
          {/* Hachura 45° no lugar do preenchimento tingido — textura, não matiz */}
          <pattern id="progress-hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <line x1="0" y1="0" x2="0" y2="6" stroke="var(--grid)" strokeWidth="1.4" />
          </pattern>
        </defs>

        {/* Área de fundo (Tufte: background fill raramente adiciona informação) */}
        <motion.path
          d={`${path} L ${xScale(lastPt.week)},${svgH - pad} L ${xScale(1)},${svgH - pad} Z`}
          fill="url(#progress-hatch)"
          initial={!shouldReduceMotion ? { opacity: 0 } : undefined}
          animate={inView ? { opacity: 0.55 } : undefined}
          transition={{ duration: 0.8, delay: 0.6 }}
        />

        {/* Eixos */}
        <line x1={pad} y1={svgH - pad} x2={svgW - pad} y2={svgH - pad} stroke="var(--grid)" strokeWidth={1} />
        <line x1={pad} y1={pad} x2={pad} y2={svgH - pad} stroke="var(--grid)" strokeWidth={1} />

        {/* Ticks Y */}
        {[25, 50, 75, 100].map(v => (
          <g key={v}>
            <line x1={pad - 3} y1={yScale(v)} x2={pad + 3} y2={yScale(v)} stroke="var(--muted-2)" strokeWidth={1} />
            <text x={pad - 6} y={yScale(v) + 4} textAnchor="end" fontFamily="var(--font-mono)" fontSize={fsTick} fill="var(--muted-2)">{v}</text>
          </g>
        ))}

        {/* Linha de progressão */}
        <motion.path
          d={path}
          fill="none"
          stroke="var(--signal)"
          strokeWidth={2.5}
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={!shouldReduceMotion ? { pathLength: 0, opacity: 0 } : undefined}
          animate={inView ? { pathLength: 1, opacity: 1 } : undefined}
          transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1] }}
        />

        {/* Pontos de dado — círculos vazados, para que o ponto terminal
            cheio + anel se destaque por FORMA e não por matiz */}
        {DATA_POINTS.slice(0, -1).map((pt, i) => (
          <motion.circle
            key={i}
            cx={xScale(pt.week)}
            cy={yScale(pt.strength)}
            r={3}
            fill="var(--paper)"
            stroke="var(--signal)"
            strokeWidth={1.4}
            initial={!shouldReduceMotion ? { opacity: 0, r: 0 } : undefined}
            animate={inView ? { opacity: 0.85, r: 3 } : undefined}
            transition={{ duration: 0.3, delay: shouldReduceMotion ? 0 : 1.0 + i * 0.04 }}
          />
        ))}

        {/* Ponto final destacado — cheio, com anel externo */}
        <motion.g
          initial={!shouldReduceMotion ? { opacity: 0, scale: 0 } : undefined}
          animate={inView ? { opacity: 1, scale: 1 } : undefined}
          transition={{ duration: 0.4, delay: 1.6, ease: [0.34, 1.56, 0.64, 1] }}
          style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
        >
          <circle cx={xScale(lastPt.week)} cy={yScale(lastPt.strength)} r={5} fill="var(--signal)" />
          <circle
            cx={xScale(lastPt.week)} cy={yScale(lastPt.strength)} r={9.5}
            fill="none" stroke="var(--signal)" strokeWidth={1} opacity={0.5}
          />
        </motion.g>
      </svg>

      {/* State-line Tufte */}
      {/* Sempre no fluxo — só a opacidade muda. Montar no inView empurrava
          o conteúdo abaixo e desalinhava a navegação por âncora. */}
      {(
        <p style={{
          opacity: inView ? 1 : 0,
          transition: 'opacity var(--dur-ui) var(--ease-micro)',
          fontFamily: 'var(--font-mono)',
          fontSize: 'var(--text-xs)',
          color: 'var(--muted)',
          fontStyle: 'italic',
          marginTop: 'var(--space-2)',
          textAlign: 'center',
        }}>
          {lang === 'en'
            ? '21-week strength progression with real-time GenAI coaching.'
            : 'Progressão de força em 21 semanas com coaching GenAI em tempo real.'}
        </p>
      )}

      {/* Micro-balão de chat GenAI */}
      <motion.div
        initial={!shouldReduceMotion ? { opacity: 0, y: 8, scale: 0.95 } : undefined}
        animate={inView ? { opacity: 1, y: 0, scale: 1 } : undefined}
        transition={{ duration: 0.4, delay: shouldReduceMotion ? 0 : 1.8 }}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 'var(--space-2)',
          backgroundColor: 'var(--surface)',
          border: 'var(--border-base)',
          borderRadius: 'var(--radius)',
          padding: '8px 14px',
          marginTop: 'var(--space-3)',
          boxShadow: 'var(--shadow-sm)',
        }}
      >
        <span style={{ fontSize: 14 }}>🤖</span>
        <span style={{
          fontFamily: 'var(--font-mono)',
          fontSize: 'var(--text-xs)',
          color: 'var(--muted)',
        }}>
          {lang === 'en'
            ? '"Increase the weight by 5% next week."'
            : '"Aumente o peso em 5% semana que vem."'}
        </span>
      </motion.div>
    </div>
  )
}
