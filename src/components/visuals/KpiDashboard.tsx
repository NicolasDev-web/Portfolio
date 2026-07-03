import { motion, useReducedMotion } from 'framer-motion'

interface KpiDashboardProps {
  reducedMotion?: boolean
  inView?: boolean
}

/* Easing padrão do sistema (mesma dos demais visuais) */
const EASE = [0.16, 1, 0.3, 1] as const

/* Categorias operacionais monitoradas — cor por família de indicador */
type Cat = 'custo' | 'prod' | 'sla'
const CAT_COLOR: Record<Cat, string> = {
  custo: 'var(--signal)',
  prod: 'var(--positive)',
  sla: 'var(--signal)',
}

/* 12 indicadores operacionais — "12 indicadores monitorados" (custo · produtividade · SLA) */
interface Kpi {
  label: string
  value: string
  cat: Cat
  trend?: 'up' | 'down' // positivo do ponto de vista do negócio
  spark?: number[] // sparkline opcional (0..1)
  live?: boolean // pulso "ao vivo" — gated por inView
}

const KPIS: Kpi[] = [
  { label: 'SLA',     value: '98,2%', cat: 'sla',   trend: 'up',   spark: [0.4, 0.55, 0.5, 0.7, 0.82, 0.9], live: true },
  { label: 'CUSTO',   value: '↓9%',   cat: 'custo', trend: 'down' },
  { label: 'PROD.',   value: '↑14%',  cat: 'prod',  trend: 'up',   spark: [0.3, 0.35, 0.5, 0.48, 0.62, 0.78] },
  { label: 'OTIF',    value: '96%',   cat: 'sla',   trend: 'up' },
  { label: 'TICKET',  value: '4,2h',  cat: 'sla' },
  { label: 'BACKLOG', value: '23',    cat: 'prod',  trend: 'down' },
  { label: 'RETRAB.', value: '↓6%',   cat: 'prod',  trend: 'down' },
  { label: 'CUMPR.',  value: '94%',   cat: 'sla',   trend: 'up',   spark: [0.5, 0.45, 0.6, 0.7, 0.68, 0.84] },
  { label: 'CAPEX',   value: 'R$1,2M',cat: 'custo' },
  { label: 'FTE',     value: '18',    cat: 'prod' },
  { label: 'DESVIO',  value: '↓3%',   cat: 'custo', trend: 'down' },
  { label: 'NPS OP.', value: '72',    cat: 'sla',   trend: 'up' },
]

/* Sparkline em SVG — desenho via pathLength (transform-safe) */
function Sparkline({ points, color, animate, delay }: {
  points: number[]; color: string; animate: boolean; delay: number
}) {
  const w = 46, h = 14
  const d = points
    .map((p, i) => {
      const x = (i / (points.length - 1)) * w
      const y = h - p * h
      return `${x.toFixed(1)},${y.toFixed(1)}`
    })
    .join(' ')
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ display: 'block' }} aria-hidden="true">
      <motion.polyline
        points={d}
        fill="none"
        stroke={color}
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={animate ? { pathLength: 0, opacity: 0 } : undefined}
        animate={animate ? { pathLength: 1, opacity: 0.9 } : undefined}
        transition={{ duration: 0.8, delay, ease: EASE }}
      />
    </svg>
  )
}

export function KpiDashboard({ reducedMotion = false, inView = false }: KpiDashboardProps) {
  const shouldReduceMotion = useReducedMotion() || reducedMotion

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)', padding: 'var(--space-4)' }}>
      {/* Cabeçalho do painel — título + indicador "ao vivo" */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span style={{
          fontFamily: 'var(--font-mono)',
          fontSize: 'var(--text-xs)',
          fontWeight: 'var(--weight-semibold)',
          color: 'var(--muted)',
          letterSpacing: 'var(--tracking-wide)',
          textTransform: 'uppercase',
        }}>
          Painel Operacional
        </span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
          <motion.span
            style={{
              width: 6,
              height: 6,
              borderRadius: '50%',
              backgroundColor: 'var(--positive)',
              display: 'block',
            }}
            animate={inView && !shouldReduceMotion ? { opacity: [1, 0.3, 1], scale: [1, 0.85, 1] } : undefined}
            transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
          />
          <span style={{
            fontFamily: 'var(--font-mono)',
            fontSize: 'var(--text-xs)',
            color: 'var(--muted-2)',
            letterSpacing: 'var(--tracking-mono)',
            textTransform: 'uppercase',
          }}>
            live
          </span>
        </div>
      </div>

      {/* Grade de 12 KPIs — stagger reveal (fade + y + scale) */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(3, 1fr)',
        gap: 'var(--space-2)',
      }}>
        {KPIS.map((kpi, i) => {
          const color = CAT_COLOR[kpi.cat]
          return (
            <motion.div
              key={kpi.label}
              initial={!shouldReduceMotion ? { opacity: 0, y: 10, scale: 0.94 } : undefined}
              animate={inView ? { opacity: 1, y: 0, scale: 1 } : { opacity: 0, y: 10, scale: 0.94 }}
              transition={{
                duration: shouldReduceMotion ? 0 : 0.42,
                delay: shouldReduceMotion ? 0 : 0.05 + i * 0.04,
                ease: EASE,
              }}
              whileHover={!shouldReduceMotion ? { y: -2, scale: 1.02 } : undefined}
              style={{
                position: 'relative',
                backgroundColor: 'var(--surface-2)',
                border: 'var(--border-base)',
                borderRadius: 'var(--radius-sm)',
                padding: 'var(--space-2) var(--space-3)',
                display: 'flex',
                flexDirection: 'column',
                gap: 2,
                minHeight: 58,
                overflow: 'hidden',
              }}
            >
              {/* Faixa de categoria na borda esquerda */}
              <span style={{
                position: 'absolute',
                left: 0,
                top: 6,
                bottom: 6,
                width: 2,
                borderRadius: 2,
                backgroundColor: color,
                opacity: 0.7,
              }} />
              <span style={{
                fontFamily: 'var(--font-mono)',
                fontSize: 'var(--text-xs)',
                color: 'var(--muted-2)',
                letterSpacing: 'var(--tracking-wide)',
                textTransform: 'uppercase',
              }}>
                {kpi.label}
              </span>
              <span style={{
                fontFamily: 'var(--font-mono)',
                fontSize: 'var(--text-sm)',
                fontWeight: 'var(--weight-bold)',
                color: kpi.trend === 'down' || kpi.trend === 'up' ? 'var(--positive)' : 'var(--signal)',
                letterSpacing: 'var(--tracking-mono)',
                lineHeight: 1.1,
              }}>
                {kpi.value}
              </span>
              {kpi.spark && (
                <div style={{ marginTop: 2 }}>
                  <Sparkline
                    points={kpi.spark}
                    color={color}
                    animate={inView && !shouldReduceMotion}
                    delay={0.5 + i * 0.04}
                  />
                </div>
              )}
            </motion.div>
          )
        })}
      </div>

      {/* State-line Tufte */}
      {inView && (
        <p style={{
          fontFamily: 'var(--font-mono)',
          fontSize: 'var(--text-xs)',
          color: 'var(--muted)',
          fontStyle: 'italic',
          margin: 0,
        }}>
          12 KPIs (custo · produtividade · SLA) acompanhados em relatórios semanais no Excel Avançado.
        </p>
      )}
    </div>
  )
}
