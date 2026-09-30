import { useEffect, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { useContainerWidth } from '@/lib/responsive'

interface VectorSpaceProps {
  reducedMotion?: boolean
  inView?: boolean
  lang?: 'pt' | 'en'
}

/* ------------------------------------------------------------------
   Codificação acromática dos 4 clusters.
   Sem matiz, a FORMA do marcador é o canal categórico mais forte;
   a hachura da região repete o mesmo agrupamento num segundo canal
   (ângulo), de modo que nem forma nem textura precisem ser lidas
   isoladamente. Nenhum dos dois depende de cor.
   ------------------------------------------------------------------ */
type Shape = 'circle' | 'square' | 'triangle' | 'diamond'

const CLUSTERS: { shape: Shape; hatch: number; cx: number; cy: number; label: string }[] = [
  { shape: 'circle',   hatch: 0,   cx: 0.22, cy: 0.38, label: 'Python docs' },
  { shape: 'square',   hatch: 45,  cx: 0.55, cy: 0.25, label: 'RAG patterns' },
  { shape: 'triangle', hatch: 90,  cx: 0.75, cy: 0.62, label: 'LangChain' },
  { shape: 'diamond',  hatch: 135, cx: 0.38, cy: 0.72, label: 'ChromaDB' },
]

/* Posição do rótulo/legenda de cada cluster, na borda (não sobrepõe pontos) */
const CLUSTER_LABEL_POS = [
  { x: 0.22, y: 0.04 },
  { x: 0.58, y: 0.02 },
  { x: 0.96, y: 0.62 },
  { x: 0.32, y: 0.96 },
]

/* No viewBox estreito o corpo é maior, então os rótulos recuam das
   bordas para não serem cortados. */
const CLUSTER_LABEL_POS_COMPACT = [
  { x: 0.22, y: 0.05 },
  { x: 0.62, y: 0.05 },
  { x: 0.86, y: 0.93 },
  { x: 0.30, y: 0.97 },
]

/* Marcador desenhado como path — um único tipo de elemento para as 4 formas,
   o que mantém a animação de entrada idêntica entre clusters. */
function markerPath(shape: Shape, cx: number, cy: number, r: number): string {
  switch (shape) {
    case 'square':
      return `M ${cx - r} ${cy - r} H ${cx + r} V ${cy + r} H ${cx - r} Z`
    case 'triangle':
      return `M ${cx} ${cy - r * 1.2} L ${cx + r * 1.12} ${cy + r * 0.82} L ${cx - r * 1.12} ${cy + r * 0.82} Z`
    case 'diamond':
      return `M ${cx} ${cy - r * 1.25} L ${cx + r * 1.25} ${cy} L ${cx} ${cy + r * 1.25} L ${cx - r * 1.25} ${cy} Z`
    default: {
      const k = r * 0.5523
      return `M ${cx} ${cy - r} C ${cx + k} ${cy - r} ${cx + r} ${cy - k} ${cx + r} ${cy}` +
             ` C ${cx + r} ${cy + k} ${cx + k} ${cy + r} ${cx} ${cy + r}` +
             ` C ${cx - k} ${cy + r} ${cx - r} ${cy + k} ${cx - r} ${cy}` +
             ` C ${cx - r} ${cy - k} ${cx - k} ${cy - r} ${cx} ${cy - r} Z`
    }
  }
}

/* Espalhamento do cluster em unidades normalizadas (usado na nuvem e no casco) */
const SPREAD_X = 0.28
const SPREAD_Y = 0.26

/* Gera nuvem de embeddings determinística */
function generateEmbeddings(n: number) {
  return Array.from({ length: n }, (_, i) => {
    const seed = (i * 7919 + 1231) % 9973
    const cluster = i % 4
    const c = CLUSTERS[cluster]
    return {
      x: c.cx + ((seed % 200) / 200 - 0.5) * SPREAD_X,
      y: c.cy + ((seed % 180) / 180 - 0.5) * SPREAD_Y,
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
  /* viewBox acompanha o contêiner — ver ChurnCurve. */
  const { ref, compact } = useContainerWidth<HTMLDivElement>(460)
  const svgW = compact ? 340 : 480
  const svgH = 260
  const fsLabel = compact ? 10 : 8
  const fsNote = compact ? 10 : 9
  const labelPos = compact ? CLUSTER_LABEL_POS_COMPACT : CLUSTER_LABEL_POS

  useEffect(() => {
    if (!inView || shouldReduceMotion) return
    const t1 = setTimeout(() => setPhase(1), 400)
    const t2 = setTimeout(() => setPhase(2), 1200)
    const t3 = setTimeout(() => setPhase(3), 2000)
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3) }
  }, [inView, shouldReduceMotion])

  return (
    <div ref={ref} style={{ padding: 'var(--space-2)', position: 'relative' }}>
      <svg viewBox={`0 0 ${svgW} ${svgH}`} width="100%" aria-label="Espaço vetorial RAG">
        <defs>
          {/* Uma hachura por cluster, em ângulos 0° / 45° / 90° / 135°.
              Decorativa por definição (--grid): o dado real está na forma
              do marcador, então a textura nunca é o único portador. */}
          {CLUSTERS.map((c, i) => (
            <pattern
              key={`hatch-${i}`}
              id={`vs-hatch-${i}`}
              width="7"
              height="7"
              patternUnits="userSpaceOnUse"
              patternTransform={`rotate(${c.hatch})`}
            >
              <line x1="0" y1="0" x2="0" y2="7" stroke="var(--grid)" strokeWidth="1.2" />
            </pattern>
          ))}
        </defs>

        {/* Regiões dos clusters — hachura + contorno tracejado */}
        {CLUSTERS.map((c, i) => (
          <motion.ellipse
            key={`hull-${i}`}
            cx={c.cx * svgW}
            cy={c.cy * svgH}
            rx={(SPREAD_X / 2) * svgW + 10}
            ry={(SPREAD_Y / 2) * svgH + 10}
            fill={`url(#vs-hatch-${i})`}
            stroke="var(--grid)"
            strokeWidth={1}
            strokeDasharray="3 4"
            initial={{ opacity: 0 }}
            animate={{ opacity: phase >= 1 ? 0.7 : 0 }}
            transition={{ duration: 0.6, delay: shouldReduceMotion ? 0 : 0.1 + i * 0.08 }}
          />
        ))}

        {/* Embeddings — a FORMA identifica o cluster; cheio vs. vazado
            identifica os k recuperados. */}
        {EMBEDDINGS.map((emb, i) => {
          const cx = emb.x * svgW
          const cy = emb.y * svgH
          const isNearest = K_NEAREST.includes(i)
          const lit = isNearest && phase >= 3
          const shape = CLUSTERS[emb.cluster].shape

          return (
            <motion.path
              key={i}
              d={markerPath(shape, cx, cy, lit ? 5 : 3.2)}
              fill={lit ? 'var(--signal)' : 'none'}
              stroke={lit ? 'var(--signal)' : 'var(--muted-2)'}
              strokeWidth={lit ? 1 : 1.2}
              strokeLinejoin="round"
              initial={{ opacity: 0, scale: 0 }}
              animate={{
                opacity: phase >= 1 ? (lit ? 1 : 0.6) : 0,
                scale: phase >= 1 ? 1 : 0,
              }}
              transition={{
                duration: 0.3,
                delay: shouldReduceMotion ? 0 : 0.015 * i,
              }}
              style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
            />
          )
        })}

        {/* Anel de recuperação sobre cada k-vizinho — reforça "retrieved"
            por forma, não por cor */}
        {phase >= 3 && K_NEAREST.map((idx, i) => (
          <motion.circle
            key={`ring-${idx}`}
            cx={EMBEDDINGS[idx].x * svgW}
            cy={EMBEDDINGS[idx].y * svgH}
            r={10}
            fill="none"
            stroke="var(--signal)"
            strokeWidth={1}
            initial={{ opacity: 0, scale: 0.4 }}
            animate={{ opacity: 0.55, scale: 1 }}
            transition={{ duration: 0.4, delay: shouldReduceMotion ? 0 : i * 0.06, ease: [0.16, 1, 0.3, 1] }}
            style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
          />
        ))}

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
            {/* Halo + retículo: nenhum cluster usa cruz, então a query
                não pode ser confundida com um marcador de cluster. */}
            <circle
              cx={QUERY.x * svgW}
              cy={QUERY.y * svgH}
              r={14}
              fill="var(--signal)"
              opacity={0.10}
            />
            <line
              x1={QUERY.x * svgW - 15} y1={QUERY.y * svgH}
              x2={QUERY.x * svgW + 15} y2={QUERY.y * svgH}
              stroke="var(--signal)" strokeWidth={1}
            />
            <line
              x1={QUERY.x * svgW} y1={QUERY.y * svgH - 15}
              x2={QUERY.x * svgW} y2={QUERY.y * svgH + 15}
              stroke="var(--signal)" strokeWidth={1}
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
              fontSize={fsNote}
              fill="var(--signal)"
              fontWeight={600}
            >
              query
            </text>
          </motion.g>
        )}

        {/* Labels cluster — na borda (sem sobrepor pontos). Cada rótulo
            carrega o marcador do seu cluster: é a legenda que antes era
            implícita na cor. */}
        {phase >= 1 && CLUSTERS.map((c, i) => {
          const lb = labelPos[i]
          const tx = lb.x * svgW
          const ty = lb.y * svgH
          return (
            <motion.g
              key={i}
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.85 }}
              transition={{ delay: shouldReduceMotion ? 0 : 0.6 + i * 0.1 }}
            >
              <path
                d={markerPath(c.shape, tx - c.label.length * fsLabel * 0.325 - 7, ty - 3, 3.2)}
                fill="none"
                stroke="var(--muted)"
                strokeWidth={1.2}
                strokeLinejoin="round"
              />
              <text
                x={tx}
                y={ty}
                textAnchor="middle"
                fontFamily="var(--font-mono)"
                fontSize={fsLabel}
                fill="var(--muted)"
              >
                {c.label}
              </text>
            </motion.g>
          )
        })}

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
              fontSize={fsNote}
              fill="var(--signal)"
              fontWeight={600}
            >
              k=5 retrieved ✓
            </text>
          </motion.g>
        )}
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
        flexWrap: 'wrap',
        marginTop: 'var(--space-2)',
        paddingBottom: 'var(--space-2)',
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
