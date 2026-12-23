import { useId } from 'react'
import { motion, useReducedMotion, type Transition } from 'framer-motion'
import { easings } from '@/lib/motion'
import { useContainerWidth } from '@/lib/responsive'
import { usePhase, type ProjectVizProps } from '@/lib/usePhase'

/* Pergunte à Reforma: pergunta → IA lê → motor oficial calcula → cupom → carimbo da lei.

   De onde sai cada dado (repo pergunte-a-reforma):
   - pergunta e NCMs de arroz e cerveja: README.md
   - arroz 0%: packages/core/test/fixtures/carrinho-2026.json (pRedAliq 100, Art. 125);
     sem Seletivo: packages/core/test/seletivo.test.ts
   - cerveja, simulação 2027: CBS 10,4% e IBS 0,05% + 0,05% em core/src/cenarios.ts
     (cbs-2027-senado); IS 4,2% em core/src/seletivo.ts (MP 1.399/2026)
   - Art. 412: data/classificacoes.json (Imposto Seletivo, cClassTrib 000001)
   Não há valor em reais da cerveja gravado do motor, então o cupom mostra só alíquotas. */
const BEER_RATES = { cbs: 10.4, ibs: 0.1, is: 4.2 }

const COPY = {
  pt: {
    aria: 'Uma pessoa pergunta quanto de imposto há no arroz e na cerveja. A IA só lê a pergunta; o motor oficial da Receita Federal calcula e imprime um cupom. Arroz: CBS e IBS 0%, sem Imposto Seletivo, artigo 125 da LC 214/2025. Cerveja, em simulação de 2027: CBS 10,4%, IBS 0,1% e Imposto Seletivo 4,2%, artigo 412.',
    ask: 'você pergunta',
    lines: ['Quanto de imposto tem', 'no arroz e na cerveja?'],
    rice: 'arroz', beer: 'cerveja',
    ai: 'a IA só lê, não calcula',
    engine: 'MOTOR OFICIAL', engineSub: 'Receita Federal · calcula',
    receipt: 'CUPOM', year: 'simulação 2027',
    riceSub: 'cesta básica', beerSub: 'com seletivo',
    none: 'não paga', art: 'ART.',
  },
  en: {
    aria: 'Someone asks how much tax there is on rice and beer. The AI only reads the question; the official engine of the Brazilian tax authority calculates and prints a receipt. Rice: CBS and IBS 0%, no Selective Tax, article 125 of LC 214/2025. Beer, in a 2027 simulation: CBS 10.4%, IBS 0.1% and Selective Tax 4.2%, article 412.',
    ask: 'you ask',
    lines: ['How much tax is there', 'on rice and on beer?'],
    rice: 'rice', beer: 'beer',
    ai: 'AI reads, never calculates',
    engine: 'OFFICIAL ENGINE', engineSub: 'Receita Federal · calculates',
    receipt: 'RECEIPT', year: '2027 simulation',
    riceSub: 'basic basket', beerSub: '+ selective tax',
    none: 'not due', art: 'ART.',
  },
} as const

/* Fases: digita · IA lê · envia · calcula · imprime · carimba · pausa · some */
const PHASES = [1700, 1250, 1150, 450, 2950, 1500, 3400, 450] as const
const READ = 1, SEND = 2, COMPUTE = 3, PRINT = 4, STAMP = 5, REST = 6, OUT = 7

/* A impressora fica EMBAIXO nos dois layouts: o papel sobe e o cabeçalho sai
   primeiro, como num cupom de verdade. */
const WIDE = {
  w: 600, h: 315,
  ask: { x: 16, y: 16, w: 240, h: 78 },
  ai: { x: 16, y: 110, w: 240, h: 126 },
  chips: [{ x: 10, y: 32 }, { x: 10, y: 78 }], chipW: 220, stacked: false,
  engine: { x: 281, y: 249, w: 305 },
  paper: { x: 296, y: 12 },
  route: [[136, 236], [136, 276], [281, 276]],
}
const COMPACT = {
  w: 320, h: 484,
  ask: { x: 8, y: 8, w: 304, h: 76 },
  ai: { x: 8, y: 98, w: 304, h: 80 },
  chips: [{ x: 8, y: 30 }, { x: 156, y: 30 }], chipW: 140, stacked: true,
  engine: { x: 8, y: 425, w: 304 },
  paper: { x: 30, y: 188 },
  route: [[19, 178], [19, 300], [19, 425]],
}

const PAPER_W = 276
const PAPER_H = 237
/* Quanto do papel já saiu ao fim de cada puxada: cabeçalho, itens, CBS, IBS, IS, rodapé */
const PULLS = [44, 109, 132, 154, 180, PAPER_H]
const STUB = 9
const PRINT_S = 2.8
const pullStart = (i: number) => (i / PULLS.length) * PRINT_S
const PRINT_Y = [PAPER_H - STUB, ...PULLS.flatMap((p) => [PAPER_H - p, PAPER_H - p])]
const PRINT_T = [0, ...PULLS.flatMap((_, i) => [(i + 0.6) / PULLS.length, (i + 1) / PULLS.length])]

const RICE_X = 92
const BEER_X = 158
const BAR_MAX = 50
const STAMPS = [
  { art: '125', x: 82, y: 209, rot: -4, at: 0.05 },
  { art: '412', x: 206, y: 209, rot: 3, at: 0.6 },
]

const Q_FS = 15
const CHAR = Q_FS * 0.6 // Geist Mono é monoespaçada: 0,6em por letra
const mono = { fontFamily: 'var(--font-receipt)' } as const
const INSTANT: Transition = { duration: 0 }

/* Papel com o topo serrilhado */
const PAPER_PATH = (() => {
  const teeth = 23
  const step = PAPER_W / teeth
  let d = `M0 ${PAPER_H + 6}V5`
  for (let i = 0; i < teeth; i++) d += `l${step / 2} -5l${step / 2} 5`
  return `${d}V${PAPER_H + 6}Z`
})()

function gearPath(r: number, teeth: number) {
  const pts: string[] = []
  for (let i = 0; i < teeth * 4; i++) {
    const a = ((i - 0.5) / (teeth * 4)) * Math.PI * 2
    const rr = i % 4 < 2 ? r : r * 0.76
    pts.push(`${(Math.cos(a) * rr).toFixed(2)} ${(Math.sin(a) * rr).toFixed(2)}`)
  }
  return `M${pts.join('L')}Z`
}
const GEAR_A = gearPath(15, 10)
const GEAR_B = gearPath(10.5, 7)

/* Ícones em caixa 28×28 centrada na origem */
function RiceIcon({ bg, ink }: { bg: string; ink: string }) {
  return (
    <g stroke={ink} strokeWidth={1.5} strokeLinejoin="round" strokeLinecap="round">
      <path d="M-5 -7C-13 -1 -12 12 -8 13H8C12 12 13 -1 5 -7Z" fill={bg} />
      <path d="M-5 -7L-7 -13L-2.5 -11.5L0 -13.5L2.5 -11.5L7 -13L5 -7Z" fill={bg} />
      <path d="M-5 -7H5" />
      <g fill={ink} stroke="none">
        <ellipse cx={-3.8} cy={2} rx={1.3} ry={2.9} transform="rotate(38 -3.8 2)" />
        <ellipse cx={3.4} cy={1} rx={1.3} ry={2.9} transform="rotate(-20 3.4 1)" />
        <ellipse cx={-2.2} cy={8.4} rx={1.3} ry={2.9} transform="rotate(-58 -2.2 8.4)" />
        <ellipse cx={5} cy={7.6} rx={1.3} ry={2.9} transform="rotate(30 5 7.6)" />
      </g>
    </g>
  )
}

function BeerIcon({ bg, ink }: { bg: string; ink: string }) {
  return (
    <g stroke={ink} strokeWidth={1.5} strokeLinejoin="round" strokeLinecap="round">
      <path d="M6 -3H10.5Q12.5 -3 12.5 -1V6Q12.5 8 10.5 8H6" fill="none" />
      <path d="M-9 -6H6V13H-9Z" fill={ink} />
      <path d="M-5 0V9M-1.5 0V9M2 0V9" stroke={bg} />
      <path d="M-10 -4.5A3.6 3.6 0 0 1 -8 -10.5A4.6 4.6 0 0 1 0 -12A4.2 4.2 0 0 1 6.6 -9.5A3 3 0 0 1 6.5 -4.5Z" fill={bg} />
    </g>
  )
}

const ICONS = [RiceIcon, BeerIcon]

export function TaxReceipt({ inView, active, reducedMotion, lang }: ProjectVizProps) {
  const prefersReduced = useReducedMotion()
  const reduced = Boolean(prefersReduced) || reducedMotion
  const { ref, compact } = useContainerWidth<HTMLDivElement>(470)
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '')
  const phase = usePhase(PHASES, { running: inView && active, reduced, finalPhase: REST })

  const G = compact ? COMPACT : WIDE
  const c = COPY[lang]
  const pct = (n: number) => `${n.toFixed(1).replace('.', lang === 'pt' ? ',' : '.')}%`

  /* A fase 0 rebobina tudo sem transição: a cena está apagada nesse instante. */
  const tr = (duration: number, delay = 0, ease: Transition['ease'] = easings.reveal): Transition =>
    reduced || phase === 0 ? INSTANT : { duration, delay, ease }
  const shown = phase === OUT ? 0 : 1
  const fade = { animate: { opacity: shown }, transition: tr(0.4, 0, easings.micro), initial: false as const }

  const started = inView || reduced
  const typing = phase === 0 && !reduced
  const working = phase >= COMPUTE && phase <= PRINT && !reduced
  const printed = phase >= PRINT
  const stamped = phase >= STAMP

  const words = [c.rice, c.beer]
  const ncm = ['1006.30.21', '2203.00.00']
  const names = [c.rice.toUpperCase(), c.beer.toUpperCase()]
  const slotY = G.engine.y
  const longest = c.lines[0].length + c.lines[1].length
  const TYPE_S = 1.35

  const rows = [
    { tax: 'CBS', y: 127, value: BEER_RATES.cbs, pull: 2, fill: 'var(--ink)' },
    { tax: 'IBS', y: 149, value: BEER_RATES.ibs, pull: 3, fill: 'var(--ink)' },
    { tax: 'IS', y: 172, value: BEER_RATES.is, pull: 4, fill: `url(#${uid}-hatch)` },
  ]

  return (
    <div ref={ref}>
      <svg
        key={compact ? 'compact' : 'wide'}
        viewBox={`0 0 ${G.w} ${G.h}`}
        width="100%"
        role="img"
        aria-label={c.aria}
        style={{ display: 'block', maxWidth: compact ? 380 : undefined, marginInline: 'auto', opacity: started ? 1 : 0, transition: 'opacity var(--dur-ui) var(--ease-micro)' }}
      >
        <defs>
          <pattern id={`${uid}-hatch`} width={4} height={4} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <rect width={4} height={4} fill="var(--surface)" />
            <rect width={2} height={4} fill="var(--ink)" />
          </pattern>
          <clipPath id={`${uid}-slot`}>
            <rect x={0} y={0} width={G.w} height={slotY + 1} />
          </clipPath>
          {c.lines.map((line, i) => (
            <clipPath key={i} id={`${uid}-type${i}`}>
              <TypeRect chars={line.length} order={i} total={longest} first={c.lines[0].length}
                typing={typing && started} reduced={reduced} seconds={TYPE_S} />
            </clipPath>
          ))}
        </defs>

        {/* ---- Pergunta ---- */}
        <g transform={`translate(${G.ask.x} ${G.ask.y})`}>
          <path
            d={`M10 0H${G.ask.w - 10}Q${G.ask.w} 0 ${G.ask.w} 10V${G.ask.h - 10}Q${G.ask.w} ${G.ask.h} ${G.ask.w - 10} ${G.ask.h}H40L28 ${G.ask.h + 11}V${G.ask.h}H10Q0 ${G.ask.h} 0 ${G.ask.h - 10}V10Q0 0 10 0Z`}
            fill="var(--surface)" stroke="var(--ink)" strokeWidth={1.25}
          />
          <text x={16} y={20} {...mono} fontSize={12} fill="var(--muted-2)">{c.ask}</text>
          <motion.g {...fade}>
            {/* Marca-texto: o que a IA pesca da frase */}
            {words.map((w, i) => (
              <motion.rect
                key={w}
                x={16 + c.lines[1].indexOf(w) * CHAR - 2} y={51}
                width={w.length * CHAR + 4} height={18} rx={3}
                fill="var(--cream-400)"
                style={{ originX: 0 }}
                initial={false}
                animate={{ scaleX: phase >= READ ? 1 : 0 }}
                transition={tr(0.45, 0.1 + i * 0.25)}
              />
            ))}
            {c.lines.map((line, i) => (
              <g key={i} transform={`translate(16 ${44 + i * 21})`}>
                <text clipPath={`url(#${uid}-type${i})`} {...mono} fontSize={Q_FS} fontWeight={500}
                  textLength={line.length * CHAR} fill="var(--ink)">{line}</text>
                {typing && started && <Caret {...typeTiming(line.length, i, longest, c.lines[0].length, TYPE_S)} />}
              </g>
            ))}
          </motion.g>
        </g>

        {/* ---- IA: contorno leve e tracejado, porque ela não decide número ---- */}
        <g transform={`translate(${G.ai.x} ${G.ai.y})`}>
          <rect width={G.ai.w} height={G.ai.h} rx={10} fill="none"
            stroke="var(--ink-300)" strokeWidth={1.25} strokeDasharray="4 4" />
          <text x={16} y={20} {...mono} fontSize={12} fill="var(--muted)">{c.ai}</text>
          <motion.g {...fade}>
            {words.map((w, i) => {
              const Icon = ICONS[i]
              const pos = G.chips[i]
              return (
                <g key={w} transform={`translate(${pos.x} ${pos.y})`}>
                  <motion.g
                    initial={false}
                    animate={{ opacity: phase >= READ ? 1 : 0, y: phase >= READ ? 0 : -14 }}
                    transition={tr(0.55, 0.35 + i * 0.25)}
                  >
                    <rect width={G.chipW} height={40} rx={7} fill="var(--surface)" stroke="var(--border)" />
                    <g transform="translate(21 20) scale(0.95)"><Icon bg="var(--surface)" ink="var(--ink)" /></g>
                    <text x={42} y={G.stacked ? 17 : 24.5} {...mono} fontSize={13} fontWeight={600} fill="var(--ink)">{w}</text>
                    <text x={G.stacked ? 42 : G.chipW - 10} y={G.stacked ? 32 : 24.5} {...mono}
                      textAnchor={G.stacked ? 'start' : 'end'} fontSize={G.stacked ? 11 : 12} fill="var(--muted)">
                      {G.stacked ? ncm[i] : `NCM ${ncm[i]}`}
                    </text>
                  </motion.g>
                </g>
              )
            })}
          </motion.g>
        </g>

        {/* ---- Caminho até o motor ---- */}
        <path d={`M${G.route.map((p) => p.join(' ')).join('L')}`} fill="none" stroke="var(--ink-300)" strokeWidth={1.5} />
        {compact
          ? <path d={`M14 ${slotY - 9}L19 ${slotY - 1}L24 ${slotY - 9}`} fill="none" stroke="var(--ink)" strokeWidth={1.5} />
          : <path d={`M${G.engine.x - 9} 271L${G.engine.x - 1} 276L${G.engine.x - 9} 281`} fill="none" stroke="var(--ink)" strokeWidth={1.5} />}

        {/* ---- Cupom: sobe pela fenda, uma linha por puxada ---- */}
        <g clipPath={`url(#${uid}-slot)`}>
          <g transform={`translate(${G.paper.x} ${G.paper.y})`}>
            <rect x={0.5} y={6} width={PAPER_W - 1} height={PAPER_H} fill="none"
              stroke="var(--ink-200)" strokeWidth={1} strokeDasharray="2 5" />
            {/* A incógnita que o papel vem cobrir: sem ela, metade da cena fica vazia na espera */}
            <motion.g
              initial={false}
              animate={{ opacity: stamped ? 0 : 1 }}
              transition={reduced || stamped ? INSTANT : { duration: 0.5, ease: easings.micro }}
            >
              {['CBS', 'IBS', 'IS'].map((tax, i) => (
                <g key={tax} transform={`translate(0 ${88 + i * 36})`} {...mono} fontSize={14} fill="var(--muted-2)">
                  <text x={74}>{tax}</text>
                  <path d="M114 -4H180" stroke="var(--ink-300)" strokeWidth={1} strokeDasharray="1 5" strokeLinecap="round" />
                  <text x={202} textAnchor="end">?</text>
                </g>
              ))}
            </motion.g>
            <motion.g
              initial={false}
              animate={{
                opacity: shown,
                y: phase === PRINT && !reduced ? PRINT_Y : phase === STAMP ? [0, 0, 3, 0, 0, 3, 0] : printed ? 0 : PAPER_H - STUB,
              }}
              transition={{
                opacity: tr(0.4, 0, easings.micro),
                y: phase === PRINT && !reduced
                  ? { duration: PRINT_S, times: PRINT_T, ease: easings.micro }
                  /* O papel afunda na batida de cada carimbo */
                  : phase === STAMP
                    ? { duration: 1, times: [0, 0.3, 0.34, 0.46, 0.85, 0.89, 1], ease: easings.micro }
                    : tr(0.3),
              }}
            >
              <path d={PAPER_PATH} fill="var(--surface)" stroke="var(--ink-300)" strokeWidth={1} />

              <text x={16} y={30} {...mono} fontSize={13} fontWeight={700} letterSpacing="0.08em" fill="var(--ink)">{c.receipt}</text>
              <text x={PAPER_W - 16} y={30} textAnchor="end" {...mono} fontSize={12} fill="var(--muted)">{c.year}</text>
              <Dash y={40} />

              {[RICE_X, 206].map((x, i) => {
                const Icon = ICONS[i]
                return (
                  <g key={x}>
                    <g transform={`translate(${x} 60)`}><Icon bg="var(--surface)" ink="var(--ink)" /></g>
                    <text x={x} y={88} textAnchor="middle" {...mono} fontSize={13} fontWeight={700} fill="var(--ink)">{names[i]}</text>
                    <text x={x} y={101} textAnchor="middle" {...mono} fontSize={12} fill="var(--muted)">{i ? c.beerSub : c.riceSub}</text>
                  </g>
                )
              })}
              <Dash y={108} />

              {/* Arroz: um zero só vale por CBS e IBS */}
              <text x={RICE_X} y={151} textAnchor="middle" fontFamily="var(--font-editorial)" fontSize={42} fill="var(--ink)">0%</text>
              <text x={RICE_X} y={172} textAnchor="middle" {...mono} fontSize={12} fill="var(--muted)">{c.none}</text>

              {rows.map((r) => (
                <g key={r.tax}>
                  <text x={16} y={r.y} {...mono} fontSize={12.5} fontWeight={600} fill="var(--ink)">{r.tax}</text>
                  <motion.rect
                    x={BEER_X} y={r.y - 11} height={13}
                    width={Math.max(1.5, (r.value / BEER_RATES.cbs) * BAR_MAX)}
                    fill={r.fill} stroke="var(--ink)" strokeWidth={r.tax === 'IS' ? 1 : 0}
                    style={{ originX: 0 }}
                    initial={false}
                    animate={{ scaleX: printed ? 1 : 0 }}
                    transition={tr(0.6, pullStart(r.pull) + 0.2)}
                  />
                  <text x={PAPER_W - 16} y={r.y} textAnchor="end" {...mono} fontSize={13} fontWeight={600} fill="var(--ink)">{pct(r.value)}</text>
                </g>
              ))}
              <Dash y={181} />

              {STAMPS.map((s) => (
                <g key={s.art} transform={`translate(${s.x} ${s.y}) rotate(${s.rot})`}>
                  <motion.g
                    initial={false}
                    animate={{ opacity: stamped ? 1 : 0 }}
                    transition={tr(0.05, s.at + 0.28)}
                  >
                    <rect x={-52} y={-22} width={104} height={44} rx={5} fill="none" stroke="var(--accent)" strokeWidth={2.25} />
                    <rect x={-48} y={-18} width={96} height={36} rx={3} fill="none" stroke="var(--accent)" strokeWidth={0.75} />
                    <text y={-1} textAnchor="middle" {...mono} fontSize={15} fontWeight={700} fill="var(--accent-deep)">{c.art} {s.art}</text>
                    <text y={13} textAnchor="middle" {...mono} fontSize={12} fill="var(--accent-deep)">LC 214/2025</text>
                  </motion.g>
                </g>
              ))}
            </motion.g>
          </g>
        </g>

        {/* ---- Motor: bloco maciço, o peso visual da cena ---- */}
        <g transform={`translate(${G.engine.x} ${G.engine.y})`}>
          <rect width={G.engine.w} height={52} rx={8} fill="var(--ink)" />
          <rect x={G.paper.x - G.engine.x - 5} y={0} width={PAPER_W + 10} height={4} rx={2} fill="var(--ink-400)" />
          <text x={18} y={25} {...mono} fontSize={14} fontWeight={700} letterSpacing="0.06em" fill="var(--surface)">{c.engine}</text>
          <text x={18} y={41} {...mono} fontSize={12} fill="var(--cream-400)">{c.engineSub}</text>
          {[{ d: GEAR_A, x: 256, y: 29, dir: 1, r: 5 }, { d: GEAR_B, x: 280, y: 24, dir: -10 / 7, r: 3.5 }].map((g) => (
            <g key={g.x} transform={`translate(${g.x} ${g.y})`}>
              <motion.g
                initial={false}
                animate={{ rotate: working ? [0, 360 * g.dir] : 0 }}
                transition={working ? { duration: 3.3, ease: 'linear' } : INSTANT}
              >
                <path d={g.d} fill="none" stroke="var(--cream-200)" strokeWidth={1.4} strokeLinejoin="round" />
                <circle r={g.r} fill="none" stroke="var(--cream-200)" strokeWidth={1.4} />
              </motion.g>
            </g>
          ))}
        </g>

        {/* Os dois itens viajam até o motor */}
        {!reduced && ICONS.map((Icon, i) => (
          <motion.g
            key={i}
            initial={{ x: G.route[0][0], y: G.route[0][1], opacity: 0 }}
            animate={phase === SEND
              ? { x: G.route.map((p) => p[0]), y: G.route.map((p) => p[1]), opacity: [0, 1, 1, 0] }
              : { x: G.route[0][0], y: G.route[0][1], opacity: 0 }}
            transition={phase === SEND
              ? {
                  duration: 0.85, delay: i * 0.3, ease: easings.inOut,
                  times: compact ? [0, 0.5, 1] : [0, 0.25, 1],
                  opacity: { duration: 0.85, delay: i * 0.3, times: [0, 0.12, 0.88, 1], ease: easings.micro },
                }
              : INSTANT}
          >
            <circle r={13} fill="var(--surface)" stroke="var(--ink)" strokeWidth={1.25} />
            <g transform="scale(0.6)"><Icon bg="var(--surface)" ink="var(--ink)" /></g>
          </motion.g>
        ))}

        {/* Carimbos de borracha: descem, batem, sobem */}
        {!reduced && STAMPS.map((s) => (
          <g key={s.art} transform={`translate(${G.paper.x + s.x} ${G.paper.y + s.y}) rotate(${s.rot})`}>
            <motion.g
              initial={{ y: -70, opacity: 0 }}
              animate={phase === STAMP ? { y: [-70, 20, 20, -60], opacity: [0, 1, 1, 0] } : { y: -70, opacity: 0 }}
              transition={phase === STAMP
                ? {
                    duration: 0.8, delay: s.at, times: [0, 0.36, 0.5, 1], ease: [easings.exit, easings.micro, easings.wipe],
                    opacity: { duration: 0.8, delay: s.at, times: [0, 0.12, 0.86, 1], ease: easings.micro },
                  }
                : INSTANT}
            >
              <rect x={-54} y={-10} width={108} height={12} rx={2} fill="var(--ink)" />
              <rect x={-44} y={-19} width={88} height={10} rx={3} fill="var(--ink-600)" />
              <path d="M-9 -19C-6 -32 -13 -40 -13 -48A13 11 0 0 1 13 -48C13 -40 6 -32 9 -19Z" fill="var(--ink)" />
            </motion.g>
          </g>
        ))}
      </svg>
    </div>
  )
}

function Dash({ y }: { y: number }) {
  return <path d={`M14 ${y}H${PAPER_W - 14}`} stroke="var(--ink-300)" strokeWidth={1} strokeDasharray="3 3" />
}

/* Digitação: anda em degraus de uma letra, a segunda linha espera a primeira. */
function typeTiming(chars: number, order: number, total: number, first: number, seconds: number) {
  return {
    chars,
    duration: (chars / total) * seconds,
    delay: 0.15 + (order ? (first / total) * seconds : 0),
    ease: (t: number) => Math.floor(t * chars) / chars,
  }
}

function TypeRect({ chars, order, first, total, typing, reduced, seconds }: {
  chars: number; order: number; first: number; total: number
  typing: boolean; reduced: boolean; seconds: number
}) {
  const full = chars * CHAR
  const { duration, delay, ease } = typeTiming(chars, order, total, first, seconds)
  return (
    <motion.rect
      x={0} y={-Q_FS} height={Q_FS * 1.5}
      initial={reduced ? false : { width: 0 }}
      animate={{ width: typing ? [0, full] : full }}
      transition={typing ? { duration, delay, ease } : INSTANT}
    />
  )
}

function Caret({ chars, duration, delay, ease }: ReturnType<typeof typeTiming>) {
  return (
    <motion.rect
      y={-13} width={2} height={17} fill="var(--ink)"
      initial={{ x: 1, opacity: 0 }}
      animate={{ x: [1, chars * CHAR + 1], opacity: [0, 1, 1, 0] }}
      transition={{ duration, delay, ease, opacity: { duration, delay, times: [0, 0.01, 0.99, 1], ease: easings.micro } }}
    />
  )
}
