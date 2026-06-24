import { useEffect, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'

interface LakehouseProps {
  reducedMotion?: boolean
  inView?: boolean
}

const NODES = [
  { id: 'delta', label: 'Delta Lake', x: 0.5, y: 0.18 },
  { id: 'spark', label: 'Apache Spark', x: 0.2, y: 0.42 },
  { id: 'ml', label: 'MLflow', x: 0.8, y: 0.42 },
  { id: 'unity', label: 'Unity Catalog', x: 0.35, y: 0.7 },
  { id: 'automl', label: 'AutoML', x: 0.65, y: 0.7 },
]

const EDGES = [[0, 1], [0, 2], [1, 3], [2, 4], [1, 2], [3, 4]]

export function Lakehouse({ reducedMotion = false, inView = false }: LakehouseProps) {
  const shouldReduceMotion = useReducedMotion() || reducedMotion
  const [phase, setPhase] = useState(0)
  const svgW = 460, svgH = 260

  useEffect(() => {
    if (!inView || shouldReduceMotion) return
    const t1 = setTimeout(() => setPhase(1), 300)
    const t2 = setTimeout(() => setPhase(2), 1100)
    const t3 = setTimeout(() => setPhase(3), 2000)
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3) }
  }, [inView, shouldReduceMotion])

  const cx = (n: typeof NODES[0]) => n.x * svgW
  const cy = (n: typeof NODES[0]) => n.y * svgH

  return (
    <div style={{ padding: 'var(--space-4)' }}>
      <svg viewBox={`0 0 ${svgW} ${svgH}`} width="100%" aria-label="Grafo Databricks Lakehouse">
        {/* Arestas */}
        {EDGES.map(([a, b], i) => (
          <motion.line
            key={i}
            x1={cx(NODES[a])} y1={cy(NODES[a])}
            x2={cx(NODES[b])} y2={cy(NODES[b])}
            stroke="var(--border)"
            strokeWidth={1.5}
            initial={!shouldReduceMotion ? { pathLength: 0, opacity: 0 } : undefined}
            animate={phase >= 1 ? { pathLength: 1, opacity: 1 } : undefined}
            transition={{ duration: 0.5, delay: shouldReduceMotion ? 0 : i * 0.1 }}
          />
        ))}

        {/* Partículas convergindo ao centro */}
        {phase >= 2 && !shouldReduceMotion && NODES.slice(1).map((node, i) => (
          <motion.circle
            key={`p-${i}`}
            r={3}
            fill="var(--signal)"
            opacity={0.7}
            animate={{
              cx: [cx(node), cx(NODES[0])],
              cy: [cy(node), cy(NODES[0])],
              opacity: [0.7, 0],
            }}
            transition={{
              duration: 1.0,
              delay: i * 0.2,
              repeat: 2,
              repeatDelay: 1.5,
            }}
          />
        ))}

        {/* Nós */}
        {NODES.map((node, i) => (
          <motion.g
            key={node.id}
            initial={!shouldReduceMotion ? { opacity: 0, scale: 0 } : undefined}
            animate={phase >= 1 ? { opacity: 1, scale: 1 } : undefined}
            transition={{
              duration: 0.4,
              delay: shouldReduceMotion ? 0 : i * 0.14,
              ease: [0.34, 1.56, 0.64, 1],
            }}
            style={{ originX: `${cx(node)}px`, originY: `${cy(node)}px` }}
          >
            <circle cx={cx(node)} cy={cy(node)} r={28} fill="var(--surface)" stroke="var(--border)" strokeWidth={1} />
            <circle
              cx={cx(node)} cy={cy(node)} r={28}
              fill="transparent"
              stroke={i === 0 ? 'var(--signal)' : 'var(--border)'}
              strokeWidth={i === 0 ? 2 : 1}
            />
            <text
              x={cx(node)}
              y={cy(node) - 3}
              textAnchor="middle"
              fontFamily="var(--font-mono)"
              fontSize={9}
              fontWeight={600}
              fill={i === 0 ? 'var(--signal)' : 'var(--ink)'}
            >
              {node.label.split(' ')[0]}
            </text>
            {node.label.includes(' ') && (
              <text
                x={cx(node)}
                y={cy(node) + 10}
                textAnchor="middle"
                fontFamily="var(--font-mono)"
                fontSize={8}
                fill="var(--muted)"
              >
                {node.label.split(' ').slice(1).join(' ')}
              </text>
            )}
          </motion.g>
        ))}

        {/* Badge Databricks Fellow */}
        {phase >= 3 && (
          <motion.g
            initial={{ opacity: 0, y: 12, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.5, ease: [0.34, 1.56, 0.64, 1] }}
          >
            <rect x={svgW / 2 - 70} y={svgH - 48} width={140} height={38} rx={8}
              fill="var(--signal)" opacity={0.1} stroke="var(--signal)" strokeWidth={1.5} />
            <text
              x={svgW / 2} y={svgH - 28}
              textAnchor="middle"
              fontFamily="var(--font-mono)"
              fontSize={11}
              fontWeight={700}
              fill="var(--signal)"
            >
              Databricks Student Fellow
            </text>
            <text
              x={svgW / 2} y={svgH - 14}
              textAnchor="middle"
              fontFamily="var(--font-mono)"
              fontSize={8}
              fill="var(--signal)"
              opacity={0.75}
            >
              Programa Global • Mai/2026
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
          Databricks Student Fellow — Delta Lake, Spark, MLflow e Unity Catalog.
        </p>
      )}
    </div>
  )
}
