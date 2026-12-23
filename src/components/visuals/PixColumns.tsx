import { useEffect } from 'react'
import {
  animate, cubicBezier, motion, useMotionValue, useReducedMotion, useTransform,
  type MotionValue,
} from 'framer-motion'
import { durations, easings } from '@/lib/motion'
import { useContainerWidth } from '@/lib/responsive'
import type { ProjectVizProps } from '@/lib/usePhase'
import {
  ESTADOS, HABITO_BRASIL, HABITO_REGIAO, type EstadoPix, type Regiao,
} from './data/pixBrasil'

/* Dois atos sobre o mesmo mapa.
   1. O dinheiro: uma coluna por estado, altura linear a partir de zero.
   2. O hábito: a câmera sobe, as colunas se achatam e cada estado ganha
      um tom igual ao número de pessoas que fazem Pix a cada 100 moradores.

   Tudo deriva de UM relógio (motion value, em segundos): mapa, colunas,
   data e barras nunca saem de sincronia, e o React não renderiza por frame. */

const DUR = 13.8
/** Fim da pausa de leitura: daqui a DUR a cena volta ao começo, sem corte. */
const SAIDA = 12.8
/** Instante mostrado com movimento reduzido: o quadro final completo. */
const FIM = 11.5

const inOut = cubicBezier(...easings.inOut)
const wipe = cubicBezier(...easings.wipe)
const reveal = cubicBezier(...easings.reveal)

/** Progresso 0→1 entre os instantes a e b, já com a curva. */
const entre = (t: number, a: number, b: number, curva: (v: number) => number) =>
  curva(Math.min(1, Math.max(0, (t - a) / (b - a))))

/* ---------------- roteiro (segundos) ---------------- */
const volta = (t: number) => entre(t, SAIDA, DUR, wipe) // volta à câmera inicial, sem corte
const plano = (t: number) => entre(t, 7.2, 8.6, wipe) - volta(t) // 0 = perspectiva, 1 = visto de cima
const altura = (t: number) => entre(t, 0, 0.7, reveal) * (1 - entre(t, 7.2, 8.3, wipe))
const ato2 = (t: number) => entre(t, 8, 8.7, inOut) - entre(t, SAIDA, SAIDA + 0.5, inOut)

/* ---------------- dados ---------------- */
const MESES = ESTADOS[0].rec.length // dez/2020 … nov/2026
const mesEm = (t: number) =>
  (entre(t, 0.7, 6.1, inOut) - entre(t, SAIDA, SAIDA + 0.7, inOut)) * (MESES - 1)

function valorEm(serie: readonly number[], m: number) {
  const i = Math.min(serie.length - 1, Math.floor(m))
  const j = Math.min(serie.length - 1, i + 1)
  return serie[i] + (serie[j] - serie[i]) * (m - i)
}

const somaSeries = (es: readonly EstadoPix[]) =>
  Array.from({ length: MESES }, (_, i) => es.reduce((a, e) => a + e.rec[i], 0))

const TOTAL = somaSeries(ESTADOS)
const REGIOES: { r: Regiao; pt: string; en: string }[] = [
  { r: 'SE', pt: 'Sudeste', en: 'Southeast' },
  { r: 'S', pt: 'Sul', en: 'South' },
  { r: 'NE', pt: 'Nordeste', en: 'Northeast' },
  { r: 'CO', pt: 'Centro-Oeste', en: 'Central-West' },
  { r: 'N', pt: 'Norte', en: 'North' },
]
const PARTE = Object.fromEntries(
  REGIOES.map(({ r }) => {
    const s = somaSeries(ESTADOS.filter((e) => e.r === r))
    return [r, s.map((v, i) => (100 * v) / TOTAL[i])]
  }),
) as Record<Regiao, number[]>

const SP = ESTADOS.find((e) => e.uf === 'SP')!
const TETO = Math.max(...SP.rec)
/* Do norte para o sul: a coluna da frente cobre a de trás. */
const COLUNAS = [...ESTADOS].sort((a, b) => b.c[1] - a.c[1])

/* ---------------- geometria ---------------- */
interface Layout {
  w: number; h: number
  /** Centro e raio do mapa em perspectiva e visto de cima */
  tilt: { cx: number; cy: number; r: number }
  flat: { cx: number; cy: number; r: number }
  coluna: number; meia: number
  titulo: { x: number; y: number; lh: number; fs: number }
  numero: { x: number; y: number; fs: number }
  legenda: { y: number; fs: number }
  barras: { x: number; y: number; passo: number; x0: number; w: number; fs: number; rotuloY: number; xLeg: number }
  fsMapa: number
}

const WIDE: Layout = {
  w: 600, h: 315,
  tilt: { cx: 420, cy: 200, r: 156 },
  flat: { cx: 430, cy: 158, r: 139 },
  coluna: 170, meia: 6.5,
  titulo: { x: 22, y: 36, lh: 19, fs: 15 },
  numero: { x: 22, y: 112, fs: 44 },
  legenda: { y: 131, fs: 10.5 },
  barras: { x: 22, y: 186, passo: 24, x0: 108, w: 112, fs: 10.5, rotuloY: 166, xLeg: 162 },
  fsMapa: 13,
}

/* Mesma composição e proporção num viewBox menor: entre 470 e 540px a
   larga deixaria o texto abaixo de 9px. */
const MID: Layout = {
  w: 500, h: 262.5,
  tilt: { cx: 368, cy: 170, r: 124 },
  flat: { cx: 374, cy: 131.5, r: 114 },
  coluna: 136, meia: 5.5,
  titulo: { x: 14, y: 28, lh: 18, fs: 14.5 },
  numero: { x: 14, y: 94, fs: 38 },
  legenda: { y: 111, fs: 10.5 },
  barras: { x: 14, y: 153, passo: 20.5, x0: 100, w: 94, fs: 10.5, rotuloY: 139, xLeg: 148 },
  fsMapa: 12,
}

const COMPACT: Layout = {
  w: 300, h: 440,
  tilt: { cx: 150, cy: 236, r: 136 },
  flat: { cx: 150, cy: 212, r: 100 },
  coluna: 124, meia: 5.5,
  titulo: { x: 6, y: 20, lh: 18, fs: 14.5 },
  numero: { x: 6, y: 80, fs: 36 },
  legenda: { y: 97, fs: 10.5 },
  barras: { x: 6, y: 348, passo: 20, x0: 92, w: 168, fs: 10.5, rotuloY: 332, xLeg: 196 },
  fsMapa: 11.5,
}

interface Camera { cos: number; sen: number; cy: number; sy: number; cx: number; oy: number; r: number }

function camera(t: number, G: Layout): Camera {
  const p = plano(t)
  const phi = ((1 - p) * 56 * Math.PI) / 180
  // giro lento enquanto o tempo corre; termina com o norte para cima
  const giro = 13 * (1 - 1.7 * entre(t, 0, 7.4, inOut)) * (1 - entre(t, 7.2, 8.6, wipe)) + 13 * volta(t)
  const yaw = (giro * Math.PI) / 180
  const mix = (a: number, b: number) => a + (b - a) * p
  // no meio da subida o mapa já cresceu e ainda não encolheu: sobe um pouco para o sul não sair do quadro
  const arco = 64 * p * (1 - p)
  return {
    cos: Math.cos(phi), sen: Math.sin(phi), cy: Math.cos(yaw), sy: Math.sin(yaw),
    cx: mix(G.tilt.cx, G.flat.cx), oy: mix(G.tilt.cy, G.flat.cy) - arco, r: mix(G.tilt.r, G.flat.r),
  }
}

/** Ponto do chão (milésimos) → tela. `s` é a escala da perspectiva. */
function projeta(c: Camera, x: number, y: number) {
  const X = (x * c.cy - y * c.sy) / 1000
  const Y = (x * c.sy + y * c.cy) / 1000
  const s = 6 / (6 + Y * c.sen)
  return { x: c.cx + X * c.r * s, y: c.oy - Y * c.cos * c.r * s, s }
}

function contorno(c: Camera, aneis: EstadoPix['aneis']) {
  let d = ''
  for (const a of aneis) {
    for (let i = 0; i < a.length; i += 2) {
      const p = projeta(c, a[i], a[i + 1])
      d += `${i ? 'L' : 'M'}${p.x.toFixed(1)} ${p.y.toFixed(1)}`
    }
    d += 'Z'
  }
  return d
}

/* Tom do hábito: tinta sobre creme com opacidade = pessoas/100. A escala
   começa em zero de propósito; esticá-la inventaria contraste. */
function TomEstado({ e, t, cam }: { e: EstadoPix; t: MotionValue<number>; cam: MotionValue<Camera> }) {
  // o tom se espalha a partir de São Paulo
  const atraso = (Math.hypot(e.c[0] - SP.c[0], e.c[1] - SP.c[1]) / 1700) * 0.9
  const opacity = useTransform(t, (v) =>
    (e.habito / 100) * (entre(v, 8 + atraso, 8.7 + atraso, inOut) - entre(v, SAIDA, SAIDA + 0.7, inOut)))
  const d = useTransform(() => (opacity.get() > 0 ? contorno(cam.get(), e.aneis) : 'M0 0'))
  return (
    <motion.path
      d={d} style={{ opacity }}
      fill="var(--ink-900)" stroke="var(--cream-100)" strokeWidth={0.8} strokeLinejoin="round"
    />
  )
}

function Coluna({ e, t, cam, G }: { e: EstadoPix; t: MotionValue<number>; cam: MotionValue<Camera>; G: Layout }) {
  const forma = useTransform(() => {
    const v = t.get()
    const c = cam.get()
    const p = projeta(c, e.c[0], e.c[1])
    const h = (valorEm(e.rec, mesEm(v)) / TETO) * G.coluna * altura(v) * p.s
    const m = G.meia * p.s
    const q = m * c.cos
    const y = p.y - h
    const f = (n: number) => n.toFixed(1)
    return {
      esq: `M${f(p.x - m)} ${f(y)}L${f(p.x)} ${f(y + q)}V${f(p.y + q)}L${f(p.x - m)} ${f(p.y)}Z`,
      dir: `M${f(p.x + m)} ${f(y)}L${f(p.x)} ${f(y + q)}V${f(p.y + q)}L${f(p.x + m)} ${f(p.y)}Z`,
      topo: `M${f(p.x - m)} ${f(y)}L${f(p.x)} ${f(y - q)}L${f(p.x + m)} ${f(y)}L${f(p.x)} ${f(y + q)}Z`,
    }
  })
  const esq = useTransform(forma, (f) => f.esq)
  const dir = useTransform(forma, (f) => f.dir)
  const topo = useTransform(forma, (f) => f.topo)
  const opacity = useTransform(t, (v) => entre(v, 0, 0.4, reveal) * (1 - entre(v, 7.9, 8.4, inOut)))
  const se = e.r === 'SE'
  return (
    <motion.g style={{ opacity }}>
      <motion.path d={esq} fill={se ? 'var(--accent)' : 'var(--ink-300)'} />
      <motion.path d={dir} fill={se ? 'var(--accent-deep)' : 'var(--ink-400)'} />
      <motion.path d={topo} fill={se ? 'var(--accent-fill)' : 'var(--ground-3)'} />
    </motion.g>
  )
}

/* A mesma régua de 0 a 100 nos dois atos: no primeiro as barras são muito
   desiguais, no segundo quase iguais. A do dinheiro fica, fina, como memória. */
function BarraRegiao({ i, t, G, nome }: { i: number; t: MotionValue<number>; G: Layout; nome: string }) {
  const { r } = REGIOES[i]
  const B = G.barras
  const y = B.y + i * B.passo
  const u = B.w / 100
  const parte = useTransform(t, (v) => valorEm(PARTE[r], mesEm(v)))
  const wDin = useTransform(parte, (p) => p * u)
  const hDin = useTransform(t, (v) => 9.5 - 6.5 * ato2(v))
  const opDin = useTransform(t, (v) => 1 - 0.45 * ato2(v))
  const cresce = (v: number) =>
    entre(v, 8.2 + i * 0.12, 9.4 + i * 0.12, reveal) - entre(v, SAIDA, SAIDA + 0.5, inOut)
  const wHab = useTransform(t, (v) => HABITO_REGIAO[r] * u * cresce(v))
  const xDin = useTransform(wDin, (w) => B.x0 + w + 5)
  const xHab = useTransform(wHab, (w) => B.x0 + w + 5)
  const tDin = useTransform(parte, (p) => `${Math.round(p)}%`)
  const opVal1 = useTransform(t, (v) => 1 - Math.min(1, 2 * ato2(v)))
  // o valor só aparece quando a barra já passou dele, para não ficar por cima dela
  const opVal2 = useTransform(t, (v) => Math.min(1, Math.max(0, 4 * cresce(v) - 2.4)))
  const txt = { y: y + 8.5, fontFamily: 'var(--font-mono)', fontSize: B.fs } as const
  return (
    <g>
      <text {...txt} x={B.x} fill={r === 'SE' ? 'var(--ink)' : 'var(--muted)'} fontWeight={r === 'SE' ? 600 : 400}>
        {nome}
      </text>
      <rect x={B.x0} y={y + 0.5} width={B.w} height={9.5} fill="var(--signal-dim)" opacity={0.6} />
      <motion.rect x={B.x0} y={y + 5} width={wHab} height={5} fill="var(--ink)" />
      <motion.rect
        x={B.x0} y={y + 0.5} width={wDin} height={hDin} style={{ opacity: opDin }}
        fill={r === 'SE' ? 'var(--ink)' : 'var(--ink-300)'}
      />
      <motion.text {...txt} style={{ x: xDin, opacity: opVal1 }} fill="var(--ink)" fontWeight={600}>{tDin}</motion.text>
      <motion.text {...txt} style={{ x: xHab, opacity: opVal2 }} fill="var(--ink)" fontWeight={600}>
        {Math.round(HABITO_REGIAO[r])}
      </motion.text>
    </g>
  )
}

const MES_PT = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez']
const MES_EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

function dataEm(m: number, lang: 'pt' | 'en') {
  const n = Math.round(m) + 11 // série começa em dez/2020
  return `${(lang === 'en' ? MES_EN : MES_PT)[n % 12]} ${2020 + Math.floor(n / 12)}`
}

function dinheiro(bi: number, lang: 'pt' | 'en') {
  if (bi < 1000) return `R$ ${Math.round(bi)} ${lang === 'en' ? 'bn' : 'bi'}`
  const n = (bi / 1000).toFixed(2)
  return lang === 'en' ? `R$ ${n} tn` : `R$ ${n.replace('.', ',')} tri`
}

const TEXTO = {
  pt: {
    t1: 'O dinheiro se concentra', t2: 'no Sudeste;', t3: ' o hábito, não.',
    leg1: 'recebidos por Pix em ', leg2: 'em cada 100 moradores fazem Pix',
    b1: 'PARTE DO DINHEIRO', b2: 'FAZEM PIX, POR 100', b3: 'dinheiro, %', doTotal: 'do total',
    aria: 'Mapa do Brasil com uma coluna por estado: de dezembro de 2020 a novembro de 2026 o valor recebido por Pix sobe de R$ 107 bilhões para R$ 3,25 trilhões por mês, 57% no Sudeste. Depois as colunas se achatam e o mapa mostra o hábito quase uniforme: de 65 pessoas a cada 100 moradores no Nordeste a 73 no Sudeste.',
  },
  en: {
    t1: 'The money concentrates', t2: 'in the Southeast;', t3: ' the habit doesn’t.',
    leg1: 'received via Pix in ', leg2: 'in every 100 residents use Pix',
    b1: 'SHARE OF THE MONEY', b2: 'USE PIX, PER 100', b3: 'money, %', doTotal: 'of total',
    aria: 'Map of Brazil with one column per state: from December 2020 to November 2026 the amount received via Pix rises from R$ 107 billion to R$ 3.25 trillion a month, 57% of it in the Southeast. Then the columns flatten and the map shows a nearly uniform habit: from 65 people per 100 residents in the Northeast to 73 in the Southeast.',
  },
}

/* Onde escrever o número de cada região no mapa visto de cima (milésimos):
   dentro de um estado grande, para não cruzar fronteira. */
const ROTULO: Record<Regiao, [number, number]> = {
  N: [-470, 500], NE: [625, 95], CO: [-70, 60], SE: [500, -215], S: [130, -540],
}

function Cena({ G, t, lang }: { G: Layout; t: MotionValue<number>; lang: 'pt' | 'en' }) {
  const L = TEXTO[lang]
  const cam = useTransform(t, (v) => camera(v, G))
  const chao = useTransform(cam, (c) => ESTADOS.map((e) => contorno(c, e.aneis)).join(''))
  const espessura = useTransform(cam, (c) => 7 * c.sen)

  const total = useTransform(t, (v) => dinheiro(valorEm(TOTAL, mesEm(v)), lang))
  const legenda = useTransform(t, (v) => L.leg1 + dataEm(mesEm(v), lang))
  const op1 = useTransform(t, (v) => 1 - entre(v, 7.4, 7.9, inOut) + entre(v, SAIDA + 0.6, DUR, inOut))
  const op2 = useTransform(t, ato2)
  const opMapa = useTransform(t, (v) => entre(v, 9, 9.6, inOut) - entre(v, SAIDA, SAIDA + 0.3, inOut))
  const y2 = useTransform(t, (v) => 8 * (1 - entre(v, 8, 8.8, reveal)))

  const spX = useTransform(cam, (c) => projeta(c, SP.c[0], SP.c[1]).x)
  const spY = useTransform(() => {
    const v = t.get()
    const p = projeta(cam.get(), SP.c[0], SP.c[1])
    return p.y - (valorEm(SP.rec, mesEm(v)) / TETO) * G.coluna * altura(v) * p.s - 10
  })
  const spOp = useTransform(t, (v) => entre(v, 2.2, 2.8, inOut) * (1 - entre(v, 7.2, 7.5, inOut)))
  const spParte = useTransform(t, (v) => {
    const m = mesEm(v)
    return `${Math.round((100 * valorEm(SP.rec, m)) / valorEm(TOTAL, m))}% ${L.doTotal}`
  })

  const topo = camera(FIM, G)
  const mono = 'var(--font-mono)'

  return (
    <>
      {/* Chão: a mesma malha deslocada dá a espessura */}
      <motion.path d={chao} style={{ y: espessura }} fill="var(--ink-300)" stroke="var(--ink-300)" strokeWidth={0.8} />
      <motion.path d={chao} fill="var(--cream-400)" stroke="var(--cream-100)" strokeWidth={0.8} strokeLinejoin="round" />
      {ESTADOS.map((e) => <TomEstado key={e.uf} e={e} t={t} cam={cam} />)}
      {COLUNAS.map((e) => <Coluna key={e.uf} e={e} t={t} cam={cam} G={G} />)}

      {/* halo de papel: o rótulo passa por cima do mapa enquanto a coluna sobe */}
      <motion.g style={{ x: spX, y: spY, opacity: spOp, paintOrder: 'stroke' }} stroke="var(--cream-100)" strokeWidth={3} strokeLinejoin="round">
        <text textAnchor="middle" y={-12} fontFamily="var(--font-ui)" fontSize={G.barras.fs + 1.5} fontWeight={600} fill="var(--ink)">São Paulo</text>
        <motion.text textAnchor="middle" fontFamily={mono} fontSize={G.barras.fs} fill="var(--muted)">{spParte}</motion.text>
      </motion.g>

      <motion.g style={{ opacity: opMapa }}>
        {REGIOES.map(({ r }) => {
          const p = projeta(topo, ...ROTULO[r])
          return (
            <text key={r} x={p.x} y={p.y + 4} textAnchor="middle" fontFamily={mono} fontSize={G.fsMapa} fontWeight={600} fill="var(--cream-50)">
              {Math.round(HABITO_REGIAO[r])}
            </text>
          )
        })}
      </motion.g>

      {/* Título: o segundo ato completa a frase do primeiro */}
      <text x={G.titulo.x} y={G.titulo.y} fontFamily="var(--font-ui)" fontSize={G.titulo.fs} fontWeight={600} fill="var(--ink)">
        {L.t1}
        <tspan x={G.titulo.x} dy={G.titulo.lh}>{L.t2}</tspan>
        <motion.tspan style={{ fillOpacity: op2 }}>{L.t3}</motion.tspan>
      </text>

      <motion.g style={{ opacity: op1 }}>
        <motion.text x={G.numero.x} y={G.numero.y} fontFamily="var(--font-editorial)" fontSize={G.numero.fs} fontWeight={500} letterSpacing="-0.02em" fill="var(--ink)">{total}</motion.text>
        <motion.text x={G.numero.x} y={G.legenda.y} fontFamily={mono} fontSize={G.legenda.fs} fill="var(--muted)">{legenda}</motion.text>
      </motion.g>
      <motion.g style={{ opacity: op2, y: y2 }}>
        <text x={G.numero.x} y={G.numero.y} fontFamily="var(--font-editorial)" fontSize={G.numero.fs} fontWeight={500} letterSpacing="-0.02em" fill="var(--ink)">{Math.round(HABITO_BRASIL)}</text>
        <text x={G.numero.x} y={G.legenda.y} fontFamily={mono} fontSize={G.legenda.fs} fill="var(--muted)">{L.leg2}</text>
      </motion.g>

      {[L.b1, L.b2].map((b, i) => (
        <motion.text key={b} x={G.barras.x} y={G.barras.rotuloY} style={{ opacity: i ? op2 : op1 }} fontFamily={mono} fontSize={G.barras.fs} letterSpacing="0.02em" fill="var(--muted-2)">{b}</motion.text>
      ))}
      <motion.g style={{ opacity: op2 }}>
        <rect x={G.barras.xLeg} y={G.barras.rotuloY - 5} width={12} height={3} fill="var(--ink-300)" />
        <text x={G.barras.xLeg + 17} y={G.barras.rotuloY} fontFamily={mono} fontSize={G.barras.fs} fill="var(--muted-2)">{L.b3}</text>
      </motion.g>
      {REGIOES.map((g, i) => <BarraRegiao key={g.r} i={i} t={t} G={G} nome={g[lang]} />)}
    </>
  )
}

export function PixColumns({ inView, active, reducedMotion, lang }: ProjectVizProps) {
  const reduced = Boolean(useReducedMotion()) || reducedMotion
  const { ref, compact } = useContainerWidth<HTMLDivElement>(470)
  const { ref: refMid, compact: medio } = useContainerWidth<HTMLDivElement>(540)
  const G = compact ? COMPACT : medio ? MID : WIDE
  const t = useMotionValue(reduced ? FIM : 0)

  /* Fora da tela o relógio para onde está e retoma dali. */
  useEffect(() => {
    if (reduced) {
      t.set(FIM)
      return
    }
    if (!active) return
    let ctrl: ReturnType<typeof animate> | undefined
    const roda = () => {
      ctrl = animate(t, DUR, {
        duration: DUR - t.get(),
        ease: 'linear',
        onComplete: () => {
          t.set(0)
          roda()
        },
      })
    }
    roda()
    return () => ctrl?.stop()
  }, [active, reduced, t])

  return (
    <div ref={ref} style={compact ? { padding: 'var(--viz-pad)' } : undefined}>
      <div ref={refMid}>
        <motion.svg
          viewBox={`0 0 ${G.w} ${G.h}`}
          width="100%"
          role="img"
          aria-label={TEXTO[lang].aria}
          style={{ display: 'block', ...(compact ? { maxWidth: 380, marginInline: 'auto' } : null) }}
          initial={{ opacity: reduced ? 1 : 0 }}
          animate={{ opacity: inView || reduced ? 1 : 0 }}
          transition={{ duration: reduced ? 0 : durations.reveal, ease: easings.reveal }}
        >
          <Cena key={G.w} G={G} t={t} lang={lang} />
        </motion.svg>
      </div>
    </div>
  )
}
