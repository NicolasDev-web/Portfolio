import { useId, type CSSProperties } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { easings } from '@/lib/motion'
import { useContainerWidth } from '@/lib/responsive'
import { usePhase, type ProjectVizProps } from '@/lib/usePhase'

/* AGILIZA AI — o agente propõe, uma pessoa decide.

   Fonte dos números (repo NicolasDev-web/Agiliza-AI, dados fictícios do desafio):
   - 79.841 eventos em 5 portais: data/processed/qualidade_dados.json
   - caso CEP 300, 5 → 7 dias, 76% → 93% no prazo: data/processed/propostas_prazo.csv
   - DAYS: entregas por dia útil desse CEP, recontadas de data/raw (portais × envios.csv)
   - "9 em cada 10": texto do próprio projeto; o corte no código é a meta de 92% */
const DAYS = [
  { day: 2, n: 1 }, { day: 3, n: 27 }, { day: 4, n: 88 }, { day: 5, n: 69 }, { day: 6, n: 32 },
  { day: 7, n: 9 }, { day: 8, n: 10 }, { day: 9, n: 0 }, { day: 10, n: 2 },
]
const MAX_N = 88
const TODAY = 5
const PROPOSED = 7

/* Fases: ler → medir → propor → ESPERAR → aprovar → publicar → pausa → reinício */
const PHASES = [2200, 2100, 1300, 3100, 700, 1300, 2500, 600] as const
const MEASURE = 1, PROPOSE = 2, WAIT = 3, APPROVE = 4, PUBLISH = 5, REST = 6, RESET = 7

/* Como cada portal escreve a data ou o status (cabeçalhos em data/raw/portal_*.csv) */
type Shape = 'circle' | 'square' | 'triangle' | 'diamond' | 'ring'
const PORTALS: { shape: Shape; wide: string; short: string }[] = [
  { shape: 'circle', wide: 'T01:21:07', short: 'T01:21' },
  { shape: 'square', wide: '01:31', short: '01:31' },
  { shape: 'triangle', wide: '03/09;', short: '03/09;' },
  { shape: 'diamond', wide: '#20', short: '#20' },
  { shape: 'ring', wide: '04:36Z', short: '04:36Z' },
]

const COPY = {
  pt: {
    aria: 'Agente de logística: eventos de 5 portais em 5 formatos são unificados, a distribuição de entregas indica 7 dias úteis, e a proposta de mudar o prazo de 5 para 7 dias para numa barreira até o gerente aprovar. Só então o site muda.',
    portals: '5 portais, 5 formatos', agent: 'agente', events: '~80 mil eventos',
    cut: '9 em cada 10 em até 7 dias', days: 'dias', proposal: 'proposta', unit: 'dias úteis',
    onTime: 'no prazo', waiting: 'aguardando gerente', approved: 'gerente aprovou', approve: 'Aprovar',
    site: 'site da loja', delivery: 'Entrega em', note: 'dados fictícios',
  },
  en: {
    aria: 'Logistics agent: events from 5 portals in 5 formats are unified, the delivery distribution points to 7 business days, and the proposal to change the promise from 5 to 7 days stops at a barrier until the manager approves it. Only then does the site change.',
    portals: '5 portals, 5 formats', agent: 'agent', events: '~80k events',
    cut: '9 in 10 within 7 days', days: 'days', proposal: 'proposal', unit: 'business days',
    onTime: 'on time', waiting: 'awaiting manager', approved: 'manager approved', approve: 'Approve',
    site: 'store website', delivery: 'Delivery in', note: 'fictional data',
  },
} as const

/* WIDE: a barreira é uma parede vertical entre o agente e o site.
   COMPACT: o fluxo desce e a barreira vira uma linha horizontal. */
const WIDE = {
  vertical: false, w: 600, h: 315,
  header: { x: 22, y: 30 },
  tile: { w: 84, h: 19 },
  tiles: [0, 1, 2, 3, 4].map((i) => ({ x: 22, y: 42 + i * 24 })),
  agent: { x: 152, y: 82, w: 72, h: 34 },
  events: { x: 242, y: 70, anchor: 'end' as const },
  hist: { x: 28, base: 266, col: 21, max: 58, label: 188 },
  drop: 170,
  card: { x: 268, y: 91, w: 124, h: 86, from: { x: -150, y: 90 } },
  link: 'M 153 200 H 330 V 181',
  wall: { x: 396, y: 20, w: 14, h: 275 }, gap: 26,
  pill: { x: 322, y: 206, w: 162, openDx: 0 },
  button: { x: 361, y: 240, w: 84 },
  site: { x: 440, y: 74, w: 142, h: 120 },
  siteLabel: { x: 440, y: 64 },
  pass: { x: 380, y: 134, dx: 60, dy: 0 },
  note: { x: 582, y: 293, anchor: 'end' as const },
}
const COMPACT = {
  vertical: true, w: 300, h: 470,
  header: { x: 10, y: 18 },
  tile: { w: 52, h: 36 },
  tiles: [0, 1, 2, 3, 4].map((i) => ({ x: 10 + i * 57, y: 28 })),
  agent: { x: 114, y: 96, w: 72, h: 28 },
  events: { x: 194, y: 114, anchor: 'start' as const },
  hist: { x: 34, base: 226, col: 23, max: 52, label: 160 },
  drop: 146,
  card: { x: 40, y: 256, w: 220, h: 58, from: { x: 0, y: -70 } },
  link: 'M 150 243 V 254',
  wall: { x: 10, y: 318, w: 280, h: 14 }, gap: 34,
  pill: { x: 16, y: 342, w: 162, openDx: 53 },
  button: { x: 186, y: 342, w: 98 },
  site: { x: 40, y: 378, w: 220, h: 66 },
  siteLabel: { x: 10, y: 460 },
  pass: { x: 150, y: 312, dx: 0, dy: 66 },
  note: { x: 290, y: 460, anchor: 'end' as const },
}

const MONO = 'var(--font-mono)'

function Mark({ shape, cx, cy, r = 4 }: { shape: Shape; cx: number; cy: number; r?: number }) {
  const ink = 'var(--ink)'
  switch (shape) {
    case 'circle': return <circle cx={cx} cy={cy} r={r} fill={ink} />
    case 'square': return <rect x={cx - r} y={cy - r} width={r * 2} height={r * 2} fill={ink} />
    case 'triangle': return <polygon points={`${cx},${cy - r * 1.2} ${cx + r * 1.15},${cy + r} ${cx - r * 1.15},${cy + r}`} fill={ink} />
    case 'diamond': return <polygon points={`${cx},${cy - r * 1.35} ${cx + r * 1.35},${cy} ${cx},${cy + r * 1.35} ${cx - r * 1.35},${cy}`} fill={ink} />
    case 'ring': return <circle cx={cx} cy={cy} r={r - 0.6} fill="var(--surface)" stroke={ink} strokeWidth={2} />
  }
}

/* CSS em vez de framer: animation-play-state congela o pacote no meio do
   caminho, que é o que a espera pelo gerente precisa mostrar. */
const FLOW_CSS = `
@keyframes delivery-agent-flow {
  0% { transform: translate(0, 0); opacity: 0 }
  15%, 85% { opacity: 1 }
  100% { transform: translate(var(--dx), var(--dy)); opacity: 0 }
}
@keyframes delivery-agent-blink { 0%, 55% { opacity: 1 } 56%, 100% { opacity: 0 } }
`

export function DeliveryAgent({ inView, active, reducedMotion, lang }: ProjectVizProps) {
  const systemReduced = useReducedMotion()
  const reduced = reducedMotion || !!systemReduced
  const { ref, compact } = useContainerWidth<HTMLDivElement>(470)
  const phase = usePhase(PHASES, { running: inView && active, reduced, finalPhase: REST })
  const uid = useId()
  const id = (name: string) => `${uid}-${name}`

  const G = compact ? COMPACT : WIDE
  const t = COPY[lang]
  const { agent, hist, card, wall, pill, button, site, pass } = G

  const waiting = phase === WAIT || phase === APPROVE
  const open = phase === PUBLISH || phase === REST
  const flowing = active && !waiting
  const agentC = { x: agent.x + agent.w / 2, y: agent.y + agent.h / 2 }

  /* Na fase 0 tudo volta ao início num corte, já invisível pelo fade do RESET */
  const move = (duration: number, delay = 0, ease = easings.reveal) =>
    reduced || phase === 0 ? { duration: 0 } : { duration, delay, ease }

  const flow = (dx: number, dy: number, delay: number, duration: number, rest: number): CSSProperties =>
    reduced
      ? { transform: `translate(${dx * rest}px, ${dy * rest}px)` }
      : {
          '--dx': `${dx}px`, '--dy': `${dy}px`, opacity: 0,
          animation: `delivery-agent-flow ${duration}s linear ${delay}s infinite`,
          animationPlayState: flowing ? 'running' : 'paused',
        } as CSSProperties

  const cutX = hist.x + (PROPOSED - 1) * hist.col - 1
  const wallMid = G.vertical ? wall.x + wall.w / 2 : card.y + card.h / 2
  const halves = G.vertical
    ? [{ x: wall.x, y: wall.y, w: wallMid - wall.x + 1, h: wall.h, dx: -G.gap, dy: 0 },
       { x: wallMid, y: wall.y, w: wall.x + wall.w - wallMid, h: wall.h, dx: G.gap, dy: 0 }]
    : [{ x: wall.x, y: wall.y, w: wall.w, h: wallMid - wall.y + 1, dx: 0, dy: -G.gap },
       { x: wall.x, y: wallMid, w: wall.w, h: wall.y + wall.h - wallMid, dx: 0, dy: G.gap }]

  const hit = !reduced && phase === PROPOSE
  const numX = compact ? site.x + 138 : site.x + 14
  const numY = compact ? site.y + 49 : site.y + 92
  const numSize = compact ? 44 : 52
  const pointer = { x: button.x + button.w * 0.7, y: button.y + 14 }

  return (
    <div ref={ref}>
      <svg
        viewBox={`0 0 ${G.w} ${G.h}`} width="100%" role="img" aria-label={t.aria}
        style={{ display: 'block', ...(compact ? { maxWidth: 380, marginInline: 'auto' } : {}) }}
      >
        <style>{FLOW_CSS}</style>
        <defs>
          <pattern id={id('hatch')} width={7} height={7} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <rect width={7} height={7} fill="var(--surface)" />
            <rect width={3} height={7} fill="var(--ink-300)" />
          </pattern>
          <pattern id={id('late')} width={4} height={4} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <rect width={1.4} height={4} fill="var(--ink-300)" />
          </pattern>
          <clipPath id={id('wall')}><rect x={wall.x} y={wall.y} width={wall.w} height={wall.h} /></clipPath>
          <clipPath id={id('num')}><rect x={numX - 4} y={numY - numSize * 0.8} width={46} height={numSize * 0.92} /></clipPath>
        </defs>

        {/* ── LADO DO AGENTE: recua enquanto o gerente não responde ── */}
        <motion.g initial={false} animate={{ opacity: waiting ? 0.3 : 1 }} transition={move(0.5)}>
          <text x={G.header.x} y={G.header.y} fontFamily={MONO} fontSize={11} fill="var(--muted)">{t.portals}</text>

          {PORTALS.map((p, i) => {
            const tile = G.tiles[i]
            const from = G.vertical
              ? { x: tile.x + G.tile.w / 2, y: tile.y + G.tile.h }
              : { x: tile.x + G.tile.w, y: tile.y + G.tile.h / 2 }
            const to = G.vertical
              ? { x: agentC.x + (i - 2) * 11, y: agent.y }
              : { x: agent.x, y: agentC.y + (i - 2) * 5 }
            const dx = to.x - from.x, dy = to.y - from.y
            return (
              <g key={p.shape}>
                <line x1={from.x} y1={from.y} x2={to.x} y2={to.y} stroke="var(--ink-200)" strokeWidth={1} />
                <rect x={tile.x} y={tile.y} width={G.tile.w} height={G.tile.h} rx={5} fill="var(--surface)" stroke="var(--border)" />
                <Mark shape={p.shape} cx={G.vertical ? from.x : tile.x + 11} cy={G.vertical ? tile.y + 11 : from.y} r={3.6} />
                <text
                  x={G.vertical ? from.x : tile.x + 21} y={G.vertical ? tile.y + 29 : from.y + 3.7}
                  textAnchor={G.vertical ? 'middle' : 'start'} fontFamily={MONO} fontSize={11} fill="var(--ink)"
                >
                  {G.vertical ? p.short : p.wide}
                </text>
                {[0, 1].map((k) => (
                  <g key={k} style={flow(dx, dy, -(i * 0.37 + k * 0.8), 1.6, k ? 0.72 : 0.3)}>
                    <Mark shape={p.shape} cx={from.x} cy={from.y} r={3.4} />
                  </g>
                ))}
              </g>
            )
          })}

          {/* Saída do agente: um formato só */}
          <line x1={agentC.x} y1={agent.y + agent.h} x2={agentC.x} y2={G.drop} stroke="var(--ink-200)" strokeWidth={1} />
          {[0, 1, 2].map((k) => (
            <g key={k} style={flow(0, G.drop - agent.y - agent.h, -k * 0.4, 1.2, 0.2 + k * 0.32)}>
              <Mark shape="square" cx={agentC.x} cy={agent.y + agent.h} r={2.8} />
            </g>
          ))}
          <rect x={agent.x} y={agent.y} width={agent.w} height={agent.h} rx={9} fill="var(--ink)" />
          <text x={agentC.x} y={agentC.y + 4} textAnchor="middle" fontFamily={MONO} fontSize={12} fontWeight={600} fill="var(--surface)">{t.agent}</text>
          <text x={G.events.x} y={G.events.y} textAnchor={G.events.anchor} fontFamily={MONO} fontSize={11} fill="var(--muted)">{t.events}</text>

          {/* Distribuição real das entregas */}
          <line x1={hist.x} y1={hist.base + 0.5} x2={hist.x + hist.col * 9} y2={hist.base + 0.5} stroke="var(--ink-300)" />
          {DAYS.map((d, i) => (
            <text
              key={d.day} x={hist.x + (i + 0.5) * hist.col - 1} y={hist.base + 14} textAnchor="middle"
              fontFamily={MONO} fontSize={11} fontWeight={d.day === PROPOSED ? 700 : 400}
              fill={d.day === PROPOSED ? 'var(--ink)' : 'var(--muted-2)'}
            >
              {d.day}
            </text>
          ))}
          <text x={hist.x + hist.col * 9 + 3} y={hist.base + 14} fontFamily={MONO} fontSize={11} fill="var(--muted-2)">{t.days}</text>

          <motion.g initial={false} animate={{ opacity: phase === RESET ? 0 : 1 }} transition={move(0.45)}>
            {DAYS.map((d, i) => {
              const h = (d.n / MAX_N) * hist.max
              const late = d.day > PROPOSED
              return (
                <motion.rect
                  key={d.day} x={hist.x + i * hist.col + 1} y={hist.base - h} width={hist.col - 4} height={h}
                  fill={late ? `url(#${id('late')})` : 'var(--ink)'} stroke={late ? 'var(--ink-300)' : 'none'}
                  style={{ originY: 1 }}
                  initial={false} animate={{ scaleY: phase >= MEASURE ? 1 : 0 }} transition={move(0.7, i * 0.07)}
                />
              )
            })}
            <motion.line
              x1={cutX} x2={cutX} y1={hist.label + 7} y2={hist.base} stroke="var(--accent)" strokeWidth={2} strokeDasharray="3 2.5"
              initial={false} animate={{ opacity: phase >= MEASURE ? 1 : 0 }} transition={move(0.4, 0.95)}
            />
            <motion.text
              x={hist.x} y={hist.label} fontFamily={MONO} fontSize={11} fontWeight={600} fill="var(--ink)"
              initial={false} animate={{ opacity: phase >= MEASURE ? 1 : 0 }} transition={move(0.4, 1.05)}
            >
              {t.cut}
            </motion.text>
          </motion.g>
        </motion.g>

        {/* ── SITE: mostra 5 dias até alguém aprovar ── */}
        <text x={G.siteLabel.x} y={G.siteLabel.y} fontFamily={MONO} fontSize={11} fill="var(--muted)">{t.site}</text>
        <rect x={site.x} y={site.y} width={site.w} height={site.h} rx={9} fill="var(--surface)" stroke="var(--border)" />
        <motion.rect
          x={site.x} y={site.y} width={site.w} height={site.h} rx={9} fill="none" stroke="var(--ink)" strokeWidth={1.5}
          initial={false} animate={{ opacity: open ? 1 : 0 }} transition={move(0.4, open ? 0.7 : 0)}
        />
        {!compact && (
          <>
            <line x1={site.x} x2={site.x + site.w} y1={site.y + 18} y2={site.y + 18} stroke="var(--border)" />
            {[0, 1, 2].map((k) => <circle key={k} cx={site.x + 12 + k * 8} cy={site.y + 9} r={2} fill="var(--ink-200)" />)}
          </>
        )}
        <text x={site.x + 14} y={compact ? site.y + 30 : site.y + 38} fontFamily="var(--font-ui)" fontSize={compact ? 13 : 12} fill="var(--ink)">{t.delivery}</text>
        <g clipPath={`url(#${id('num')})`}>
          {[TODAY, PROPOSED].map((n, i) => (
            <motion.text
              key={n} x={numX} y={numY} fontFamily="var(--font-editorial)" fontSize={numSize} fill="var(--ink)"
              initial={false} animate={{ y: open ? (i - 1) * numSize : i * numSize }}
              transition={move(0.7, open ? 0.65 : 0, easings.wipe)}
            >
              {n}
            </motion.text>
          ))}
        </g>
        <text x={compact ? site.x + 14 : site.x + 48} y={compact ? site.y + 47 : numY - 2} fontFamily="var(--font-ui)" fontSize={12} fill="var(--muted)">{t.unit}</text>
        <text x={G.note.x} y={G.note.y} textAnchor={G.note.anchor} fontFamily={MONO} fontSize={11} fill="var(--muted-2)">{t.note}</text>

        {/* Caminho até o site: só existe com a barreira aberta */}
        <motion.line
          x1={pass.x} y1={pass.y} x2={pass.x + pass.dx} y2={pass.y + pass.dy} stroke="var(--ink)" strokeWidth={2}
          initial={false} animate={{ pathLength: open ? 1 : 0, opacity: open ? 1 : 0 }} transition={move(0.45, open ? 0.3 : 0)}
        />

        {/* ── BARREIRA ── */}
        <g clipPath={`url(#${id('wall')})`}>
          {halves.map((h, i) => (
            <motion.g
              key={i} initial={false} animate={{ x: open ? h.dx : 0, y: open ? h.dy : 0 }}
              transition={move(0.55, 0, easings.wipe)}
            >
              <rect x={h.x} y={h.y} width={h.w} height={h.h} fill={`url(#${id('hatch')})`} />
              <motion.rect
                x={h.x} y={h.y} width={h.w} height={h.h} fill="var(--ink)"
                initial={false} animate={{ opacity: waiting ? 1 : 0 }} transition={move(0.18)}
              />
            </motion.g>
          ))}
        </g>

        {/* ── PROPOSTA: anda, bate na barreira e para ── */}
        <motion.g initial={false} animate={{ opacity: phase >= PROPOSE && phase !== RESET ? 1 : 0 }} transition={move(0.35)}>
          <path d={G.link} fill="none" stroke="var(--ink-300)" strokeDasharray="2 3" />
          <motion.g
            initial={false}
            animate={
              hit
                ? { x: [card.from.x, 0, G.vertical ? 0 : -6, 0], y: [card.from.y, 0, G.vertical ? -5 : 0, 0], scale: [0.55, 1, 1, 1] }
                : { x: 0, y: 0, scale: 1 }
            }
            transition={hit ? { duration: 1.1, times: [0, 0.66, 0.8, 1], ease: [easings.wipe, easings.micro, easings.micro] } : { duration: 0 }}
          >
            <rect x={card.x} y={card.y} width={card.w} height={card.h} rx={9} fill="var(--surface)" stroke="var(--ink)" strokeWidth={1.5} />
            <text x={card.x + 12} y={card.y + (compact ? 24 : 20)} fontFamily={MONO} fontSize={11} fill="var(--muted)">{t.proposal}</text>
            <text x={compact ? card.x + 138 : card.x + 12} y={card.y + (compact ? 27 : 49)} fontFamily="var(--font-ui)" fontSize={compact ? 22 : 25} fontWeight={600} fill="var(--ink)">
              {TODAY} → {PROPOSED}
            </text>
            {compact && <text x={card.x + 138} y={card.y + 44} fontFamily="var(--font-ui)" fontSize={11} fill="var(--muted)">{t.unit}</text>}
            <text x={card.x + 12} y={card.y + (compact ? 44 : 71)} fontFamily={MONO} fontSize={11} fill="var(--ink)">
              {t.onTime} 76→93%
            </text>
          </motion.g>
        </motion.g>

        {/* ── TRAVA HUMANA: a única coisa viva durante a espera ── */}
        <motion.g
          initial={false} animate={{ opacity: phase >= WAIT && phase !== RESET ? 1 : 0, y: phase >= WAIT ? 0 : 6, x: open || phase === RESET ? pill.openDx : 0 }}
          transition={move(open ? 0.5 : 0.3)}
        >
          <rect x={pill.x} y={pill.y} width={pill.w} height={26} rx={13} fill="var(--surface)" stroke="var(--ink)" strokeWidth={1.5} />
          <motion.g initial={false} animate={{ opacity: open || phase === RESET ? 0 : 1 }} transition={move(0.15)}>
            <text x={pill.x + 14} y={pill.y + 17} fontFamily={MONO} fontSize={11.5} fontWeight={600} fill="var(--ink)">
              {t.waiting}
              <tspan style={{ animation: 'delivery-agent-blink 0.9s linear infinite', animationPlayState: active ? 'running' : 'paused' }}>▍</tspan>
            </text>
          </motion.g>
          <motion.g initial={false} animate={{ opacity: open || phase === RESET ? 1 : 0 }} transition={move(0.2)}>
            <rect x={pill.x} y={pill.y} width={pill.w} height={26} rx={13} fill="var(--ink)" />
            <path d={`M ${pill.x + 14} ${pill.y + 13} l 4 4 l 7 -8`} fill="none" stroke="var(--surface)" strokeWidth={2} />
            <text x={pill.x + 32} y={pill.y + 17} fontFamily={MONO} fontSize={11.5} fontWeight={600} fill="var(--surface)">{t.approved}</text>
          </motion.g>
        </motion.g>

        <motion.g
          initial={false}
          animate={{ opacity: waiting ? 1 : 0, scale: !reduced && phase === APPROVE ? [1, 0.92, 1] : 1 }}
          transition={phase === APPROVE ? { duration: 0.35, ease: easings.micro } : move(0.25, phase === WAIT ? 0.35 : 0)}
        >
          <motion.rect
            x={button.x - 4} y={button.y - 4} width={button.w + 8} height={34} rx={17} fill="none" stroke="var(--accent)" strokeWidth={2}
            initial={false} animate={{ opacity: phase === WAIT && !reduced ? [0, 0.7, 0] : 0 }}
            transition={phase === WAIT ? { duration: 1.2, delay: 0.5, repeat: active ? 1 : 0, ease: easings.inOut } : { duration: 0 }}
          />
          <rect x={button.x} y={button.y} width={button.w} height={26} rx={13} fill="var(--accent-fill)" />
          <text x={button.x + button.w / 2} y={button.y + 17.5} textAnchor="middle" fontFamily="var(--font-ui)" fontSize={13} fontWeight={600} fill="var(--ink-900)">{t.approve}</text>
        </motion.g>

        {/* Cursor do gerente: chega depois de um instante de silêncio */}
        <motion.g
          initial={false}
          animate={{ opacity: waiting ? 1 : 0, x: waiting ? 0 : 60, y: waiting ? 0 : 26 }}
          transition={waiting ? move(0.9, phase === WAIT ? 1.9 : 0) : { duration: 0.3, ease: easings.micro }}
        >
          <path
            d={`M ${pointer.x} ${pointer.y} l 0 17 l 4.2 -3.8 l 2.9 6.4 l 3 -1.4 l -2.8 -6.2 l 5.7 -0.4 z`}
            fill="var(--ink)" stroke="var(--surface)" strokeWidth={1.5} strokeLinejoin="round"
          />
        </motion.g>
      </svg>
    </div>
  )
}
