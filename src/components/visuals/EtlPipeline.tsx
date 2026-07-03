import { motion, useReducedMotion } from 'framer-motion'

interface EtlPipelineProps {
  reducedMotion?: boolean
  inView?: boolean
}

const NODES = [
  { id: 'extract', label: 'Extract', sub: 'Salesforce · SQL Server', x: 60, y: 100 },
  { id: 'transform', label: 'Transform', sub: 'Pentaho PDI · Python', x: 240, y: 100 },
  { id: 'load', label: 'Load', sub: 'Power BI · Data Lake', x: 420, y: 100 },
]

const EDGES = [
  { from: 0, to: 1 },
  { from: 1, to: 2 },
]

/* Pacote de dados que flui na aresta */
function Packet({ x1, y1, x2, y2, delay, shouldReduceMotion }: {
  x1: number; y1: number; x2: number; y2: number
  delay: number; shouldReduceMotion: boolean
}) {
  if (shouldReduceMotion) return null
  return (
    <motion.circle
      r={4}
      fill="var(--signal)"
      opacity={0.8}
      animate={{
        cx: [x1, x2],
        cy: [y1, y2],
        opacity: [0, 0.8, 0.8, 0],
      }}
      transition={{
        duration: 1.4,
        delay,
        repeat: Infinity,
        repeatDelay: 0.8,
        ease: 'easeInOut',
      }}
    />
  )
}

export function EtlPipeline({ reducedMotion = false, inView = false }: EtlPipelineProps) {
  const shouldReduceMotion = useReducedMotion() || reducedMotion

  const nodeW = 100, nodeH = 54
  const svgW = 510, svgH = 220

  return (
    <div style={{ padding: 'var(--space-4)' }}>
      <svg viewBox={`0 0 ${svgW} ${svgH}`} width="100%" aria-hidden="true">

        {/* Arestas */}
        {EDGES.map((e, i) => {
          const from = NODES[e.from]
          const to = NODES[e.to]
          const x1 = from.x + nodeW / 2
          const y1 = from.y + nodeH / 2
          const x2 = to.x - nodeW / 2 + 6
          const y2 = to.y + nodeH / 2
          return (
            <g key={i}>
              <motion.line
                x1={x1} y1={y1} x2={x2} y2={y2}
                stroke="var(--border)"
                strokeWidth={2}
                initial={!shouldReduceMotion ? { pathLength: 0 } : undefined}
                animate={inView ? { pathLength: 1 } : undefined}
                transition={{ duration: 0.5, delay: i * 0.3, ease: [0.16, 1, 0.3, 1] }}
              />
              {/* Seta */}
              <polygon
                points={`${x2},${y2} ${x2 - 8},${y2 - 4} ${x2 - 8},${y2 + 4}`}
                fill="var(--muted-2)"
              />
              {/* Pacotes */}
              {inView && (
                <>
                  <Packet x1={x1} y1={y1} x2={x2} y2={y2} delay={0.8 + i * 0.4} shouldReduceMotion={shouldReduceMotion} />
                  <Packet x1={x1} y1={y1} x2={x2} y2={y2} delay={1.6 + i * 0.4} shouldReduceMotion={shouldReduceMotion} />
                </>
              )}
            </g>
          )
        })}

        {/* Nós */}
        {NODES.map((node, i) => (
          <motion.g
            key={node.id}
            initial={!shouldReduceMotion ? { opacity: 0, y: 12 } : undefined}
            animate={inView ? { opacity: 1, y: 0 } : undefined}
            transition={{ duration: 0.4, delay: i * 0.25, ease: [0.16, 1, 0.3, 1] }}
            whileHover={!shouldReduceMotion ? { scale: 1.04 } : undefined}
            style={{ transformOrigin: 'center', transformBox: 'fill-box' }}
          >
            {/* Card do nó */}
            <rect
              x={node.x - nodeW / 2}
              y={node.y}
              width={nodeW}
              height={nodeH}
              rx={8}
              fill="var(--surface)"
              stroke="var(--border)"
              strokeWidth={1}
            />
            {/* Indicador de cor na borda esquerda */}
            <rect
              x={node.x - nodeW / 2}
              y={node.y + 8}
              width={3}
              height={nodeH - 16}
              rx={2}
              fill="var(--signal)"
            />
            <text
              x={node.x - nodeW / 2 + 14}
              y={node.y + 22}
              fontFamily="var(--font-mono)"
              fontSize={11}
              fontWeight={600}
              fill="var(--ink)"
            >
              {node.label}
            </text>
            <text
              x={node.x - nodeW / 2 + 14}
              y={node.y + 37}
              fontFamily="var(--font-mono)"
              fontSize={8}
              fill="var(--muted)"
            >
              {node.sub}
            </text>
          </motion.g>
        ))}

        {/* Selo −15h/semana — pulsa uma única vez ao entrar em viewport (repeat: 1) */}
        <motion.g
          initial={!shouldReduceMotion ? { opacity: 0, scale: 0.8 } : undefined}
          animate={inView ? { opacity: 1, scale: [1, 1.04, 1] } : undefined}
          transition={{ duration: 0.5, delay: 1.2, ease: [0.34, 1.56, 0.64, 1], repeat: 1 }}
        >
          <rect x={190} y={170} width={130} height={36} rx={8} fill="var(--positive)" opacity={0.12} stroke="var(--positive)" strokeWidth={1} />
          <text
            x={255}
            y={185}
            textAnchor="middle"
            fontFamily="var(--font-mono)"
            fontSize={13}
            fontWeight={700}
            fill="var(--positive)"
          >
            −15h/semana
          </text>
          <text
            x={255}
            y={199}
            textAnchor="middle"
            fontFamily="var(--font-mono)"
            fontSize={8}
            fill="var(--positive)"
            opacity={0.8}
          >
            TRABALHO MANUAL ELIMINADO
          </text>
        </motion.g>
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
          Automação Pentaho PDI + SQL eliminou −15h/semana de trabalho manual.
        </p>
      )}
    </div>
  )
}
