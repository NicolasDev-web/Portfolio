import { useEffect, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'

interface VectorSpaceProps {
  reducedMotion?: boolean
  inView?: boolean
}

/* Gera nuvem de embeddings determinística */
function generateEmbeddings(n: number) {
  return Array.from({ length: n }, (_, i) => {
    const seed = (i * 7919 + 1231) % 9973
    const cluster = i % 4
    const cx = [0.22, 0.55, 0.75, 0.38][cluster]
    const cy = [0.38, 0.25, 0.62, 0.72][cluster]
    return {
      x: cx + ((seed % 200) / 200 - 0.5) * 0.28,
      y: cy + ((seed % 180) / 180 - 0.5) * 0.26,
      cluster,
    }
  })
}

const EMBEDDINGS = generateEmbeddings(36)
const QUERY = { x: 0.5, y: 0.48 }
const K_NEAREST = [3, 7, 12, 19, 24]  /* índices dos k-vizinhos */

export function VectorSpace({ reducedMotion = false, inView = false }: VectorSpaceProps) {
  const shouldReduceMotion = useReducedMotion() || reducedMotion
  const [phase, setPhase] = useState(0)
  const svgW = 480, svgH = 260

  useEffect(() => {
    if (!inView || shouldReduceMotion) return
    const t1 = setTimeout(() => setPhase(1), 400)
    const t2 = setTimeout(() => setPhase(2), 1200)
    const t3 = setTimeout(() => setPhase(3), 2000)
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3) }
  }, [inView, shouldReduceMotion])

  const clusterColors = [
    'var(--signal)',
    'var(--positive)',
    'var(--value)',
    'var(--muted)',
  ]

  return (
    <div style={{ padding: 'var(--space-2)', position: 'relative' }}>
      <svg viewBox={`0 0 ${svgW} ${svgH}`} width="100%" aria-label="Espaço vetorial RAG">
        {/* Embeddings */}
        {EMBEDDINGS.map((emb, i) => {
          const cx = emb.x * svgW
          const cy = emb.y * svgH
          const isNearest = K_NEAREST.includes(i)
          const lit = isNearest && phase >= 3

          return (
            <motion.circle
              key={i}
              cx={cx}
              cy={cy}
              r={lit ? 5 : 3}
              fill={lit ? clusterColors[emb.cluster] : 'var(--muted-2)'}
              opacity={lit ? 0.9 : 0.35}
              initial={{ opacity: 0, r: 0 }}
              animate={{
                opacity: phase >= 1 ? (lit ? 0.9 : 0.35) : 0,
                r: phase >= 1 ? (lit ? 5 : 3) : 0,
              }}
              transition={{
                duration: 0.3,
                delay: shouldReduceMotion ? 0 : 0.015 * i,
              }}
            />
          )
        })}

        {/* Feixes para k-vizinhos */}
        {phase >= 2 && K_NEAREST.map((idx, i) => {
          const emb = EMBEDDINGS[idx]
          return (
            <motion.line
              key={idx}
              x1={QUERY.x * svgW}
              y1={QUERY.y * svgH}
              x2={emb.x * svgW}
              y2={emb.y * svgH}
              stroke="var(--signal)"
              strokeWidth={1.5}
              strokeDasharray="4 3"
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: 0.5 }}
              transition={{ duration: 0.5, delay: shouldReduceMotion ? 0 : i * 0.08 }}
            />
          )
        })}

        {/* Query point */}
        {phase >= 1 && (
          <motion.g
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4, ease: [0.34, 1.56, 0.64, 1] }}
          >
            <circle
              cx={QUERY.x * svgW}
              cy={QUERY.y * svgH}
              r={14}
              fill="var(--signal)"
              opacity={0.12}
            />
            <circle
              cx={QUERY.x * svgW}
              cy={QUERY.y * svgH}
              r={6}
              fill="var(--signal)"
            />
            <text
              x={QUERY.x * svgW + 14}
              y={QUERY.y * svgH - 10}
              fontFamily="var(--font-mono)"
              fontSize={9}
              fill="var(--signal)"
              fontWeight={600}
            >
              query
            </text>
          </motion.g>
        )}

        {/* Labels cluster — um por cluster, posicionado na borda (sem sobrepor pontos) */}
        {phase >= 1 && [
          { x: 0.22, y: 0.04, text: 'Python docs' },
          { x: 0.58, y: 0.02, text: 'RAG patterns' },
          { x: 0.96, y: 0.62, text: 'LangChain' },
          { x: 0.32, y: 0.96, text: 'ChromaDB' },
        ].map((lb, i) => (
          <motion.text
            key={i}
            x={lb.x * svgW}
            y={lb.y * svgH}
            textAnchor="middle"
            fontFamily="var(--font-mono)"
            fontSize={8}
            fill="var(--muted-2)"
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.7 }}
            transition={{ delay: shouldReduceMotion ? 0 : 0.6 + i * 0.1 }}
          >
            {lb.text}
          </motion.text>
        ))}

        {/* Badge retrieve */}
        {phase >= 3 && (
          <motion.g
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            <rect x={svgW - 130} y={svgH - 40} width={120} height={28} rx={6} fill="var(--surface)" stroke="var(--signal)" strokeWidth={1} />
            <text
              x={svgW - 70}
              y={svgH - 22}
              textAnchor="middle"
              fontFamily="var(--font-mono)"
              fontSize={9}
              fill="var(--signal)"
              fontWeight={600}
            >
              k=5 retrieved ✓
            </text>
          </motion.g>
        )}
      </svg>

      {/* State-line Tufte */}
      {inView && (
        <p style={{
          fontFamily: 'var(--font-mono)',
          fontSize: 'var(--text-xs)',
          color: 'var(--muted)',
          fontStyle: 'italic',
          margin: '0 0 var(--space-2)',
          textAlign: 'center',
        }}>
          Pipeline RAG local: k=5 chunks mais próximos recuperados via ChromaDB.
        </p>
      )}

      {/* Pipeline label */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: 'var(--space-2)',
        justifyContent: 'center',
        marginTop: 'var(--space-2)',
      }}>
        {['ingest', 'chunk', 'embed', 'retrieve'].map((step, i) => (
          <div key={step} style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
            <motion.span
              initial={{ opacity: 0.2 }}
              animate={{ opacity: phase > i ? 1 : 0.3 }}
              transition={{ duration: 0.3 }}
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: 'var(--text-xs)',
                color: phase > i ? 'var(--signal)' : 'var(--muted-2)',
                fontWeight: phase > i ? 600 : 400,
              }}
            >
              {step}
            </motion.span>
            {i < 3 && <span style={{ color: 'var(--border)', fontSize: 10 }}>→</span>}
          </div>
        ))}
      </div>
    </div>
  )
}
