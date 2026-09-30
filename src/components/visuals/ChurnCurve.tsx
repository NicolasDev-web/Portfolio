import { useEffect, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { useContainerWidth } from '@/lib/responsive'

interface ChurnCurveProps {
  reducedMotion?: boolean
  inView?: boolean
  lang?: 'pt' | 'en'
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

export function ChurnCurve({ reducedMotion = false, inView = false, lang = 'pt' }: ChurnCurveProps) {
  const shouldReduceMotion = useReducedMotion() || reducedMotion
  const [phase, setPhase] = useState(0)
  /* viewBox do tamanho do contêiner: em ~340px o de 480 reduzia os
     rótulos dos eixos a ~5px. No compacto o viewBox encolhe e o corpo
     sobe, então o texto sai em tamanho real. */
  const { ref, compact } = useContainerWidth<Element>(460)
  const svgW = compact ? 340 : 480
  const svgH = compact ? 230 : 240
  const pad = compact ? 34 : 40
  const fsAxis = compact ? 10 : 9
  const fsLegend = compact ? 9.5 : 8

  useEffect(() => {
    if (!inView || shouldReduceMotion) return
    const t1 = setTimeout(() => setPhase(1), 600)
    const t2 = setTimeout(() => setPhase(2), 1600)
    const t3 = setTimeout(() => setPhase(3), 2400)
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3) }
  }, [inView, shouldReduceMotion])

  if (shouldReduceMotion) {
    return (
      <svg ref={ref} viewBox={`0 0 ${svgW} ${svgH}`} width="100%" aria-label={lang === 'en' ? 'Cohort survival curve' : 'Curva de sobrevivência de coorte'}>
        {/* Estado estático simplificado — mesma codificação do estado final:
            alto risco = ponto cheio dentro de um anel; baixo risco = círculo
            vazado e menor. */}
        <path d={survivalPath(svgW, svgH, pad)} fill="none" stroke="var(--signal)" strokeWidth={2} />
        {COHORT.slice(0, 20).map((pt, i) => {
          const cx = pad + pt.x * (svgW - pad * 2)
          const cy = pad + pt.y * (svgH - pad * 2)
          const isHighRisk = pt.risk > 0.72
          return isHighRisk ? (
            <g key={i}>
              <circle cx={cx} cy={cy} r={4} fill="var(--signal)" />
              <circle cx={cx} cy={cy} r={8} fill="none" stroke="var(--signal)" strokeWidth={1} opacity={0.55} />
            </g>
          ) : (
            <circle key={i} cx={cx} cy={cy} r={2.5} fill="none" stroke="var(--muted-2)" strokeWidth={1.2} opacity={0.8} />
          )
        })}
      </svg>
    )
  }

  const path = survivalPath(svgW, svgH, pad)

  return (
    <div ref={ref} style={{ position: 'relative' }}>
      <svg viewBox={`0 0 ${svgW} ${svgH}`} width="100%" aria-hidden="true">
        <defs>
          {/* Hachura 45° — substitui o preenchimento tingido sob a curva.
              Textura, não matiz; puramente decorativa (a curva carrega o dado). */}
          <pattern id="churn-hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <line x1="0" y1="0" x2="0" y2="6" stroke="var(--grid)" strokeWidth="1.4" />
          </pattern>
        </defs>

        {/* Eixos */}
        <line x1={pad} y1={svgH - pad} x2={svgW - pad} y2={svgH - pad} stroke="var(--grid)" strokeWidth={1} />
        <line x1={pad} y1={pad} x2={pad} y2={svgH - pad} stroke="var(--grid)" strokeWidth={1} />

        {/* Labels eixo */}
        <text x={svgW / 2} y={svgH - 6} textAnchor="middle" fontFamily="var(--font-mono)" fontSize={fsAxis} fill="var(--muted)">{lang === 'en' ? 'time (months)' : 'tempo (meses)'}</text>
        <text x={14} y={svgH / 2} textAnchor="middle" fontFamily="var(--font-mono)" fontSize={fsAxis} fill="var(--muted)" transform={`rotate(-90, 14, ${svgH / 2})`}>{lang === 'en' ? 'survival' : 'sobrevivência'}</text>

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

        {/* Área sob a curva — hachura leve (Tufte: fill raramente adiciona informação) */}
        {phase >= 2 && (
          <motion.path
            d={`${path} L ${svgW - pad},${svgH - pad} L ${pad},${svgH - pad} Z`}
            fill="url(#churn-hatch)"
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.5 }}
            transition={{ duration: 0.6, delay: 0.8 }}
          />
        )}

        {/* Pontos de coorte — aparecem e alguns "somem".
            Sem matiz disponível, o risco é codificado por FORMA + TAMANHO:
            baixo risco = círculo vazado pequeno (traço fino);
            alto risco  = ponto cheio, maior, envolvido por um anel. */}
        {COHORT.map((pt, i) => {
          const cx = pad + pt.x * (svgW - pad * 2)
          const cy = pad + pt.y * (svgH - pad * 2)
          const isHighRisk = pt.risk > 0.72
          const lit = isHighRisk && phase >= 3
          const vanished = !pt.survived && phase >= 2

          return (
            <g key={i}>
              {/* Anel de destaque — só no alto risco */}
              {lit && !vanished && (
                <motion.circle
                  cx={cx}
                  cy={cy}
                  r={9}
                  fill="none"
                  stroke="var(--signal)"
                  strokeWidth={1}
                  initial={{ opacity: 0, scale: 0.4 }}
                  animate={{ opacity: 0.55, scale: 1 }}
                  transition={{ duration: 0.5, delay: 0.05 * i + 0.3, ease: [0.16, 1, 0.3, 1] }}
                />
              )}
              <motion.circle
                cx={cx}
                cy={cy}
                r={lit ? 4 : 2.5}
                fill={lit ? 'var(--signal)' : 'none'}
                stroke={lit ? 'none' : 'var(--muted-2)'}
                strokeWidth={1.2}
                opacity={vanished ? 0 : (lit ? 0.95 : 0.65)}
                initial={{ opacity: 0, r: 0 }}
                animate={{
                  opacity: phase >= 1 ? (vanished ? 0 : (lit ? 0.95 : 0.65)) : 0,
                  r: phase >= 1 ? (lit ? 4 : 2.5) : 0,
                  scale: isHighRisk && phase === 3 ? [1, 1.4, 1] : 1,
                }}
                transition={{
                  opacity: { duration: 0.4, delay: 0.04 * i },
                  r: { duration: 0.3, delay: 0.04 * i },
                  scale: { duration: 0.6, delay: 0.05 * i + 0.3 },
                }}
              />
            </g>
          )
        })}

        {/* Legenda — as amostras repetem exatamente a forma dos pontos */}
        {phase >= 3 && (
          <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }}>
            <circle cx={svgW - pad - 64} cy={pad + 16} r={3.5} fill="var(--signal)" />
            <circle cx={svgW - pad - 64} cy={pad + 16} r={7.5} fill="none" stroke="var(--signal)" strokeWidth={1} opacity={0.55} />
            <text x={svgW - pad - 52} y={pad + 20} fontFamily="var(--font-mono)" fontSize={fsLegend} fill="var(--signal)">{lang === 'en' ? 'high risk' : 'alto risco'}</text>
            <circle cx={svgW - pad - 64} cy={pad + 34} r={2.5} fill="none" stroke="var(--muted-2)" strokeWidth={1.2} />
            <text x={svgW - pad - 52} y={pad + 38} fontFamily="var(--font-mono)" fontSize={fsLegend} fill="var(--muted)">{lang === 'en' ? 'low risk' : 'baixo risco'}</text>
          </motion.g>
        )}
      </svg>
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
          margin: 'var(--space-2) 0 0',
          padding: '0 var(--viz-pad) var(--viz-pad)',
          textAlign: 'center',
        }}>
          {lang === 'en'
            ? 'ML model flags high-risk customers (filled point with ring) before they churn.'
            : 'Modelo ML identifica clientes de alto risco (ponto cheio com anel) antes do cancelamento.'}
        </p>
      )}
    </div>
  )
}
