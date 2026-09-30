import { motion, useReducedMotion } from 'framer-motion'
import { useContainerWidth } from '@/lib/responsive'

interface EtlPipelineProps {
  reducedMotion?: boolean
  inView?: boolean
  lang?: 'pt' | 'en'
}

/* `mark` — forma do estágio. Sem matiz, a forma é o canal categórico
   mais forte disponível: círculo → quadrado → triângulo. */
type Mark = 'circle' | 'square' | 'triangle'

const NODES: { id: string; label: string; sub: string; mark: Mark }[] = [
  { id: 'extract', label: 'Extract', sub: 'Salesforce · SQL Server', mark: 'circle' },
  { id: 'transform', label: 'Transform', sub: 'Pentaho PDI · Python', mark: 'square' },
  { id: 'load', label: 'Load', sub: 'Power BI · Data Lake', mark: 'triangle' },
]

/* Duas geometrias para o mesmo pipeline.

   WIDE    — três estágios em linha, o dado corre da esquerda à direita.
   COMPACT — os mesmos estágios empilhados, o dado desce.

   Não é o diagrama largo encolhido: num contêiner de ~300px o viewBox
   de 670 renderizava o texto a ~2px. Em pé, o viewBox tem a largura do
   próprio contêiner e a tipografia sai em tamanho real. */
const WIDE = {
  vertical: false,
  svgW: 670, svgH: 220,
  nodeW: 150, nodeH: 54,
  pos: [{ x: 85, y: 100 }, { x: 335, y: 100 }, { x: 585, y: 100 }],
  badge: { x: 270, y: 170, w: 130, h: 36 },
  fs: { label: 11, sub: 8, badge: 13, badgeSub: 8 },
}

const COMPACT = {
  vertical: true,
  svgW: 300, svgH: 306,
  nodeW: 240, nodeH: 56,
  pos: [{ x: 150, y: 6 }, { x: 150, y: 94 }, { x: 150, y: 182 }],
  badge: { x: 65, y: 258, w: 170, h: 42 },
  fs: { label: 13, sub: 10, badge: 15, badgeSub: 9 },
}

const EDGES = [
  { from: 0, to: 1 },
  { from: 1, to: 2 },
]

/* Marcador de estágio — desenhado como path para caber num único elemento */
function StageMark({ type, cx, cy, r = 4.5 }: { type: Mark; cx: number; cy: number; r?: number }) {
  if (type === 'circle') {
    return <circle cx={cx} cy={cy} r={r} fill="var(--signal)" />
  }
  if (type === 'square') {
    return <rect x={cx - r} y={cy - r} width={r * 2} height={r * 2} fill="var(--signal)" />
  }
  return (
    <polygon
      points={`${cx},${cy - r * 1.15} ${cx + r * 1.1},${cy + r * 0.85} ${cx - r * 1.1},${cy + r * 0.85}`}
      fill="var(--signal)"
    />
  )
}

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
      /* cx/cy precisam de valor inicial: sem ele o framer escreve
         cx="undefined" no primeiro frame (erro de atributo SVG). */
      initial={{ cx: x1, cy: y1, opacity: 0 }}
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

export function EtlPipeline({ reducedMotion = false, inView = false, lang = 'pt' }: EtlPipelineProps) {
  const shouldReduceMotion = useReducedMotion() || reducedMotion
  const { ref, compact } = useContainerWidth<HTMLDivElement>(440)

  const G = compact ? COMPACT : WIDE
  const { svgW, svgH, nodeW, nodeH, fs, badge } = G
  const nodes = NODES.map((n, i) => ({ ...n, ...G.pos[i] }))

  return (
    <div ref={ref} style={{ padding: 'var(--viz-pad)' }}>
      {/* Em pé o diagrama tem teto de largura: num contêiner de 500px
          ele não deve crescer até virar pôster. */}
      <svg
        viewBox={`0 0 ${svgW} ${svgH}`}
        width="100%"
        aria-hidden="true"
        style={compact ? { maxWidth: 360, marginInline: 'auto' } : undefined}
      >

        {/* Arestas */}
        {EDGES.map((e, i) => {
          const from = nodes[e.from]
          const to = nodes[e.to]
          /* Em linha: sai da borda direita, entra pela esquerda.
             Em pé:    sai pela base, entra pelo topo. */
          const x1 = G.vertical ? from.x : from.x + nodeW / 2
          const y1 = G.vertical ? from.y + nodeH : from.y + nodeH / 2
          const x2 = G.vertical ? to.x : to.x - nodeW / 2 + 6
          const y2 = G.vertical ? to.y - 2 : to.y + nodeH / 2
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
                points={G.vertical
                  ? `${x2},${y2} ${x2 - 4},${y2 - 8} ${x2 + 4},${y2 - 8}`
                  : `${x2},${y2} ${x2 - 8},${y2 - 4} ${x2 - 8},${y2 + 4}`}
                fill="var(--muted)"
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
        {nodes.map((node, i) => (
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
            {/* Régua de tinta na borda esquerda */}
            <rect
              x={node.x - nodeW / 2}
              y={node.y + 8}
              width={3}
              height={nodeH - 16}
              rx={2}
              fill="var(--signal)"
            />
            {/* Marcador de forma — identifica o estágio sem recorrer a matiz */}
            <StageMark type={node.mark} cx={node.x + nodeW / 2 - 13} cy={node.y + 15} />
            <text
              x={node.x - nodeW / 2 + 14}
              y={node.y + (compact ? 24 : 22)}
              fontFamily="var(--font-mono)"
              fontSize={fs.label}
              fontWeight={600}
              fill="var(--ink)"
            >
              {node.label}
            </text>
            <text
              x={node.x - nodeW / 2 + 14}
              y={node.y + (compact ? 41 : 37)}
              fontFamily="var(--font-mono)"
              fontSize={fs.sub}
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
          <rect
            x={badge.x} y={badge.y} width={badge.w} height={badge.h} rx={8}
            fill="var(--signal)" fillOpacity={0.08}
            stroke="var(--signal)" strokeWidth={1}
          />
          <text
            x={badge.x + badge.w / 2}
            y={badge.y + (compact ? 18 : 15)}
            textAnchor="middle"
            fontFamily="var(--font-mono)"
            fontSize={fs.badge}
            fontWeight={700}
            fill="var(--signal)"
          >
            −15h/semana
          </text>
          <text
            x={badge.x + badge.w / 2}
            y={badge.y + (compact ? 33 : 29)}
            textAnchor="middle"
            fontFamily="var(--font-mono)"
            fontSize={fs.badgeSub}
            fill="var(--muted)"
          >
            {lang === 'en' ? 'MANUAL WORK ELIMINATED' : 'TRABALHO MANUAL ELIMINADO'}
          </text>
        </motion.g>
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
          {lang === 'en'
            ? 'Pentaho PDI + SQL automation eliminated −15h/week of manual work.'
            : 'Automação Pentaho PDI + SQL eliminou −15h/semana de trabalho manual.'}
        </p>
      )}
    </div>
  )
}
