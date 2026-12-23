import { useId } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { useContainerWidth } from '@/lib/responsive'

interface KpiDashboardProps {
  reducedMotion?: boolean
  inView?: boolean
  lang?: 'pt' | 'en'
}

/* Easing padrão do sistema (mesma dos demais visuais) */
const EASE = [0.16, 1, 0.3, 1] as const

/* Categorias operacionais monitoradas.
   Sem matiz, a família de indicador é codificada por PESO DE TINTA
   + PADRÃO DE TRAÇO na régua lateral e na sparkline:
     custo → tinta cheia, traço sólido
     prod  → tinta cheia, traço tracejado
     sla   → tinta secundária, traço pontilhado
   Ambos os canais sobrevivem à impressão em escala de cinza. */
type Cat = 'custo' | 'prod' | 'sla'

interface CatStyle {
  ink: string
  /** strokeDasharray da sparkline; undefined = sólido */
  dash?: string
  /** régua lateral do tile (gradiente vertical = traço no eixo Y) */
  rule: string
}

const CAT_STYLE: Record<Cat, CatStyle> = {
  custo: {
    ink: 'var(--signal)',
    rule: 'var(--signal)',
  },
  prod: {
    ink: 'var(--signal)',
    dash: '5 3',
    rule: 'repeating-linear-gradient(to bottom, var(--signal) 0 6px, transparent 6px 10px)',
  },
  sla: {
    ink: 'var(--value)',
    dash: '1.5 3',
    rule: 'repeating-linear-gradient(to bottom, var(--value) 0 2px, transparent 2px 5px)',
  },
}

/* Os 12 indicadores monitorados (custo · produtividade · SLA).
   As curvas são ilustrativas: nenhum valor da empresa aparece aqui. */
interface Kpi {
  label: { pt: string; en: string }
  cat: Cat
  spark: number[] // 0..1
}

const KPIS: Kpi[] = [
  { label: { pt: 'SLA', en: 'SLA' }, cat: 'sla', spark: [0.4, 0.55, 0.5, 0.7, 0.82, 0.9] },
  { label: { pt: 'CUSTO', en: 'COST' }, cat: 'custo', spark: [0.8, 0.72, 0.75, 0.6, 0.5, 0.42] },
  { label: { pt: 'PROD.', en: 'PROD.' }, cat: 'prod', spark: [0.3, 0.35, 0.5, 0.48, 0.62, 0.78] },
  { label: { pt: 'OTIF', en: 'OTIF' }, cat: 'sla', spark: [0.5, 0.6, 0.55, 0.7, 0.66, 0.8] },
  { label: { pt: 'TICKET', en: 'TICKET' }, cat: 'sla', spark: [0.7, 0.6, 0.65, 0.5, 0.52, 0.4] },
  { label: { pt: 'BACKLOG', en: 'BACKLOG' }, cat: 'prod', spark: [0.85, 0.7, 0.72, 0.55, 0.45, 0.3] },
  { label: { pt: 'RETRAB.', en: 'REWORK' }, cat: 'prod', spark: [0.6, 0.65, 0.5, 0.45, 0.48, 0.3] },
  { label: { pt: 'CUMPR.', en: 'COMPL.' }, cat: 'sla', spark: [0.5, 0.45, 0.6, 0.7, 0.68, 0.84] },
  { label: { pt: 'CAPEX', en: 'CAPEX' }, cat: 'custo', spark: [0.3, 0.3, 0.6, 0.6, 0.7, 0.7] },
  { label: { pt: 'FTE', en: 'FTE' }, cat: 'prod', spark: [0.4, 0.4, 0.55, 0.55, 0.55, 0.65] },
  { label: { pt: 'DESVIO', en: 'VAR.' }, cat: 'custo', spark: [0.6, 0.4, 0.55, 0.35, 0.42, 0.25] },
  { label: { pt: 'NPS OP.', en: 'NPS OP.' }, cat: 'sla', spark: [0.4, 0.5, 0.48, 0.6, 0.7, 0.72] },
]

/* Sparkline em SVG.
   O desenho progressivo vem de um clip que varre da esquerda para a
   direita — e NÃO de pathLength, porque framer-motion implementa
   pathLength escrevendo strokeDasharray, o que apagaria o padrão de
   traço que agora carrega a categoria. */
function Sparkline({ points, color, dash, animate, delay }: {
  points: number[]; color: string; dash?: string; animate: boolean; delay: number
}) {
  const w = 46, h = 14
  const clipId = `spark-${useId().replace(/:/g, '')}`
  const d = points
    .map((p, i) => {
      const x = (i / (points.length - 1)) * w
      const y = h - p * h
      return `${x.toFixed(1)},${y.toFixed(1)}`
    })
    .join(' ')
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ display: 'block' }} aria-hidden="true">
      <defs>
        <clipPath id={clipId}>
          <motion.rect
            x={-1}
            y={-2}
            height={h + 4}
            initial={animate ? { width: 0 } : undefined}
            animate={animate ? { width: w + 2 } : undefined}
            width={animate ? undefined : w + 2}
            transition={{ duration: 0.8, delay, ease: EASE }}
          />
        </clipPath>
      </defs>
      <polyline
        points={d}
        fill="none"
        stroke={color}
        strokeWidth={1.5}
        strokeDasharray={dash}
        strokeLinecap={dash ? 'butt' : 'round'}
        strokeLinejoin="round"
        opacity={0.9}
        clipPath={`url(#${clipId})`}
      />
    </svg>
  )
}

export function KpiDashboard({ reducedMotion = false, inView = false, lang = 'pt' }: KpiDashboardProps) {
  const shouldReduceMotion = useReducedMotion() || reducedMotion
  /* Três colunas são a identidade do painel (4×3 = "12 indicadores").
     Quando o contêiner aperta, o que cede é o respiro do tile e o
     tracking do rótulo — não a grade, e não o tamanho da fonte. */
  const { ref, compact } = useContainerWidth<HTMLDivElement>(360)

  return (
    <div ref={ref} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)', padding: 'var(--viz-pad)' }}>
      {/* Cabeçalho do painel — título + indicador de atualização */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span style={{
          fontFamily: 'var(--font-mono)',
          fontSize: 'var(--text-xs)',
          fontWeight: 'var(--weight-semibold)',
          color: 'var(--muted)',
          letterSpacing: 'var(--tracking-wide)',
          textTransform: 'uppercase',
        }}>
          {lang === 'en' ? 'Operational Panel' : 'Painel Operacional'}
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
            {lang === 'en' ? 'weekly' : 'semanal'}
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
          const cat = CAT_STYLE[kpi.cat]
          return (
            <motion.div
              key={kpi.label.pt}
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
                padding: compact ? 'var(--space-2) 6px var(--space-2) 10px' : 'var(--space-2) var(--space-3)',
                minWidth: 0,
                display: 'flex',
                flexDirection: 'column',
                gap: 2,
                minHeight: 58,
                overflow: 'hidden',
              }}
            >
              {/* Faixa de categoria na borda esquerda — o PADRÃO do traço
                  (sólido / tracejado / pontilhado) é a categoria. */}
              <span style={{
                position: 'absolute',
                left: 0,
                top: 6,
                bottom: 6,
                width: 2,
                borderRadius: 2,
                background: cat.rule,
                opacity: 0.85,
              }} />
              <span style={{
                fontFamily: 'var(--font-mono)',
                fontSize: 'var(--text-xs)',
                color: 'var(--muted-2)',
                letterSpacing: compact ? '0.04em' : 'var(--tracking-wide)',
                textTransform: 'uppercase',
                whiteSpace: 'nowrap',
              }}>
                {kpi.label[lang]}
              </span>
              <div style={{ marginTop: 'auto' }}>
                <Sparkline
                  points={kpi.spark}
                  color={cat.ink}
                  dash={cat.dash}
                  animate={inView && !shouldReduceMotion}
                  delay={0.5 + i * 0.04}
                />
              </div>
            </motion.div>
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
            ? '12 KPIs (cost · productivity · SLA) tracked in weekly Advanced Excel reports. Illustrative curves.'
            : '12 KPIs (custo · produtividade · SLA) acompanhados em relatórios semanais no Excel Avançado. Curvas ilustrativas.'}
        </p>
      )}
    </div>
  )
}
