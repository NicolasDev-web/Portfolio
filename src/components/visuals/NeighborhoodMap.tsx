import { useId } from 'react'
import type { CSSProperties } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { easings } from '@/lib/motion'
import { useContainerWidth } from '@/lib/responsive'
import { usePhase } from '@/lib/usePhase'
import type { ProjectVizProps } from '@/lib/usePhase'
import { BAIRROS, FORTALEZA_H as MH, FORTALEZA_W as MW } from './data/fortaleza'

/* Os 121 bairros de Fortaleza se encaixam como um quebra-cabeça, a cidade
   muda de tom a cada métrica e, no fim, responde ao "onde morar".

   0 solta (invisível) · 1 encaixe · 2 renda · 3 saneamento · 4 segurança
   5 onde morar · 6 apaga para recomeçar */
const PHASES = [120, 2500, 2300, 2300, 2300, 4000, 480] as const
const QUIZ = 5

/* Tempo que a frente da onda leva para cruzar a cidade (s). */
const SWEEP = 1.05

/* Tom ordinal, 0 → 4. O degrau 3 é uma mistura porque a rampa de tinta não
   tem um valor no meio do caminho entre ink-300 e ink-900. */
const TONES = [
  'var(--cream-400)',
  'var(--cream-500)',
  'var(--ink-300)',
  'color-mix(in oklab, var(--ink-400) 45%, var(--ink-600))',
  'var(--ink-900)',
] as const

/* Resultado REAL do questionário do projeto, não uma escolha ilustrativa:
   dashboard/morar.html#r=6000&e=30000&q=2&n=0020302&m=x
   (renda R$ 6 mil, entrada R$ 30 mil, 2 quartos — os valores iniciais da
   página; transporte essencial, lazer e comércio importam). A página lista
   10 bairros dentro do orçamento: aqui, os 3 primeiros e os 7 seguintes.
   Segurança ficou fora deste perfil de propósito. */
const TOP = [
  { id: 75, name: 'Conjunto Ceará II', wide: [-17, 13], compact: [-10, 16] },
  { id: 42, name: 'Conjunto Ceará I', wide: [2, -23], compact: [-2, -20] },
  { id: 94, name: 'Bela Vista', wide: [9, -22], compact: [9, -20] },
] as const
const NEXT = new Set([96, 74, 86, 97, 81, 76, 100])
const TOP_IDS = new Set<number>(TOP.map((t) => t.id))

/* Peças soltas: cada bairro parte afastado do centro, com um desvio e um giro
   próprios. Pseudoaleatório pelo id, para o render ser sempre igual. */
const noise = (n: number) => {
  const s = Math.sin(n * 127.1) * 43758.5453
  return s - Math.floor(s)
}
const PIECES = BAIRROS.map(([id, cx, cy, renda, saneamento, seguranca, d]) => {
  const dx = cx - MW / 2
  const dy = cy - MH / 2
  const far = Math.hypot(dx, dy) / Math.hypot(MW / 2, MH / 2)
  const tx = Math.round(dx * 0.42 + (noise(id) - 0.5) * 900)
  /* Nenhuma peça parte acima do mapa: no compacto é ali que está o título */
  const ty = Math.max(Math.round(dy * 0.34 + (noise(id + 200) - 0.5) * 900), 190 - cy)
  const rot = Math.round((noise(id + 400) - 0.5) * 150)
  return {
    id, d,
    levels: [renda, saneamento, seguranca] as const,
    scatter: `translate(${tx}px, ${ty}px) rotate(${rot}deg) scale(0.86)`,
    /* Encaixa do miolo para a borda */
    joinDelay: far * 1.05 + noise(id + 600) * 0.2,
    /* Quando a frente da onda chega: oeste→leste, leste→oeste, norte→sul */
    waveDelay: [cx / MW, 1 - cx / MW, cy / MH].map((v) => v * SWEEP),
  }
})

const COPY = {
  pt: {
    place: 'FORTALEZA, CE',
    join: { word: '121', sub: ['bairros comparados', 'num mapa só'] },
    metrics: [
      { word: 'Renda', sub: ['rendimento médio dos', 'responsáveis, Censo 2022'], lo: 'mais baixa', hi: 'mais alta' },
      { word: 'Saneamento', sub: ['domicílios com esgoto', 'em rede, Censo 2022'], lo: 'menos rede', hi: 'mais rede' },
      { word: 'Segurança', sub: ['taxa de mortes violentas por', 'área policial, SSPDS 2019–2025'], lo: 'taxa mais alta', hi: 'taxa mais baixa' },
    ],
    quiz: {
      word: 'Onde morar',
      sub: ['perfil de exemplo: renda R$ 6 mil,', '2 quartos, transporte essencial'],
      head: 'MAIS COMPATÍVEIS',
      next: 'os 7 seguintes da lista',
    },
    aria: 'Mapa dos 121 bairros de Fortaleza que se monta como um quebra-cabeça, muda de tom por renda, saneamento e segurança e termina destacando os bairros mais compatíveis com um perfil de exemplo do questionário Onde morar.',
  },
  en: {
    place: 'FORTALEZA, BRAZIL',
    join: { word: '121', sub: ['neighborhoods compared', 'on a single map'] },
    metrics: [
      { word: 'Income', sub: ['average income of heads of', 'household, 2022 Census'], lo: 'lower', hi: 'higher' },
      { word: 'Sanitation', sub: ['homes connected to the', 'sewer network, 2022 Census'], lo: 'less coverage', hi: 'more coverage' },
      { word: 'Safety', sub: ['violent death rate by police', 'area, SSPDS 2019–2025'], lo: 'higher rate', hi: 'lower rate' },
    ],
    quiz: {
      word: 'Where to live',
      sub: ['sample profile: R$ 6k income,', '2 bedrooms, transit essential'],
      head: 'BEST MATCHES',
      next: 'next 7 on the list',
    },
    aria: 'Map of the 121 neighborhoods of Fortaleza that assembles like a jigsaw puzzle, changes tone by income, sanitation and safety, and ends by highlighting the neighborhoods that best match a sample profile from the Where to live quiz.',
  },
} as const

/* WIDE    — texto à esquerda, mapa ocupando toda a altura à direita.
   COMPACT — título em cima, mapa na largura toda, legenda embaixo. */
const WIDE = {
  w: 600, h: 315,
  map: { x: 252, y: 16, k: 0.0967 },
  place: 36, word: 92, wordSize: 37, sub: 116, subSize: 13, lead: 17,
  x: 24, legend: 260, swatch: 41, list: 200,
  /* 12,4 em 600 = 9,7px reais no menor contêiner largo (470px) */
  small: 12.4, pin: 9.5,
}
const COMPACT = {
  w: 300, h: 424,
  map: { x: 14, y: 106, k: 0.08 },
  place: 24, word: 60, wordSize: 33, sub: 80, subSize: 11.5, lead: 14,
  x: 14, legend: 368, swatch: 54.4, list: 356,
  small: 10.5, pin: 8.5,
}

const cubic = (e: readonly number[]) => `cubic-bezier(${e.join(',')})`
const REVEAL = cubic(easings.reveal)
const WIPE = cubic(easings.wipe)
const MICRO = cubic(easings.micro)

/* Blocos de texto ficam montados e só trocam de opacidade: o que sai some
   rápido, o que entra espera, e os dois nunca se leem sobrepostos. */
const swap = (on: boolean, still: boolean): CSSProperties => ({
  opacity: on ? 1 : 0,
  transform: on ? 'none' : 'translateY(8px)',
  transition: still
    ? 'none'
    : on
      ? `opacity 420ms ${REVEAL} 240ms, transform 620ms ${REVEAL} 240ms`
      : `opacity 180ms ${MICRO}, transform 0ms linear 200ms`,
})

export function NeighborhoodMap({ inView, active, reducedMotion, lang }: ProjectVizProps) {
  const prefersReduced = useReducedMotion()
  const still = reducedMotion || !!prefersReduced
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '')
  const { ref, compact } = useContainerWidth<HTMLDivElement>(470)
  const phase = usePhase(PHASES, { running: inView && active, reduced: still, finalPhase: QUIZ })

  const G = compact ? COMPACT : WIDE
  const t = COPY[lang]
  const metric = phase >= 2 && phase <= 4 ? phase - 2 : -1
  const quiz = phase === QUIZ
  const wave = metric >= 0 && !still

  const text = (size: number, color = 'var(--text-secondary)'): CSSProperties => ({
    fontFamily: 'var(--font-ui)', fontSize: size, fill: color,
  })
  const mono: CSSProperties = {
    fontFamily: 'var(--font-mono)', fontSize: G.small, fill: 'var(--text-muted)', letterSpacing: '0.04em',
  }

  const pieceStyle = (p: (typeof PIECES)[number]): CSSProperties => {
    const base: CSSProperties = { transformBox: 'fill-box', transformOrigin: 'center' }
    if (phase === 0) {
      return { ...base, fill: TONES[1], opacity: 0, transform: p.scatter, transition: 'none' }
    }
    const lit = TOP_IDS.has(p.id)
    const fill =
      phase === 1 ? TONES[1]
        : metric >= 0 ? TONES[p.levels[metric]]
          : lit ? TONES[4] : NEXT.has(p.id) ? TONES[2] : 'var(--cream-300)'
    if (still) return { ...base, fill }
    if (phase === 1) {
      return {
        ...base, fill, opacity: 1, transform: 'none',
        transition: `transform 1000ms ${WIPE} ${p.joinDelay}s, opacity 360ms ${MICRO} ${p.joinDelay * 0.5}s`,
      }
    }
    if (metric >= 0) {
      const delay = p.waveDelay[metric]
      return {
        ...base, fill, opacity: 1,
        transition: `fill 420ms ${MICRO} ${delay}s`,
        /* Nome alternado por métrica: é o que faz o mesmo gesto recomeçar */
        animation: `${uid}hop${metric} 560ms ${MICRO} ${delay}s both`,
      }
    }
    return { ...base, fill, opacity: 1, transition: `fill 700ms ${MICRO} ${lit ? 350 : 0}ms` }
  }

  const caption = (key: string, on: boolean, word: string, sub: readonly string[]) => (
    <g key={key} style={swap(on, still)}>
      <text
        x={G.x - 1} y={G.word}
        style={{ fontFamily: 'var(--font-editorial)', fontSize: G.wordSize, fill: 'var(--text-primary)', letterSpacing: '-0.015em' }}
      >
        {word}
      </text>
      {sub.map((line, i) => (
        <text key={line} x={G.x} y={G.sub + i * G.lead} style={text(G.subSize)}>{line}</text>
      ))}
    </g>
  )

  return (
    <div ref={ref}>
      <svg
        viewBox={`0 0 ${G.w} ${G.h}`}
        width="100%"
        role="img"
        aria-label={t.aria}
        style={{ display: 'block', ...(compact ? { maxWidth: 420, marginInline: 'auto' } : null) }}
      >
        <defs>
          <style>
            {[0, 1, 2].map((i) =>
              `@keyframes ${uid}hop${i}{0%,100%{transform:scale(1)}40%{transform:scale(.8)}}`).join('')}
          </style>
        </defs>

        {/* ---------- mapa ---------- */}
        <g transform={`translate(${G.map.x} ${G.map.y}) scale(${G.map.k})`}>
          <g style={{ opacity: phase === 6 ? 0 : 1, transition: phase === 6 ? `opacity 420ms ${MICRO}` : 'none' }}>
            {/* Traço da cor do painel = divisa; sem ele, vizinhos do mesmo
                tom virariam uma mancha só. */}
            <g stroke="var(--bg-alt)" strokeWidth={0.8 / G.map.k} strokeLinejoin="round">
              {PIECES.map((p) => <path key={p.id} d={p.d} style={pieceStyle(p)} />)}
            </g>

            {/* Frente da onda: a linha anda no mesmo relógio dos atrasos acima */}
            {wave && (
              <motion.line
                key={phase}
                x1={metric === 2 ? -60 : 0} x2={metric === 2 ? MW + 60 : 0}
                y1={metric === 2 ? 0 : -60} y2={metric === 2 ? 0 : MH + 60}
                stroke="var(--ink-900)" strokeWidth={1.1 / G.map.k}
                initial={{ x: metric === 1 ? MW : 0, y: 0, opacity: 0 }}
                animate={{
                  x: metric === 0 ? MW : 0,
                  y: metric === 2 ? MH : 0,
                  opacity: [0, 1, 1, 0],
                }}
                transition={{ duration: SWEEP, ease: 'linear', opacity: { duration: SWEEP, times: [0, 0.08, 0.9, 1] } }}
              />
            )}
          </g>
        </g>

        {/* Marcadores do resultado */}
        {TOP.map((pin, i) => {
          const b = BAIRROS.find((x) => x[0] === pin.id)
          if (!b) return null
          const x = G.map.x + b[1] * G.map.k
          const y = G.map.y + b[2] * G.map.k
          const [ox, oy] = compact ? pin.compact : pin.wide
          const delay = 0.75 + i * 0.16
          return (
            <g
              key={pin.id}
              style={{
                opacity: quiz ? 1 : 0,
                transform: quiz ? 'none' : 'translateY(-14px)',
                transition: still ? 'none' : quiz
                  ? `opacity 260ms ${MICRO} ${delay}s, transform 620ms ${REVEAL} ${delay}s`
                  : `opacity 200ms ${MICRO}, transform 0ms linear 220ms`,
              }}
            >
              <line x1={x} y1={y} x2={x + ox} y2={y + oy} stroke="var(--ink-900)" strokeWidth={1.2} />
              <circle cx={x} cy={y} r={2.2} fill="var(--cream-0)" stroke="var(--ink-900)" strokeWidth={1} />
              <circle cx={x + ox} cy={y + oy} r={G.pin} fill="var(--cream-0)" stroke="var(--ink-900)" strokeWidth={1.2} />
              <text
                x={x + ox} y={y + oy + G.small * 0.36} textAnchor="middle"
                style={{ fontFamily: 'var(--font-mono)', fontSize: G.small, fontWeight: 600, fill: 'var(--ink-900)' }}
              >
                {i + 1}
              </text>
            </g>
          )
        })}

        {/* ---------- texto ---------- */}
        <text x={G.x} y={G.place} style={mono}>{t.place}</text>
        {caption('join', phase === 1, t.join.word, t.join.sub)}
        {t.metrics.map((m, i) => caption(m.word, metric === i, m.word, m.sub))}
        {caption('quiz', quiz, t.quiz.word, t.quiz.sub)}

        {/* Legenda ordinal: os degraus ficam, só as pontas trocam de nome */}
        <g style={swap(metric >= 0, still)}>
          {TONES.map((tone, i) => (
            <rect key={tone} x={G.x + i * G.swatch} y={G.legend} width={G.swatch - 2} height={11} fill={tone} />
          ))}
        </g>
        {t.metrics.map((m, i) => (
          <g key={m.word} style={swap(metric === i, still)}>
            <text x={G.x} y={G.legend + 26} style={text(G.small + 0.5)}>{m.lo}</text>
            <text x={G.x + 5 * G.swatch - 2} y={G.legend + 26} textAnchor="end" style={text(G.small + 0.5, 'var(--text-primary)')}>{m.hi}</text>
          </g>
        ))}

        {/* Resultado do questionário */}
        <g style={swap(quiz, still)}>
          <text x={G.x} y={G.list} style={{ ...mono, letterSpacing: 0 }}>{t.quiz.head}</text>
          {TOP.map((pin, i) => (
            <g key={pin.id}>
              <text x={G.x} y={G.list + 20 + i * 18} style={{ ...mono, fill: 'var(--text-primary)', fontWeight: 600 }}>{i + 1}</text>
              <text x={G.x + 16} y={G.list + 20 + i * 18} style={text(G.subSize + 0.5, 'var(--text-primary)')}>{pin.name}</text>
            </g>
          ))}
          <rect x={compact ? 160 : G.x} y={compact ? G.list + 47 : G.list + 78} width={10} height={10} fill={TONES[2]} />
          <text x={compact ? 175 : G.x + 16} y={compact ? G.list + 56 : G.list + 87} style={text(G.small + 0.5)}>{t.quiz.next}</text>
        </g>
      </svg>
    </div>
  )
}
