import { useEffect, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { useContainerWidth } from '@/lib/responsive'

interface LakehouseProps {
  reducedMotion?: boolean
  inView?: boolean
}

/* Acromático por design: a paleta de marca (Lava / Navy / Oat) saiu.
   INK  = tinta quente — vira creme dentro de .inverse.
   ON_INK = o que se escreve SOBRE a laje de tinta (inverte junto).
   MUTED = texto/traço secundário. */
const INK = 'var(--ink)'
const ON_INK = 'var(--paper)'
const MUTED = 'var(--muted)'
const MUTED_2 = 'var(--muted-2)'

const svgH = 300

const PILLAR_H = 46
const PILLAR_TOP = 52
const PILLAR_BOTTOM = PILLAR_TOP + PILLAR_H // 98
const MED_H = 32

/* Duas geometrias horizontais para a mesma arquitetura de três tiers.
   A vertical (o que é fundação, o que ela habilita) não muda — é a
   informação. O que muda é a largura do viewBox:

   WIDE    — 460 de largura, com folga lateral.
   COMPACT — 320, blocos encostados nas bordas, legendas encurtadas e
             corpo maior. Encolher o de 460 num contêiner de ~300px
             levava as legendas a ~4px. */
const WIDE = {
  svgW: 460,
  headX: 44,
  /* Pilares habilitados pelo Delta Lake (tier superior) */
  pillars: [
    { id: 'spark', label: 'Apache Spark', sub: 'Distributed Compute', cx: 80 },
    { id: 'unity', label: 'Unity Catalog', sub: 'Unified Governance', cx: 230 },
    { id: 'mlflow', label: 'MLflow', sub: 'ML Lifecycle', cx: 380 },
  ],
  pillarW: 100,
  /* Delta Lake — camada unificadora (foundation) */
  delta: { x: 40, y: 140, w: 380, h: 48 },
  medCx: [120, 230, 340],
  medW: 74,
  fs: { head: 9, pillar: 10.5, sub: 8, delta: 13, note: 8.5, side: 8, med: 9.5, tiny: 7, badge: 9 },
}

const COMPACT: typeof WIDE = {
  svgW: 320,
  headX: 6,
  pillars: [
    { id: 'spark', label: 'Apache Spark', sub: 'Compute', cx: 52 },
    { id: 'unity', label: 'Unity Catalog', sub: 'Governance', cx: 160 },
    { id: 'mlflow', label: 'MLflow', sub: 'ML Lifecycle', cx: 268 },
  ],
  pillarW: 100,
  delta: { x: 2, y: 140, w: 316, h: 48 },
  medCx: [52, 160, 268],
  medW: 88,
  fs: { head: 9.5, pillar: 10.5, sub: 9, delta: 14, note: 9, side: 8.5, med: 10, tiny: 8.5, badge: 9.5 },
}

/* Arquitetura medallion subindo em direção ao Delta Lake (tier inferior).
   Bronze/prata/ouro eram três matizes. Agora são um ramp ORDINAL duplo:
   valor de tinta crescente (muted-2 → muted → ink) E nível de
   preenchimento crescente do selo (vazado → miolo → cheio + anel).
   Ordinal e monotônico: sobrevive à escala de cinza; os nomes dos tiers
   continuam impressos ao lado. */
const MEDALLION_TIERS = [
  { id: 'bronze', label: 'Bronze', desc: 'Raw',     ink: MUTED_2, fill: 0, cy: 258 },
  { id: 'silver', label: 'Silver', desc: 'Refined', ink: MUTED,   fill: 1, cy: 246 },
  { id: 'gold',   label: 'Gold',   desc: 'Curated', ink: INK,     fill: 2, cy: 234 },
]

/* Partícula de dados percorrendo uma conexão (fluxo do lakehouse) */
function FlowParticle({ x1, y1, x2, y2, delay, active, r = 2.6, color = INK }: {
  x1: number; y1: number; x2: number; y2: number
  delay: number; active: boolean; r?: number; color?: string
}) {
  if (!active) return null
  return (
    <motion.circle
      r={r}
      fill={color}
      initial={{ cx: x1, cy: y1, opacity: 0 }}
      animate={{ cx: [x1, x2], cy: [y1, y2], opacity: [0, 0.95, 0.95, 0] }}
      transition={{ duration: 1.6, delay, repeat: Infinity, repeatDelay: 0.7, ease: 'easeInOut' }}
    />
  )
}

export function Lakehouse({ reducedMotion = false, inView = false }: LakehouseProps) {
  const shouldReduceMotion = useReducedMotion() || reducedMotion
  const [timedPhase, setPhase] = useState(0)
  /* Movimento reduzido: direto no estado final */
  const phase = shouldReduceMotion ? 4 : timedPhase
  const [hovered, setHovered] = useState(false)

  useEffect(() => {
    if (!inView || shouldReduceMotion) return
    const timers = [
      setTimeout(() => setPhase(1), 250),   // Delta Lake (foundation) primeiro
      setTimeout(() => setPhase(2), 900),   // pilares habilitados
      setTimeout(() => setPhase(3), 1500),  // medallion + ingestão
      setTimeout(() => setPhase(4), 2200),  // fluxo contínuo
    ]
    return () => timers.forEach(clearTimeout)
  }, [inView, shouldReduceMotion])

  const { ref, compact } = useContainerWidth<HTMLDivElement>(440)
  const G = compact ? COMPACT : WIDE
  const { svgW, headX, fs } = G
  const PILLARS = G.pillars
  const PILLAR_W = G.pillarW
  const DELTA = G.delta
  const DELTA_TOP = DELTA.y
  const DELTA_BOTTOM = DELTA.y + DELTA.h
  const MEDALLION = MEDALLION_TIERS.map((m, i) => ({ ...m, cx: G.medCx[i] }))
  const MED_W = G.medW

  const flowActive = phase >= 4 && !shouldReduceMotion
  const mlflow = PILLARS[2]

  return (
    <div
      ref={ref}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{ padding: 'var(--viz-pad)' }}
    >
      <svg
        viewBox={`0 0 ${svgW} ${svgH}`}
        width="100%"
        aria-label="Databricks Lakehouse Platform architecture"
        style={compact ? { maxWidth: 400, marginInline: 'auto' } : undefined}
      >
        <defs>
          <filter id="lava-glow" x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation="9" />
          </filter>
          <linearGradient id="delta-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={MUTED_2} />
            <stop offset="1" stopColor={INK} />
          </linearGradient>
        </defs>

        {/* Header do instrumento */}
        <motion.g
          initial={!shouldReduceMotion ? { opacity: 0 } : undefined}
          animate={phase >= 1 ? { opacity: 1 } : undefined}
          transition={{ duration: 0.4 }}
        >
          <circle cx={headX} cy={16} r={3} fill={INK} />
          <text x={headX + 10} y={20} fontFamily="var(--font-mono)" fontSize={fs.head} fontWeight={600} fill="var(--muted)" letterSpacing="1.5">
            LAKEHOUSE PLATFORM
          </text>
        </motion.g>

        {/* ---- Camada 1: fundação Delta Lake ---- */}
        {/* Glow lava sob a fundação (pulsa; intensifica no hover) */}
        {!shouldReduceMotion && (
          <motion.rect
            x={DELTA.x} y={DELTA.y} width={DELTA.w} height={DELTA.h} rx={12}
            fill={INK}
            filter="url(#lava-glow)"
            initial={{ opacity: 0 }}
            animate={phase >= 1 ? { opacity: hovered ? 0.42 : [0.18, 0.3, 0.18] } : { opacity: 0 }}
            transition={hovered
              ? { duration: 0.35 }
              : { duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
          />
        )}
        <motion.g
          initial={!shouldReduceMotion ? { opacity: 0, y: 10 } : undefined}
          animate={phase >= 1 ? { opacity: 1, y: 0 } : undefined}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
        >
          <rect
            x={DELTA.x} y={DELTA.y} width={DELTA.w} height={DELTA.h} rx={12}
            fill="url(#delta-fill)" stroke={INK} strokeWidth={1.5}
          />
          {/* trilho de fluxo unificado dentro da barra */}
          <line x1={DELTA.x + 16} y1={DELTA.y + DELTA.h / 2} x2={DELTA.x + DELTA.w - 16} y2={DELTA.y + DELTA.h / 2}
            stroke={INK} strokeWidth={1} strokeDasharray="2 5" opacity={0.35} />
          <text x={DELTA.x + (compact ? 12 : 20)} y={DELTA.y + 22} fontFamily="var(--font-mono)" fontSize={fs.delta} fontWeight={700} fill={ON_INK} letterSpacing="0.3">
            Delta Lake
          </text>
          <text x={DELTA.x + (compact ? 12 : 20)} y={DELTA.y + 37} fontFamily="var(--font-mono)" fontSize={fs.note} fill={ON_INK} letterSpacing={compact ? 0 : 0.5}>
            {compact ? 'Lakehouse Foundation · ACID' : 'Unified Lakehouse Foundation · ACID'}
          </text>
          <text x={DELTA.x + DELTA.w - (compact ? 10 : 14)} y={DELTA.y + 22} textAnchor="end" fontFamily="var(--font-mono)" fontSize={fs.side} fill={ON_INK} opacity={0.85}>
            storage
          </text>
          <text x={DELTA.x + DELTA.w - (compact ? 10 : 14)} y={DELTA.y + 34} textAnchor="end" fontFamily="var(--font-mono)" fontSize={fs.side} fill={ON_INK} opacity={0.85}>
            + governance
          </text>
        </motion.g>

        {/* ---- Conexões Delta → pilares (a fundação habilita os pilares) ---- */}
        {PILLARS.map((p, i) => (
          <motion.line
            key={`c-${p.id}`}
            x1={p.cx} y1={DELTA_TOP} x2={p.cx} y2={PILLAR_BOTTOM}
            stroke="var(--border)" strokeWidth={1.5}
            initial={!shouldReduceMotion ? { pathLength: 0, opacity: 0 } : undefined}
            animate={phase >= 2 ? { pathLength: 1, opacity: 1 } : undefined}
            transition={{ duration: 0.4, delay: shouldReduceMotion ? 0 : i * 0.1 }}
          />
        ))}
        {/* MLflow → AutoML (AutoML é camada acima do MLflow) */}
        <motion.line
          x1={mlflow.cx} y1={PILLAR_TOP} x2={mlflow.cx} y2={40}
          stroke="var(--border)" strokeWidth={1.5} strokeDasharray="3 3"
          initial={!shouldReduceMotion ? { pathLength: 0, opacity: 0 } : undefined}
          animate={phase >= 2 ? { pathLength: 1, opacity: 1 } : undefined}
          transition={{ duration: 0.35, delay: 0.35 }}
        />

        {/* ---- Camada 2: pilares ---- */}
        {PILLARS.map((p, i) => (
          <motion.g
            key={p.id}
            initial={!shouldReduceMotion ? { opacity: 0, y: -8 } : undefined}
            animate={phase >= 2 ? { opacity: 1, y: 0 } : undefined}
            transition={{ duration: 0.4, delay: shouldReduceMotion ? 0 : 0.1 + i * 0.12, ease: [0.34, 1.56, 0.64, 1] }}
          >
            <rect x={p.cx - PILLAR_W / 2} y={PILLAR_TOP} width={PILLAR_W} height={PILLAR_H} rx={8}
              fill="var(--surface)" stroke="var(--border)" strokeWidth={1} />
            <rect x={p.cx - PILLAR_W / 2} y={PILLAR_TOP + 8} width={3} height={PILLAR_H - 16} rx={2} fill={INK} opacity={0.85} />
            <text x={p.cx - PILLAR_W / 2 + 13} y={PILLAR_TOP + 20} fontFamily="var(--font-mono)" fontSize={fs.pillar} fontWeight={600} fill="var(--ink)">
              {p.label}
            </text>
            <text x={p.cx - PILLAR_W / 2 + 13} y={PILLAR_TOP + 34} fontFamily="var(--font-mono)" fontSize={fs.sub} fill="var(--muted)">
              {p.sub}
            </text>
          </motion.g>
        ))}

        {/* AutoML — chip acima do MLflow */}
        <motion.g
          initial={!shouldReduceMotion ? { opacity: 0, scale: 0.7 } : undefined}
          animate={phase >= 2 ? { opacity: 1, scale: 1 } : undefined}
          transition={{ duration: 0.35, delay: 0.6, ease: [0.34, 1.56, 0.64, 1] }}
          style={{ originX: `${mlflow.cx}px`, originY: '26px' }}
        >
          <rect x={mlflow.cx - 40} y={12} width={80} height={28} rx={7}
            fill="var(--surface)" stroke={INK} strokeWidth={1} strokeOpacity={0.5} />
          <text x={mlflow.cx} y={26} textAnchor="middle" fontFamily="var(--font-mono)" fontSize={10} fontWeight={600} fill="var(--ink)">
            AutoML
          </text>
          <text x={mlflow.cx} y={36} textAnchor="middle" fontFamily="var(--font-mono)" fontSize={fs.tiny} fill="var(--muted)">
            on MLflow
          </text>
        </motion.g>

        {/* ---- Camada 3: fluxo medallion (bronze → silver → gold) subindo ao Delta ---- */}
        {/* linhas de ingestão subindo à fundação */}
        {MEDALLION.map((m, i) => (
          <motion.line
            key={`i-${m.id}`}
            x1={m.cx} y1={m.cy - MED_H / 2} x2={m.cx} y2={DELTA_BOTTOM}
            stroke="var(--border)" strokeWidth={1.25}
            initial={!shouldReduceMotion ? { pathLength: 0, opacity: 0 } : undefined}
            animate={phase >= 3 ? { pathLength: 1, opacity: 0.9 } : undefined}
            transition={{ duration: 0.4, delay: shouldReduceMotion ? 0 : i * 0.12 }}
          />
        ))}
        {/* setas de refinamento bronze → silver → gold */}
        {[0, 1].map((i) => {
          const a = MEDALLION[i], b = MEDALLION[i + 1]
          return (
            <motion.line
              key={`r-${i}`}
              x1={a.cx + MED_W / 2} y1={a.cy} x2={b.cx - MED_W / 2} y2={b.cy}
              stroke={ON_INK} strokeWidth={1} strokeDasharray="3 3" opacity={0.5}
              initial={!shouldReduceMotion ? { pathLength: 0 } : undefined}
              animate={phase >= 3 ? { pathLength: 1 } : undefined}
              transition={{ duration: 0.4, delay: 0.4 + i * 0.15 }}
            />
          )
        })}
        {MEDALLION.map((m, i) => (
          <motion.g
            key={m.id}
            initial={!shouldReduceMotion ? { opacity: 0, y: 10 } : undefined}
            animate={phase >= 3 ? { opacity: 1, y: 0 } : undefined}
            transition={{ duration: 0.4, delay: shouldReduceMotion ? 0 : 0.15 + i * 0.12, ease: [0.16, 1, 0.3, 1] }}
          >
            <rect x={m.cx - MED_W / 2} y={m.cy - MED_H / 2} width={MED_W} height={MED_H} rx={7}
              fill="var(--surface)" stroke="var(--border)" strokeWidth={1} />
            <circle cx={m.cx - MED_W / 2 + 12} cy={m.cy} r={4} fill={m.ink} />
            <text x={m.cx - MED_W / 2 + 22} y={m.cy - 1} fontFamily="var(--font-mono)" fontSize={fs.med} fontWeight={600} fill="var(--ink)">
              {m.label}
            </text>
            <text x={m.cx - MED_W / 2 + 22} y={m.cy + 10} fontFamily="var(--font-mono)" fontSize={fs.tiny} fill="var(--muted)">
              {m.desc}
            </text>
          </motion.g>
        ))}

        {/* ---- Partículas de fluxo (dado percorrendo o lakehouse) ---- */}
        {/* ingestão: medallion → Delta Lake */}
        {MEDALLION.map((m, i) => (
          <FlowParticle key={`fp-in-${m.id}`}
            x1={m.cx} y1={m.cy - MED_H / 2} x2={m.cx} y2={DELTA_BOTTOM}
            delay={i * 0.4} active={flowActive} color={m.ink} />
        ))}
        {/* serving: Delta Lake → pilares */}
        {PILLARS.map((p, i) => (
          <FlowParticle key={`fp-up-${p.id}`}
            x1={p.cx} y1={DELTA_TOP} x2={p.cx} y2={PILLAR_BOTTOM}
            delay={0.5 + i * 0.35} active={flowActive} />
        ))}
        {/* fluxo unificado atravessando a fundação */}
        <FlowParticle
          x1={DELTA.x + 16} y1={DELTA.y + DELTA.h / 2} x2={DELTA.x + DELTA.w - 16} y2={DELTA.y + DELTA.h / 2}
          delay={0.9} active={flowActive} r={3} />

        {/* Selo Student Fellow */}
        {phase >= 4 && (
          <motion.g
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, ease: [0.34, 1.56, 0.64, 1] }}
          >
            <rect x={svgW - (compact ? 162 : 148)} y={svgH - 26} width={compact ? 160 : 140} height={20} rx={6}
              fill={INK} opacity={0.1} stroke={INK} strokeWidth={1} />
            <text x={svgW - (compact ? 82 : 78)} y={svgH - 12} textAnchor="middle" fontFamily="var(--font-mono)" fontSize={fs.badge} fontWeight={700} fill={INK}>
              Databricks Student Fellow
            </text>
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
          marginTop: 'var(--space-2)',
          textAlign: 'center',
        }}>
          Delta Lake unifies medallion ingestion (bronze → silver → gold), governance and ML on a single Lakehouse foundation.
        </p>
      )}
    </div>
  )
}
