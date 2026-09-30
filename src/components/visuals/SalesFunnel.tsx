import { motion, useReducedMotion } from 'framer-motion'

interface SalesFunnelProps {
  reducedMotion?: boolean
  inView?: boolean
  lang?: 'pt' | 'en'
}

/* Acromático: a largura da barra carrega a magnitude e o wash de tinta
   sobe monotonicamente etapa a etapa (concentração). O estágio terminal
   (Convertidos) é marcado por hachura 45° + régua de tinta sólida à
   esquerda — canal de forma/textura, nunca matiz. */
const STAGES = [
  { id: 'leads',     label: { pt: 'Leads Gerados', en: 'Leads Generated' },     value: '12.4K', pct: 1.0,  wash: 0.10, terminal: false },
  { id: 'qualified', label: { pt: 'Leads Qualificados', en: 'Qualified Leads' }, value: '4.1K',  pct: 0.72, wash: 0.15, terminal: false },
  { id: 'proposal',  label: { pt: 'Em Proposta', en: 'In Proposal' },          value: '1.2K',  pct: 0.48, wash: 0.20, terminal: false },
  { id: 'converted', label: { pt: 'Convertidos', en: 'Converted' },            value: '312',   pct: 0.28, wash: 0.26, terminal: true  },
]

/* Hachura a 45° — textura do estágio terminal */
const HATCH_45 =
  'repeating-linear-gradient(45deg, var(--signal) 0 1px, transparent 1px 6px)'

const KPIS = [
  { label: { pt: 'VGV', en: 'GSV' }, value: 'R$2B+' },
  { label: { pt: 'VSO', en: 'SOR' }, value: '6,8%' },
  { label: { pt: 'CAC', en: 'CAC' }, value: '↓18%' },
  { label: { pt: 'CPL', en: 'CPL' }, value: '↓12%' },
]


export function SalesFunnel({ reducedMotion = false, inView = false, lang = 'pt' }: SalesFunnelProps) {
  const shouldReduceMotion = useReducedMotion() || reducedMotion
  const barH = 36
  const gap = 10

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)', padding: 'var(--viz-pad)' }}>
      {/* Funil */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: gap }}>
        {STAGES.map((stage, i) => {
          /* Percentual do trilho, não px: o trilho ocupa a largura que
             o contêiner tiver. Com 280px fixos ele estourava o card em
             telas estreitas. */
          const barWidth = `${stage.pct * 100}%`
          return (
            <div key={stage.id} style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
              <motion.div
                whileHover={!shouldReduceMotion ? { scale: 1.015 } : undefined}
                transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                style={{
                  flex: 1,
                  minWidth: 0,
                  height: barH,
                  backgroundColor: 'var(--surface-2)',
                  borderRadius: 'var(--radius-sm)',
                  overflow: 'hidden',
                  position: 'relative',
                  transformOrigin: 'left center',
                }}
              >
                <motion.div
                  initial={!shouldReduceMotion ? { width: '0%' } : { width: barWidth }}
                  animate={inView ? { width: barWidth } : { width: '0%' }}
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
                    backgroundColor: 'var(--signal)',
                    opacity: stage.wash,
                    backgroundImage: stage.terminal ? HATCH_45 : undefined,
                    borderRadius: 'var(--radius-sm)',
                  }}
                />
                {/* Régua terminal — marca o estágio de conversão sem usar matiz */}
                {stage.terminal && (
                  <span
                    aria-hidden
                    style={{
                      position: 'absolute',
                      left: 0,
                      top: 0,
                      bottom: 0,
                      width: 3,
                      backgroundColor: 'var(--signal)',
                      borderRadius: '2px 0 0 2px',
                    }}
                  />
                )}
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
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    minWidth: 0,
                  }}>
                    {stage.label[lang]}
                  </span>
                  <span style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: 'var(--text-sm)',
                    fontWeight: 'var(--weight-bold)',
                    color: 'var(--ink)',
                    flexShrink: 0,
                    paddingLeft: 'var(--space-2)',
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
          margin: 0,
        }}>
          {lang === 'en'
            ? 'Funnel of ~12K leads → 312 converted; KPIs monitored in real time.'
            : 'Funil de ~12K leads → 312 convertidos; KPIs monitorados em tempo real.'}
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
            key={kpi.label.pt}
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
              /* A direção já é literal no glifo ↓ do próprio valor —
                 não há matiz para codificá-la. */
              color: 'var(--ink)',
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
              {kpi.label[lang]}
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  )
}
