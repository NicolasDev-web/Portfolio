import { useCallback, useId } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { easings } from '@/lib/motion'
import { useContainerWidth } from '@/lib/responsive'
import { usePhase, type ProjectVizProps } from '@/lib/usePhase'
import { CE_MESH, CE_OUTLINE, CE_REACHED } from './data/moneyTrail'

/* RASTRO — o caminho do dinheiro das emendas até onde o registro alcança.

   Número: "5% a 18%" — Rastro/docs/editorial/BASTIDORES-E-ROTEIRO.md §4 e
   Rastro/reports/cobertura-cgu-2026-11-19-ed93842c.md ("% pago" por ano: 4,8% a 18,2%).
   Vale só para o arquivo POR EMENDA, em emendas com localidade no Ceará; os documentos
   de pagamento são outro critério. Por isso o texto sempre diz de que arquivo fala.
   Os ramos do mapa são ilustrativos: nenhum município tem nome nem valor. */

type Pt = readonly [number, number]
type Cubic = readonly [Pt, Pt, Pt, Pt]

/* ---------- Geometria (calculada uma vez, no carregamento) ---------- */

const mix = (a: Pt, b: Pt, t: number): Pt => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]

/** De Casteljau: devolve o ponto em t e o trecho inicial da curva até ele. */
function cut([a, b, c, d]: Cubic, t: number): { point: Pt; head: Cubic } {
  const ab = mix(a, b, t), bc = mix(b, c, t), cd = mix(c, d, t)
  const abc = mix(ab, bc, t), bcd = mix(bc, cd, t)
  const point = mix(abc, bcd, t)
  return { point, head: [a, ab, abc, point] }
}

const n1 = (v: number) => Math.round(v * 10) / 10
const pt = (p: Pt) => `${n1(p[0])} ${n1(p[1])}`
const curve = (s: Cubic) => `C${pt(s[1])} ${pt(s[2])} ${pt(s[3])}`

function lengthOf(s: Cubic): number {
  let total = 0
  let prev = s[0]
  for (let i = 1; i <= 48; i++) {
    const { point } = cut(s, i / 48)
    total += Math.hypot(point[0] - prev[0], point[1] - prev[1])
    prev = point
  }
  return total
}

/** Trilha única + fração do comprimento em cada parada: linha e moeda andam juntas. */
function buildTrail(segments: readonly Cubic[]) {
  const lengths = segments.map(lengthOf)
  const total = lengths.reduce((a, b) => a + b, 0)
  let acc = 0
  return {
    d: `M${pt(segments[0][0])}${segments.map(curve).join('')}`,
    stops: lengths.map((l) => (acc += l) / total),
  }
}

/** Papel cortado à mão: borda com tremor determinístico, sem filtro (filtro custa por frame). */
function paper(w: number, h: number, seed: number, amp: number): string {
  let s = seed
  const jitter = () => {
    s = (s * 9301 + 49297) % 233280
    return (s / 233280 - 0.5) * 2 * amp
  }
  const corners: Pt[] = [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]]
  const pts: string[] = []
  corners.forEach((c, i) => {
    const next = corners[(i + 1) % 4]
    for (let k = 0; k < 7; k++) {
      const p = mix(c, next, k / 7)
      pts.push(`${n1(p[0] + jitter())} ${n1(p[1] + jitter())}`)
    }
  })
  return `M${pts.join('L')}Z`
}

/* Um ramo nasce no entroncamento numa das três direções — os que saem juntos
   dividem o tronco e só depois se abrem, como um rio ao contrário. */
interface BranchSpec { dir: Pt; end: Pt; reached?: boolean }
interface Branch { d: string; end: Pt; reached: boolean; lag: number; dashes: { d: string; fade: number }[] }

function buildBranch(hub: Pt, { dir, end, reached = false }: BranchSpec, ring: number, lag: number): Branch {
  const dist = Math.hypot(end[0] - hub[0], end[1] - hub[1])
  const c1: Pt = [hub[0] + dir[0] * dist * 0.5, hub[1] + dir[1] * dist * 0.5]
  const full: Cubic = [hub, c1, mix(c1, end, 0.55), end]
  if (reached) return { d: `M${pt(hub)}${curve(full)}`, end, reached, lag, dashes: [] }

  const solid = 0.5
  const stop = 1 - ring / lengthOf(full) - 0.03
  const count = 4
  const step = (stop - solid) / count
  return {
    d: `M${pt(hub)}${curve(cut(full, solid).head)}`,
    end,
    reached,
    lag,
    dashes: Array.from({ length: count }, (_, i) => {
      const from = cut(full, solid + step * (i + 0.42)).point
      const to = cut(full, solid + step * (i + 1)).point
      return { d: `M${pt(from)}L${pt(to)}`, fade: 1 - i * 0.13 }
    }),
  }
}

/** Ramos do mesmo tronco soltam moedas em momentos diferentes, senão elas se empilham. */
function buildBranches({ hub, ring, branches }: { hub: Pt; ring: number; branches: BranchSpec[] }): Branch[] {
  return branches.map((b, i) => {
    const before = branches.slice(0, i).filter((o) => o.dir === b.dir).length
    return buildBranch(hub, b, ring, before / branches.filter((o) => o.dir === b.dir).length)
  })
}

const N: Pt = [0, -1], E: Pt = [1, 0], S: Pt = [0, 1], W: Pt = [-1, 0]

/* Espaço do mapa: 600 × 733. 2 de 11 ramos chegam — dentro da faixa de 5% a 18%. */
const MAP_WIDE = { hub: [255, 330] as Pt, ring: 28, branches: [
  { dir: N, end: [120, 140] }, { dir: N, end: [225, 92] }, { dir: N, end: [345, 150] },
  { dir: E, end: [480, 237], reached: true }, { dir: E, end: [425, 345] }, { dir: E, end: [385, 455] },
  { dir: S, end: [325, 592] }, { dir: S, end: [255, 512] }, { dir: S, end: [185, 605] },
  { dir: S, end: [167, 451], reached: true }, { dir: S, end: [105, 385] },
] as BranchSpec[] }

const MAP_COMPACT = { hub: [335, 262] as Pt, ring: 27, branches: [
  { dir: W, end: [225, 85] }, { dir: W, end: [125, 125] }, { dir: W, end: [80, 235] },
  { dir: W, end: [95, 345] }, { dir: E, end: [480, 237], reached: true }, { dir: S, end: [470, 350] },
  { dir: S, end: [405, 465] }, { dir: S, end: [345, 590] }, { dir: S, end: [255, 500] },
  { dir: W, end: [167, 451], reached: true }, { dir: S, end: [180, 610] },
] as BranchSpec[] }

const WIDE = {
  w: 1200, h: 520,
  doc: { w: 128, h: 158 },
  docs: [{ x: 132, y: 118, r: -6 }, { x: 368, y: 132, r: 4 }, { x: 604, y: 116, r: -3 }],
  tagY: 214, trailW: 5, coin: 13,
  map: { x: 728, y: 22, s: 0.645, ...MAP_WIDE },
  sun: { cx: 936, cy: 250, r: 232 },
  stamp: { x: 1084, y: 384, r: -7 },
}
const COMPACT = {
  w: 340, h: 634,
  doc: { w: 62, h: 76 },
  docs: [{ x: 60, y: 54, r: -6 }, { x: 168, y: 60, r: 4 }, { x: 276, y: 53, r: -3 }],
  tagY: 101, trailW: 2.8, coin: 7,
  map: { x: 28, y: 148, s: 0.425, ...MAP_COMPACT },
  sun: { cx: 160, cy: 300, r: 142 },
  stamp: { x: 272, y: 408, r: -7 },
}

const toStage = (m: { x: number; y: number; s: number }, p: Pt): Pt => [m.x + p[0] * m.s, m.y + p[1] * m.s]

const HUB_WIDE = toStage(WIDE.map, WIDE.map.hub)
const HUB_COMPACT = toStage(COMPACT.map, COMPACT.map.hub)

const TRAIL_WIDE = buildTrail([
  [[-20, 60], [30, 60], [70, 90], [132, 118]],
  [[132, 118], [215, 160], [280, 70], [368, 132]],
  [[368, 132], [450, 190], [520, 60], [604, 116]],
  [[604, 116], [720, 190], [770, 262], HUB_WIDE],
])
const TRAIL_COMPACT = buildTrail([
  [[-8, 30], [16, 30], [36, 40], [60, 54]],
  [[60, 54], [100, 76], [130, 32], [168, 60]],
  [[168, 60], [206, 86], [236, 28], [276, 53]],
  [[276, 53], [368, 86], [300, 190], HUB_COMPACT],
])
const BRANCHES_WIDE = buildBranches(WIDE.map)
const BRANCHES_COMPACT = buildBranches(COMPACT.map)

/* ---------- Texto ---------- */

const COPY = {
  pt: {
    aria: 'Colagem animada: uma linha segue o dinheiro de emendas parlamentares federais por três documentos — emenda, empenho e pagamento — até o mapa do Ceará. No mapa ela se ramifica: poucos ramos chegam a um município; os outros viram tracejado e param num ponto de interrogação, onde o registro não diz o município. Por ano, cerca de 5% a 18% do valor pago tem município identificado no arquivo por emenda.',
    docs: [['EMENDA', 'indica o recurso'], ['EMPENHO', 'reserva o valor'], ['PAGAMENTO', 'sai do caixa federal']],
    docsShort: ['indica', 'reserva', 'sai do caixa'],
    question: ['Para onde vai o dinheiro', 'das emendas ao Ceará?'],
    eyebrow: 'POR ANO, CERCA DE',
    number: ['5%', 'a', '18%'],
    caption: ['do valor pago em emendas com localidade no Ceará', 'tem município identificado no arquivo por emenda.'],
    note: 'CGU, 2020–2026. Ausência de registro não é irregularidade.',
    reached: ['município', 'identificado'],
    unknown: ['vários municípios', 'ou estado inteiro'],
    illustrative: 'ramos ilustrativos',
    stamp: ['ONDE TERMINA', 'O REGISTRO', 'PÚBLICO'],
  },
  en: {
    aria: 'Animated collage: a line follows the money of Brazilian federal budget amendments through three documents — amendment, commitment and payment — to the map of Ceará. There it branches: a few branches reach a municipality; the others turn into dashes and stop at a question mark, where the record does not name the municipality. Each year, about 5% to 18% of the amount paid has an identified municipality in the per-amendment file.',
    docs: [['AMENDMENT', 'earmarks the funds'], ['COMMITMENT', 'reserves the amount'], ['PAYMENT', 'leaves the treasury']],
    docsShort: ['earmarks', 'reserves', 'pays out'],
    question: ['Where does the money from', 'amendments to Ceará go?'],
    eyebrow: 'EACH YEAR, ABOUT',
    number: ['5%', 'to', '18%'],
    caption: ['of the amount paid by amendments tied to Ceará', 'has a municipality named in the per-amendment file.'],
    note: 'CGU, 2020–2026. A missing record is not wrongdoing.',
    reached: ['municipality', 'identified'],
    unknown: ['several cities or', 'the whole state'],
    illustrative: 'illustrative branches',
    stamp: ['WHERE THE', 'PUBLIC RECORD', 'ENDS'],
  },
} as const

/* ---------- Fases ----------
   0 pergunta · 1 emenda · 2 empenho · 3 pagamento · 4 rumo ao mapa
   5 ramifica · 6 carimbo e número · 7 pausa · 8 some para recomeçar */
const PHASES = [1000, 1050, 1050, 1050, 1300, 2300, 1100, 4300, 600] as const
const FINAL = 7

const mono = 'var(--font-mono)'
const ui = 'var(--font-ui)'

/** Folha de papel com o conteúdo próprio de cada etapa. */
function Sheet({ kind, w, h, dots, hatch }: { kind: number; w: number; h: number; dots: string; hatch: string }) {
  const shape = paper(w, h, 11 + kind * 37, w * 0.012)
  const l = -w / 2 + w * 0.13
  const r = w / 2 - w * 0.13
  const y = (t: number) => -h / 2 + h * t
  const sw = w * 0.017
  const line = (t: number, end = r) => (
    <line key={t} x1={l} x2={end} y1={y(t)} y2={y(t)} stroke="var(--ink-600)" strokeWidth={sw} strokeLinecap="round" />
  )
  return (
    <>
      <path d={shape} fill="var(--cream-0)" stroke="var(--ink-900)" strokeWidth={w * 0.02} strokeLinejoin="round" />
      <rect x={0} y={-h / 2 + w * 0.03} width={w / 2 - w * 0.03} height={h - w * 0.06} fill={dots} opacity={0.16} />
      <rect x={l} y={y(0.13)} width={w * (0.36 + kind * 0.07)} height={h * 0.065} fill="var(--ink-900)" />
      {kind === 0 && <>
        {[0.32, 0.43, 0.54].map((t) => line(t))}
        {line(0.65, w * 0.08)}
        <circle cx={w * 0.22} cy={y(0.81)} r={w * 0.13} fill="none" stroke="var(--ink-900)" strokeWidth={sw * 1.4} />
        <circle cx={w * 0.22} cy={y(0.81)} r={w * 0.08} fill={hatch} />
      </>}
      {kind === 1 && <>
        {line(0.32)}
        {/* Reservado, ainda não pago: campo hachurado de contorno tracejado */}
        <rect x={l} y={y(0.43)} width={r - l} height={h * 0.26} fill={hatch} opacity={0.75} />
        <rect x={l} y={y(0.43)} width={r - l} height={h * 0.26} fill="none" stroke="var(--ink-900)" strokeWidth={sw * 1.3} strokeDasharray={`${w * 0.05} ${w * 0.035}`} />
        {line(0.79)}
        {line(0.89, 0)}
      </>}
      {kind === 2 && <>
        {line(0.32)}
        {line(0.42, w * 0.1)}
        <circle cx={w * 0.03} cy={y(0.7) + w * 0.03} r={w * 0.21} fill="var(--ink-900)" />
        <circle cx={0} cy={y(0.7)} r={w * 0.21} fill="var(--cream-300)" stroke="var(--ink-900)" strokeWidth={sw * 1.5} />
        <text y={y(0.7) + w * 0.062} textAnchor="middle" fontFamily={mono} fontWeight={700} fontSize={w * 0.18} fill="var(--ink-900)">R$</text>
      </>}
    </>
  )
}

export function MoneyTrail({ inView, active, reducedMotion, lang }: ProjectVizProps) {
  const reduced = Boolean(useReducedMotion()) || reducedMotion
  /* Dois limiares: abaixo de 530 a larga renderizaria texto com menos de 9px, então muda a
     composição; abaixo de 820 o desenho é o mesmo, mas o texto cresce no viewBox. */
  const { ref: refCompact, compact } = useContainerWidth<HTMLDivElement>(530)
  const { ref: refTight, compact: tight } = useContainerWidth<HTMLDivElement>(820)
  const ref = useCallback((node: HTMLDivElement | null) => {
    refCompact(node)
    refTight(node)
  }, [refCompact, refTight])

  const phase = usePhase(PHASES, { running: active && inView, reduced, finalPhase: FINAL })
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '')
  const id = (name: string) => `${name}-${uid}`
  const url = (name: string) => `url(#${id(name)})`

  const t = COPY[lang]
  const G = compact ? COMPACT : WIDE
  const trail = compact ? TRAIL_COMPACT : TRAIL_WIDE
  const branches = compact ? BRANCHES_COMPACT : BRANCHES_WIDE
  const m = G.map
  const u = compact ? 0.52 : 1 // escala de traços e deslocamentos
  const fs = compact
    ? { tag: 10.5, sub: 10.5, eyebrow: 10.5, number: 50, caption: 12.4, note: 10.5, question: 19, call: 10.5, stamp: 10.5, mark: 11 }
    : tight
      ? { tag: 21, sub: 21, eyebrow: 20.5, number: 92, caption: 26, note: 20.5, question: 45, call: 20.5, stamp: 20.5, mark: 23 }
      : { tag: 16, sub: 17, eyebrow: 15, number: 104, caption: 24, note: 15.5, question: 46, call: 16, stamp: 20, mark: 21 }

  const reset = phase === 0
  const at = (n: number) => phase >= n
  const go = (duration: number, delay = 0, ease = easings.reveal) =>
    reduced || reset ? { duration: 0 } : { duration, delay, ease }

  const drawn = phase === 0 ? 0 : trail.stops[Math.min(phase, 4) - 1]
  const legMs = phase === 4 ? 1.2 : 0.95
  const flowing = active && !reduced
  const period = compact ? 26 : 46
  const flow = {
    animate: { strokeDashoffset: flowing ? [0, -period] : 0 },
    transition: flowing ? { duration: 1.5, ease: 'linear' as const, repeat: Infinity } : { duration: 0 },
  }
  const mapPeriod = 95
  const mapFlow = (lag: number) => ({
    initial: { strokeDashoffset: -lag * mapPeriod },
    animate: { strokeDashoffset: flowing ? [-lag * mapPeriod, -(lag + 1) * mapPeriod] : -lag * mapPeriod },
    transition: flowing ? { duration: 2, ease: 'linear' as const, repeat: Infinity } : { duration: 0 },
  })
  const leaving = phase === 8
  const showQuestion = phase < 6
  const showAnswer = phase === 6 || phase === 7

  /* Bloco pergunta → resposta: mesmo lugar, a segunda ocupa o espaço da primeira. */
  const T = compact
    ? { x: 18, question: [556, 581], eyebrow: 520, number: 565, caption: [586, 603], note: 622 }
    : { x: 62, question: [372, 426], eyebrow: tight ? 317 : 306, number: tight ? 406 : 402, caption: [438, 469], note: 500 }

  const mapT = `translate(${m.x} ${m.y}) scale(${m.s})`
  const tagW = fs.tag * 0.66 * 10 + fs.tag * 1.2
  const stampW = fs.stamp * 0.68 * 13 + fs.stamp * 1.6
  const stampH = fs.stamp * 4.7

  return (
    <div ref={ref} style={{ width: '100%', background: 'var(--cream-200)' }}>
      <svg
        viewBox={`0 0 ${G.w} ${G.h}`}
        width="100%"
        role="img"
        aria-label={t.aria}
        style={{ display: 'block', ...(compact ? { maxWidth: 420, marginInline: 'auto' } : {}) }}
      >
        <defs>
          <pattern id={id('dots')} width={7 * u} height={7 * u} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <circle cx={3.5 * u} cy={3.5 * u} r={1.5 * u} fill="var(--ink-900)" />
          </pattern>
          <pattern id={id('sun')} width={13 * u} height={13 * u} patternUnits="userSpaceOnUse" patternTransform="rotate(30)">
            <circle cx={6.5 * u} cy={6.5 * u} r={2.7 * u} fill="var(--cream-500)" />
          </pattern>
          <pattern id={id('map')} width="11" height="11" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <circle cx="5.5" cy="5.5" r="2.5" fill="var(--cream-500)" />
          </pattern>
          <pattern id={id('hatch')} width={6 * u} height={6 * u} patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <rect width={2 * u} height={6 * u} fill="var(--ink-400)" />
          </pattern>
          <clipPath id={id('ce')}><path d={CE_OUTLINE} /></clipPath>
        </defs>

        {/* Papel de fundo e disco de meio-tom, fora de registro como na risografia */}
        <rect width={G.w} height={G.h} fill="var(--cream-200)" />
        <circle cx={G.sun.cx} cy={G.sun.cy} r={G.sun.r} fill="var(--cream-300)" />
        <circle cx={G.sun.cx + 7 * u} cy={G.sun.cy + 6 * u} r={G.sun.r} fill={url('sun')} opacity={0.6} />

        {/* Mapa: recorte de papel com a malha municipal do IBGE */}
        <motion.g
          initial={reduced ? false : { opacity: 0, y: 18 * u }}
          animate={inView ? { opacity: 1, y: 0 } : undefined}
          transition={{ duration: 0.8, ease: easings.reveal }}
        >
          <g transform={mapT}>
            <path d={CE_OUTLINE} fill="var(--ink-900)" transform="translate(11 13)" />
            <path d={CE_OUTLINE} fill="var(--cream-0)" />
            <g clipPath={url('ce')}>
              <path d="M330 0H600V733H250Z" fill={url('map')} opacity={0.5} />
            </g>
            <path d={CE_MESH} fill="none" stroke="var(--ink-300)" strokeWidth={compact ? 1.3 : 1.2} strokeLinejoin="round" opacity={0.6} />
            <path d={CE_OUTLINE} fill="none" stroke="var(--ink-900)" strokeWidth={compact ? 4 : 3.6} strokeLinejoin="round" />
          </g>
        </motion.g>

        {/* Lugares à espera dos documentos */}
        {G.docs.map((d, i) => (
          <rect
            key={i}
            x={-G.doc.w / 2} y={-G.doc.h / 2} width={G.doc.w} height={G.doc.h}
            transform={`translate(${d.x} ${d.y}) rotate(${d.r})`}
            fill="none" stroke="var(--ink-300)" strokeWidth={2 * u} strokeDasharray={`${8 * u} ${7 * u}`}
          />
        ))}

        <motion.g
          initial={false}
          animate={{ opacity: leaving ? 0 : 1 }}
          transition={{ duration: leaving ? 0.45 : 0, ease: easings.micro }}
        >
          {/* A trilha */}
          <motion.path
            d={trail.d} fill="none" stroke="var(--ink-900)" strokeWidth={G.trailW} strokeLinecap="round"
            initial={{ pathLength: reduced ? 1 : 0, opacity: reduced ? 1 : 0 }}
            animate={{ pathLength: drawn, opacity: at(1) ? 1 : 0 }}
            transition={{ ...go(legMs, 0, easings.wipe), opacity: { duration: 0 } }}
          />

          {/* Ramos no mapa */}
          <g transform={mapT}>
            {CE_REACHED.map((d, i) => (
              <motion.path
                key={i} d={d} fill="var(--ink-900)"
                initial={{ opacity: reduced ? 1 : 0 }}
                animate={{ opacity: at(5) ? 1 : 0 }}
                transition={go(0.4, 1.05, easings.micro)}
              />
            ))}
            {branches.map((b, i) => (
              <g key={i}>
                <motion.path
                  d={b.d} fill="none" stroke="var(--ink-900)" strokeWidth={compact ? 6 : 5.5} strokeLinecap="round"
                  initial={{ pathLength: reduced ? 1 : 0, opacity: reduced ? 1 : 0 }}
                  animate={{ pathLength: at(5) ? 1 : 0, opacity: at(5) ? 1 : 0 }}
                  transition={{ ...go(b.reached ? 1.1 : 0.75, i * 0.03, easings.wipe), opacity: { duration: 0 } }}
                />
                {b.dashes.map((dash, k) => (
                  <motion.path
                    key={k} d={dash.d} fill="none" stroke="var(--ink-900)" strokeWidth={5.5 - k * 0.6} strokeLinecap="round"
                    initial={{ opacity: reduced ? dash.fade : 0 }}
                    animate={{ opacity: at(5) ? dash.fade : 0 }}
                    transition={go(0.2, 0.7 + i * 0.03 + k * 0.14, easings.micro)}
                  />
                ))}
                {b.reached ? (
                  <motion.circle
                    cx={b.end[0]} cy={b.end[1]} r={9} fill="var(--cream-0)" stroke="var(--ink-900)" strokeWidth={5}
                    initial={{ scale: reduced ? 1 : 0 }}
                    animate={{ scale: at(5) ? 1 : 0 }}
                    transition={go(0.5, 1.05)}
                    style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
                  />
                ) : (
                  <motion.g
                    initial={{ opacity: reduced ? 1 : 0, scale: reduced ? 1 : 0.6 }}
                    animate={{ opacity: at(5) ? 1 : 0, scale: at(5) ? 1 : 0.6 }}
                    transition={go(0.45, 1.3 + i * 0.04)}
                    style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
                  >
                    <circle cx={b.end[0]} cy={b.end[1]} r={m.ring} fill="var(--cream-0)" stroke="var(--accent)" strokeWidth={3.6} strokeDasharray="8 6.6" />
                    <text
                      x={b.end[0]} y={b.end[1] + (fs.mark / m.s) * 0.35} textAnchor="middle"
                      fontFamily={mono} fontWeight={700} fontSize={fs.mark / m.s} fill="var(--accent-deep)"
                    >?</text>
                  </motion.g>
                )}
              </g>
            ))}

            {/* Dinheiro correndo nos ramos: só no trecho contínuo, onde há registro */}
            <motion.g
              initial={{ opacity: reduced ? 1 : 0 }}
              animate={{ opacity: at(5) ? 1 : 0 }}
              transition={go(0.4, 1.2, easings.micro)}
            >
              {([[15, 'var(--ink-900)'], [8, 'var(--cream-0)']] as const).flatMap(([w, color]) => branches.map((b, i) => (
                <motion.path
                  key={`${color}${i}`} d={b.d} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round"
                  strokeDasharray={`0.1 ${mapPeriod - 0.1}`} {...mapFlow(b.lag)}
                />
              )))}
              <circle cx={m.hub[0]} cy={m.hub[1]} r={13} fill="var(--cream-0)" stroke="var(--ink-900)" strokeWidth={6} />
            </motion.g>
          </g>

          {/* Moedas na trilha: dois traços de ponto redondo com o mesmo deslocamento */}
          <motion.g
            initial={{ opacity: reduced ? 1 : 0 }}
            animate={{ opacity: at(5) ? 1 : 0 }}
            transition={go(0.5, 0.1, easings.micro)}
          >
            {([[G.coin, 'var(--ink-900)'], [G.coin * 0.56, 'var(--cream-100)']] as const).map(([w, color]) => (
              <motion.path
                key={color} d={trail.d} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round"
                strokeDasharray={`0.1 ${period - 0.1}`} initial={{ strokeDashoffset: 0 }} {...flow}
              />
            ))}
          </motion.g>

          {/* Moeda-guia: puxa a linha de parada em parada. CSS puro porque o framer não
              aplica offset-path em SVG; mesma curva e duração da linha, então andam juntas. */}
          {!reduced && (
            <g
              style={{
                offsetPath: `path("${trail.d}")`,
                offsetRotate: '0deg',
                offsetDistance: `${drawn * 100}%`,
                opacity: at(1) && !at(5) ? 1 : 0,
                transition: reset ? 'none' : `offset-distance ${legMs}s var(--ease-wipe), opacity ${at(5) ? 300 : 0}ms`,
              }}
            >
              <circle cx={2.5 * u} cy={3 * u} r={13 * u} fill="var(--ink-900)" />
              <circle r={13 * u} fill="var(--cream-0)" stroke="var(--ink-900)" strokeWidth={3 * u} />
              <circle r={5 * u} fill="var(--ink-900)" />
            </g>
          )}

          {/* Documentos: caem sobre a mesa um a um */}
          {G.docs.map((d, i) => (
            <g key={i}>
              <g transform={`translate(${d.x} ${d.y}) rotate(${d.r})`}>
                <motion.g
                  initial={{ opacity: reduced ? 1 : 0, y: reduced ? 0 : -46 * u, rotate: reduced ? 0 : 13, scale: reduced ? 1 : 1.12 }}
                  animate={at(i + 1) ? { opacity: 1, y: 0, rotate: 0, scale: 1 } : { opacity: 0, y: -46 * u, rotate: 13, scale: 1.12 }}
                  transition={go(0.7, 0.22)}
                >
                  <path d={paper(G.doc.w, G.doc.h, 11 + i * 37, G.doc.w * 0.012)} fill="var(--ink-900)" transform={`translate(${7 * u} ${8 * u})`} />
                  <Sheet kind={i} w={G.doc.w} h={G.doc.h} dots={url('dots')} hatch={url('hatch')} />
                  {/* Fita que prende o papel */}
                  <path
                    d={paper(G.doc.w * 0.36, G.doc.h * 0.11, 5 + i, G.doc.w * 0.01)}
                    transform={`translate(0 ${-G.doc.h / 2}) rotate(${i === 1 ? -9 : 7})`}
                    fill="var(--cream-400)" stroke="var(--ink-900)" strokeWidth={1.6 * u} opacity={0.92}
                  />
                </motion.g>
              </g>
              <motion.g
                initial={{ opacity: reduced ? 1 : 0 }}
                animate={{ opacity: at(i + 1) ? 1 : 0 }}
                transition={go(0.4, 0.45, easings.micro)}
              >
                <rect x={d.x - tagW / 2} y={G.tagY} width={tagW} height={fs.tag * 1.62} fill="var(--ink-900)" />
                <text x={d.x} y={G.tagY + fs.tag * 1.16} textAnchor="middle" fontFamily={mono} fontWeight={600} fontSize={fs.tag} letterSpacing={fs.tag * 0.05} fill="var(--cream-100)">
                  {t.docs[i][0]}
                </text>
                <text x={d.x} y={G.tagY + fs.tag * 1.62 + fs.sub * 1.2} textAnchor="middle" fontFamily={ui} fontSize={fs.sub} fill="var(--ink-600)">
                  {compact ? t.docsShort[i] : t.docs[i][1]}
                </text>
              </motion.g>
            </g>
          ))}

          {/* Legendas dos dois finais possíveis */}
          <motion.g
            initial={{ opacity: reduced ? 1 : 0 }}
            animate={{ opacity: at(6) ? 1 : 0 }}
            transition={go(0.5, 0.25, easings.micro)}
            fontFamily={ui} fontSize={fs.call} fill="var(--ink-600)"
          >
            {compact ? (
              <>
                <circle cx={23} cy={476} r={4.5} fill="var(--ink-900)" />
                <text x={34} y={479.5}>{t.reached.join(' ')}</text>
                <circle cx={23} cy={492} r={5} fill="none" stroke="var(--ink-900)" strokeWidth={1.3} strokeDasharray="2.6 2.2" />
                <text x={34} y={495.5}>{t.unknown.join(' ')}</text>
                <text x={322} y={479.5} textAnchor="end" fill="var(--ink-400)">{t.illustrative}</text>
              </>
            ) : (
              <>
                <path d="M1040 164L1084 96" stroke="var(--ink-900)" strokeWidth={2} fill="none" />
                <text x={1182} y={82 - fs.call * 1.15} textAnchor="end">{t.reached[0]}</text>
                <text x={1182} y={82} textAnchor="end">{t.reached[1]}</text>
                <text x={1182} y={476} textAnchor="end">
                  <tspan fontFamily={mono} fontWeight={700} fill="var(--accent-deep)">?</tspan>
                  <tspan dx={fs.call * 0.4}>{t.unknown[0]}</tspan>
                </text>
                <text x={1182} y={476 + fs.call * 1.18} textAnchor="end">{t.unknown[1]}</text>
                <text x={812} y={500} textAnchor="end" fill="var(--ink-400)">{t.illustrative}</text>
              </>
            )}
          </motion.g>

          {/* Carimbo: título da reportagem 03 do projeto */}
          <g transform={`translate(${G.stamp.x} ${G.stamp.y}) rotate(${G.stamp.r})`}>
            <motion.g
              initial={{ opacity: reduced ? 1 : 0, scale: reduced ? 1 : 1.7 }}
              animate={{ opacity: at(6) ? 1 : 0, scale: at(6) ? 1 : 1.7 }}
              transition={go(0.38, 0, easings.exit)}
            >
              <rect x={-stampW / 2} y={-stampH / 2} width={stampW} height={stampH} fill="var(--cream-200)" stroke="var(--ink-900)" strokeWidth={4.5 * u} />
              <rect x={-stampW / 2 + 6 * u} y={-stampH / 2 + 6 * u} width={stampW - 12 * u} height={stampH - 12 * u} fill="none" stroke="var(--ink-900)" strokeWidth={1.6 * u} />
              {t.stamp.map((line, i) => (
                <text key={line} y={(i - 1) * fs.stamp * 1.24 + fs.stamp * 0.36} textAnchor="middle" fontFamily={mono} fontWeight={700} fontSize={fs.stamp} letterSpacing={fs.stamp * 0.05} fill="var(--ink-900)">
                  {line}
                </text>
              ))}
            </motion.g>
          </g>
        </motion.g>

        {/* Pergunta */}
        <motion.g
          initial={{ opacity: 0 }}
          animate={{ opacity: showQuestion && !reduced && inView ? 1 : 0 }}
          transition={{ duration: reduced ? 0 : showQuestion ? 0.6 : 0.25, ease: easings.micro }}
          fontFamily={ui} fontWeight={600} fontSize={fs.question} fill="var(--ink-900)" letterSpacing={-fs.question * 0.022}
        >
          {t.question.map((line, i) => <text key={line} x={T.x} y={T.question[i]}>{line}</text>)}
        </motion.g>

        {/* Resposta */}
        <motion.g
          initial={{ opacity: reduced ? 1 : 0, y: reduced ? 0 : 14 * u }}
          animate={{ opacity: showAnswer ? 1 : 0, y: showAnswer || leaving ? 0 : 14 * u }}
          transition={{ duration: reduced ? 0 : showAnswer ? 0.7 : 0.4, delay: phase === 6 && !reduced ? 0.25 : 0, ease: easings.reveal }}
        >
          <text x={T.x} y={T.eyebrow} fontFamily={mono} fontSize={fs.eyebrow} letterSpacing={fs.eyebrow * 0.1} fill="var(--ink-600)">{t.eyebrow}</text>
          <text x={T.x - 3 * u} y={T.number} fontFamily="var(--font-editorial)" fontSize={fs.number} letterSpacing={-fs.number * 0.02} fill="var(--ink-900)">
            {t.number[0]}
            <tspan fontSize={fs.number * 0.5} dx={fs.number * 0.18}>{t.number[1]}</tspan>
            <tspan dx={fs.number * 0.18}>{t.number[2]}</tspan>
          </text>
          {t.caption.map((line, i) => (
            <text key={line} x={T.x} y={T.caption[i]} fontFamily={ui} fontSize={fs.caption} fontWeight={500} fill="var(--ink-900)">{line}</text>
          ))}
          <text x={T.x} y={T.note} fontFamily={ui} fontSize={fs.note} fill="var(--ink-400)">{t.note}</text>
        </motion.g>
      </svg>
    </div>
  )
}
