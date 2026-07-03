import { motion, useReducedMotion } from 'framer-motion'

interface SalesFunnelProps {
  reducedMotion?: boolean
  inView?: boolean
}

const STAGES = [
  { id: 'leads',       label: 'Leads Gerados',    value: '12.4K',  pct: 1.0,  color: 'var(--signal)' },
  { id: 'qualified',   label: 'Leads Qualificados',value: '4.1K',   pct: 0.72, color: 'var(--signal)' },
  { id: 'proposal',    label: 'Em Proposta',       value: '1.2K',   pct: 0.48, color: 'var(--signal)' },
  { id: 'converted',   label: 'Convertidos',       value: '312',    pct: 0.28, color: 'var(--positive)' },
]

const KPIS = [
  { label: 'VGV', value: 'R$2B+' },
  { label: 'VSO', value: '6,8%' },
  { label: 'CAC', value: '↓18%' },
  { label: 'CPL', value: '↓12%' },
]


export function SalesFunnel({ reducedMotion = false, inView = false }: SalesFunnelProps) {
  const shouldReduceMotion = useReducedMotion() || reducedMotion
  const W = 280
  const barH = 36
  const gap = 10
  const maxW = W

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)', padding: 'var(--space-4)' }}>
      {/* Funil */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: gap }}>
        {STAGES.map((stage, i) => {
          const barWidth = stage.pct * maxW
          return (
            <div key={stage.id} style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
              <motion.div
                whileHover={!shouldReduceMotion ? { scale: 1.015 } : undefined}
                transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                style={{
                  width: maxW,
                  height: barH,
                  backgroundColor: 'var(--surface-2)',
                  borderRadius: 'var(--radius-sm)',
                  overflow: 'hidden',
                  position: 'relative',
                  transformOrigin: 'left center',
                }}
              >
                <motion.div
                  initial={!shouldReduceMotion ? { width: 0 } : { width: barWidth }}
                  animate={inView ? { width: barWidth } : { width: 0 }}
                  transition={{
                    duration: shouldReduceMotion ? 0 : 0.7,
                    delay: shouldReduceMotion ? 0 : i * 0.15,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  style={{
                    position: 'absolute',
                    left: 0,
                    top: 0,
                    height: '100%',
                    backgroundColor: stage.color,
                    opacity: 0.15 + (1 - i * 0.15),
                    borderRadius: 'var(--radius-sm)',
                  }}
                />
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '0 10px',
                  }}
                >
                  <span style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: 'var(--text-xs)',
                    fontWeight: 'var(--weight-medium)',
                    color: 'var(--ink)',
                    letterSpacing: 'var(--tracking-wide)',
                    textTransform: 'uppercase',
                  }}>
                    {stage.label}
                  </span>
                  <span style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: 'var(--text-sm)',
                    fontWeight: 'var(--weight-bold)',
                    color: stage.color,
                  }}>
                    {stage.value}
                  </span>
                </div>
              </motion.div>
              {/* Setas de porcentagem removidas — as barras já comunicam a proporção (Tufte) */}
            </div>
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
          Funil de ~12K leads → 312 convertidos; KPIs monitorados em tempo real.
        </p>
      )}

      {/* KPIs */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(4, 1fr)',
        gap: 'var(--space-3)',
        borderTop: 'var(--border-base)',
        paddingTop: 'var(--space-4)',
      }}>
        {KPIS.map((kpi, i) => (
          <motion.div
            key={kpi.label}
            initial={!shouldReduceMotion ? { opacity: 0, y: 8 } : undefined}
            animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 8 }}
            transition={{ delay: shouldReduceMotion ? 0 : 0.6 + i * 0.1, duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            whileHover={!shouldReduceMotion ? { y: -2 } : undefined}
            style={{ textAlign: 'center' }}
          >
            <div style={{
              fontFamily: 'var(--font-mono)',
              fontSize: 'var(--text-lg)',
              fontWeight: 'var(--weight-bold)',
              color: kpi.value.startsWith('↓') ? 'var(--positive)' : 'var(--signal)',
              letterSpacing: 'var(--tracking-mono)',
            }}>
              {kpi.value}
            </div>
            <div style={{
              fontFamily: 'var(--font-mono)',
              fontSize: 'var(--text-xs)',
              color: 'var(--muted)',
              letterSpacing: 'var(--tracking-wide)',
              textTransform: 'uppercase',
            }}>
              {kpi.label}
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  )
}
