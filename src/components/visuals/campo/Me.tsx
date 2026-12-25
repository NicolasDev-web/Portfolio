import { useId, useRef } from 'react'
import { useInView, useReducedMotion } from 'framer-motion'
import { C, noise, useLoop } from './base'

/* Nicolas no campo, de lado: sentado na grama, notebook nas pernas. Digita,
   leva o café à boca e volta. De perfil e sem feições, como a gente miúda das
   outras cenas; quem o identifica são os cachos, os óculos e a pinta.

   O volume vem da luz: o sol está atrás dele, então cabelo, ombro e joelho
   têm um fio claro por cima e a cor escurece para baixo. */

const SKIN = '#A9683F'
const SKIN_LIT = '#C58455'
const SKIN_FAR = '#87502F'
const HAIR = '#1C1411'
const PANTS_FAR = '#B09A6C'

/* Contorno do cabelo: volta irregular de cachos pequenos, mais cheia atrás */
const HAIR_X = 97
const HAIR_Y = 68
const CURLS = Array.from({ length: 34 }, (_, i) => {
  const a = (i / 34) * Math.PI * 2
  const j = noise(i + 11)
  return { x: HAIR_X + Math.cos(a) * (25 + j * 3.2), y: HAIR_Y + Math.sin(a) * (24.5 + j * 3), r: 3.8 + noise(i + 60) * 2.6 }
}).filter((c) => !(c.x > 111 && c.y > 63))

/* Cachos por dentro da massa, em espiral de girassol para não alinharem */
const RINGLETS = Array.from({ length: 74 }, (_, i) => {
  const a = i * 2.39996
  const r = Math.sqrt((i + 0.5) / 74)
  const x = HAIR_X + Math.cos(a) * r * 26
  const y = HAIR_Y + Math.sin(a) * r * 25.5
  /* 0 embaixo e à frente, 1 no alto da cabeça */
  const lit = Math.min(1, Math.max(0, (HAIR_Y + 14 - y) / 38 + (noise(i + 31) - 0.5) * 0.3))
  return { x, y, turn: noise(i + 5) * 360, size: 0.75 + noise(i + 17) * 0.45, tone: lit > 0.72 ? '#8A6047' : lit > 0.4 ? '#5E4334' : '#3B2A22' }
}).filter((c) => !(c.x > 109 && c.y > 61) && !(c.x > 104 && c.y > 82))
const RINGLET = 'M-2.6 0.9A2.7 2.7 0 1 1 1.5 2.3A1.7 1.7 0 0 1 -0.7 0.3'

const SHOULDER: [number, number] = [93, 120]
const ARM = 35
const REST: [number, number] = [121, 149]
const SIP: [number, number] = [135, 95]

const ease = (x: number) => { const p = Math.min(1, Math.max(0, x)); return p * p * (3 - 2 * p) }
const n = (v: number) => v.toFixed(1)

/** Cotovelo de um braço de dois segmentos iguais, caído para baixo */
function elbow([hx, hy]: [number, number]): [number, number] {
  const [sx, sy] = SHOULDER
  const d = Math.hypot(hx - sx, hy - sy)
  const out = Math.sqrt(Math.max(0, ARM * ARM - (d / 2) ** 2))
  return [(sx + hx) / 2 - ((hy - sy) / d) * out, (sy + hy) / 2 + ((hx - sx) / d) * out]
}

/** Membro que afina: um raio em cada ponta; `flat` corta reto a segunda. `from` e `to` cortam a espessura
 *  (−1 a 1), para tirar do mesmo membro a faixa de sombra e a de luz. */
function limb(ax: number, ay: number, bx: number, by: number, ra: number, rb: number, from = -1, to = 1, flat = false) {
  const d = Math.hypot(bx - ax, by - ay) || 1
  const nx = -(by - ay) / d
  const ny = (bx - ax) / d
  const at = (x: number, y: number, r: number, k: number) => `${n(x + nx * r * k)} ${n(y + ny * r * k)}`
  const round = from === -1 && to === 1
  const cap = (r: number, x: number, y: number, k: number, cut = false) => (round && !cut ? `A${r} ${r} 0 0 1 ${at(x, y, r, k)}` : `L${at(x, y, r, k)}`)
  return `M${at(ax, ay, ra, from)}L${at(bx, by, rb, from)}${cap(rb, bx, by, to, flat)}L${at(ax, ay, ra, to)}${cap(ra, ax, ay, from)}Z`
}

/** Todos os desenhos do braço do café para uma posição da mão */
function arm(hx: number, hy: number) {
  const [ex, ey] = elbow([hx, hy])
  const [sx, sy] = SHOULDER
  const [cx, cy] = [sx + (ex - sx) * 0.62, sy + (ey - sy) * 0.62]
  return {
    upper: limb(sx, sy, ex, ey, 7, 5.8),
    forearm: limb(ex, ey, hx, hy, 5.8, 4),
    shade: limb(ex, ey, hx, hy, 5.8, 4, 0.25, 1),
    sleeve: limb(sx, sy, cx, cy, 10.5, 9.4, -1, 1, true),
    sleeveShade: limb(sx + (cx - sx) * 0.3, sy + (cy - sy) * 0.3, cx, cy, 4, 9.4, 0.45, 1),
    cuff: limb(cx - (cx - sx) * 0.02, cy - (cy - sy) * 0.02, cx, cy, 9.2, 9.2, -0.95, 0.95),
  }
}
const START = arm(...REST)

const CYCLE = 10

export function Me({ night = false, flip = false, bust = false, label, className }: {
  night?: boolean
  /** Virado para a esquerda; a sombra continua caindo para a direita */
  flip?: boolean
  /** Só cabeça, ombros e caneca, sem chão: o selo do menu */
  bust?: boolean
  /** Sem rótulo, a figura é decorativa */
  label?: string
  className?: string
}) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '')
  const root = useRef<SVGSVGElement>(null)
  const seen = useInView(root)
  const live = !useReducedMotion() && seen
  const head = useRef<SVGGElement>(null)
  const armRef = useRef<SVGGElement>(null)
  const mug = useRef<SVGGElement>(null)
  const typing = useRef<SVGGElement>(null)
  const steam = useRef<SVGGElement>(null)
  const light = useRef<SVGPathElement>(null)
  const chest = useRef<SVGGElement>(null)

  useLoop(live, 1.2, (t) => {
    const c = t % CYCLE
    const lift = ease((c - 4.6) / 1.5) - ease((c - 8) / 1.5)
    const tip = ease((c - 6) / 0.5) - ease((c - 7.5) / 0.5)
    const hx = REST[0] + (SIP[0] - REST[0]) * lift + Math.sin(lift * Math.PI) * 7
    const hy = REST[1] + (SIP[1] - REST[1]) * lift
    const parts = arm(hx, hy)
    armRef.current?.querySelectorAll<SVGPathElement>('[data-part]').forEach((p) => p.setAttribute('d', parts[p.dataset.part as keyof typeof parts]))
    mug.current?.setAttribute('transform', `translate(${n(hx)} ${n(hy)}) rotate(${n(-tip * 32)})`)
    head.current?.setAttribute('transform', `rotate(${n(4 * (1 - lift) - tip * 7 + Math.sin(t * 1.1) * 0.6)} 100 102)`)
    /* Respira: as costas sobem menos de um ponto */
    chest.current?.setAttribute('transform', `translate(0 ${(Math.sin(t * 1.5) * 0.35).toFixed(2)})`)
    const tap = (1 - lift * 0.6) * Math.abs(Math.sin(t * 8.5)) * 1.8
    const slide = Math.sin(t * 3) * 1.5
    const [wrist, hand] = typing.current?.children ?? []
    wrist?.setAttribute('d', `M99 121L112 149L${n(137 + slide)} ${n(157 - tap)}`)
    hand?.setAttribute('transform', `translate(${n(slide)} ${n(-tap)})`)
    steam.current?.querySelectorAll('path').forEach((p, i) => {
      const u = (t * 0.4 + i / 2) % 1
      p.setAttribute('d', `M${-2 + i * 5} ${n(-13 - u * 11)}q${n(3 + Math.sin(t * 2 + i * 2) * 2)} -4 0 -8t0 -7`)
      p.setAttribute('opacity', (Math.sin(u * Math.PI) * 0.75 * (1 - lift)).toFixed(2))
    })
    light.current?.setAttribute('opacity', (0.9 + Math.sin(t * 5.1) * 0.06 + Math.sin(t * 8.3) * 0.04).toFixed(2))
  })

  const line = { fill: 'none', strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const }
  /* Contraluz: sol de dia, luar de noite */
  const rim = night ? '#9CC79A' : '#F4C98C'
  const rimOpacity = night ? 0.5 : 0.85
  const fill = (name: string) => `url(#${id}-${name})`
  const fade = (name: string, y1: number, y2: number, stops: [number, string][]) => (
    <linearGradient id={`${id}-${name}`} gradientUnits="userSpaceOnUse" x1="0" y1={y1} x2="0" y2={y2}>
      {stops.map(([o, c]) => <stop key={o} offset={o} stopColor={c} />)}
    </linearGradient>
  )

  return (
    <svg ref={root} className={className} style={{ overflow: bust ? 'hidden' : 'visible' }} viewBox={bust ? '50 35 110 110' : '0 0 260 220'} role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      <defs>
        <linearGradient id={`${id}-l`} x1="1" y1="0.6" x2="0" y2="0.3">
          <stop offset="0" stopColor="#F3FFE2" stopOpacity={night ? 0.55 : 0.22} />
          <stop offset="1" stopColor="#F3FFE2" stopOpacity="0" />
        </linearGradient>
        {fade('tee', 100, 196, [[0, '#2C3A32'], [0.45, '#1A241E'], [1, '#0E1511']])}
        {fade('pants', 160, 206, [[0, '#EFDDB4'], [0.5, '#D9C394'], [1, '#A48F61']])}
        {fade('shoe', 168, 202, [[0, '#FFFFFF'], [0.6, '#F6EBD3'], [1, '#CDBB95']])}
        {fade('skin', 62, 102, [[0, SKIN_LIT], [0.55, SKIN], [1, '#8E5433']])}
        <radialGradient id={`${id}-hair`} gradientUnits="userSpaceOnUse" cx="93" cy="52" r="46">
          <stop offset="0" stopColor="#3A2820" />
          <stop offset="0.55" stopColor={HAIR} />
          <stop offset="1" stopColor="#0F0A08" />
        </radialGradient>
        <linearGradient id={`${id}-mug`} x1="0" x2="1">
          <stop offset="0" stopColor="#F57A3A" />
          <stop offset="0.45" stopColor={C.orange} />
          <stop offset="1" stopColor={C.orangeDark} />
        </linearGradient>
        <radialGradient id={`${id}-contact`}>
          <stop offset="0" stopColor="#02150B" stopOpacity={night ? 0.8 : 0.5} />
          <stop offset="1" stopColor="#02150B" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Sombra: sempre para baixo e para a direita, como tudo na página; e a
          de contato, que assenta o corpo na grama */}
      {!bust && (
        <>
          <path d="M62 196Q70 186 108 190L222 191Q268 206 300 224Q250 234 178 222L84 206Q60 204 62 196Z" fill={night ? '#02150B' : C.night} opacity={night ? 0.7 : 0.3} />
          <g transform={flip ? 'translate(268 0) scale(-1 1)' : undefined}>
            <ellipse cx="106" cy="198" rx="50" ry="9" fill={fill('contact')} />
            <ellipse cx="196" cy="200" rx="30" ry="6" fill={fill('contact')} />
          </g>
        </>
      )}

      <g transform={flip ? 'translate(268 0) scale(-1 1)' : undefined}>
        {/* Perna de trás, cruzada por baixo */}
        <path d="M98 177Q126 172 152 175Q180 179 206 186L203 203Q172 197 150 193L98 196Z" fill={PANTS_FAR} />
        <path d="M202 200Q199 186 207 178Q213 175 216 182L218.5 199Q211 204.5 202 200Z" fill={C.sand} />
        <path d="M216 181L219 200" {...line} stroke={C.orangeDark} strokeWidth="2.8" />

        {/* Perna da frente: coxa cheia, joelho e canela que afina */}
        <path d="M84 178Q88 168 108 168L148 161.5Q157 161 164 166L200 180L195 199.5Q172 193 151 184.5L104 196Q80 198 84 178Z" fill={fill('pants')} />
        <path d="M112 168.4L148 162.6Q156 162 163 167L198 180.6" {...line} stroke={rim} strokeWidth="1.5" opacity={rimOpacity * 0.8} />
        <path d="M151 184Q158 181 159 174M146 165Q150 170 157 171.5M143 169Q147 173 152 174.5M166 185Q172 184 175 179M181 190.5Q186 188 187.5 183.5M108 191Q118 187 123 180" {...line} stroke="#8F7B50" strokeWidth="1.3" opacity="0.65" />
        <path d="M196.4 178.8L191.6 198" {...line} stroke="#8F7B50" strokeWidth="1.2" opacity="0.7" />
        {/* Tornozelo, meia e tênis */}
        <path d="M197 181L203 183L200 197L193 198Z" fill={C.paper} />
        <path d="M191.5 197.5Q190 188 195 181Q197.5 171.5 203 168.5Q208.5 167.5 209.5 174L212 194Q203 202.5 191.5 197.5Z" fill={fill('shoe')} />
        <path d="M206.5 168.2Q211.5 168 212.4 173L215.6 194Q216 198 211.5 198.6L209.8 195.6L208.2 174Q208 170 206.5 168.2Z" fill={C.orange} />
        <path d="M197.5 180.5L203 183M199 176.8L204.5 179M201 173.2L206 175" {...line} stroke="#A9987A" strokeWidth="1.2" />
        <path d="M193 197Q202 200.5 211 194.5" {...line} stroke="#B7A47B" strokeWidth="1.4" />

        {/* Braço que digita, do lado de lá */}
        <g ref={typing}>
          <path d="M99 121L112 149L137 157" {...line} stroke={SKIN_FAR} strokeWidth="8" />
          <g>
            <path d="M133 152.5Q141 151.5 146 155.5L149.5 159.5" {...line} stroke={SKIN_FAR} strokeWidth="4.6" />
            <path d="M139 155.5L144.5 160M135.5 157L139.5 160.5" {...line} stroke="#744226" strokeWidth="2.8" />
          </g>
        </g>

        <g ref={chest}>
          {/* Costas curvadas, camiseta preta */}
          <path d="M97 102Q81 102 74.5 120Q66 147 67.5 176Q67.5 194 87 195.5Q99 196 109 191.5Q113.5 172 112 150Q113.5 124 108.5 107Z" fill={fill('tee')} />
          <path d="M97 102Q81 102 74.5 120Q66 147 67.5 176Q68.4 147 76.6 121Q83 104.2 97 102Z" fill={rim} opacity={rimOpacity * 0.8} />
          <path d="M82 181Q94 187 109 182M77 170Q88 177 102 173.5M109 158Q103 166 92 168M110 146Q106 152 99 155M72 150Q76 156 82 158" {...line} stroke="#000" strokeWidth="1.5" opacity="0.42" />
          <path d="M81 178.5Q94 184 108 179.5M78 166.8Q88 173 100 170" {...line} stroke="#4B5C52" strokeWidth="0.9" opacity="0.6" />
          <path d="M71 189Q86 196.5 109 190" {...line} stroke="#050806" strokeWidth="1.6" opacity="0.6" />
        </g>

        {/* Notebook de perfil: a tela virada para quem usa */}
        <path d="M124 164.5L169 164L170.5 167.5Q148 169.5 125.5 168.5Z" fill={C.olive} opacity="0.75" />
        <path d="M123.5 161.8Q123.5 161 124.5 161L169 160.5V164.5L125 165Q123.5 165 123.5 163.8Z" fill="#E9E2D2" />
        <path d="M125 161.2L169 160.7" {...line} stroke="#FFFFFF" strokeWidth="0.9" />
        <path d="M131 160.8L160 160.5" {...line} stroke="#5C665F" strokeWidth="1.1" />
        <path d="M166 163L181 124Q182 122.5 183.5 122.8L186 123.3Q187.5 123.8 187 125.2L172 164.5Z" fill="#E9E2D2" />
        <path d="M170 164L185 124.5L187 125.2L172 164.5Z" fill="#B9AD92" />
        <circle cx="180.3" cy="143.5" r="1.7" fill="#8D836C" />
        <path d="M166.7 160.5L180.7 125.2" stroke={night ? '#F6FFE9' : '#D7EBC8'} strokeWidth="2.2" strokeLinecap="round" />

        {/* Cabeça */}
        <g ref={head}>
          <path d="M92 90L93 112Q104 118 112.5 109L112.5 92Z" fill={SKIN_FAR} />
          <path d="M93 107Q103 113.5 112.5 105.5L112.5 109Q104 118 93 112Z" fill="#5F351D" opacity="0.55" />
          <path d="M100 62H118Q121 68 121.5 73Q124 79 127.5 82.5Q128 85 123.8 85.8Q125.4 88 123.8 89.8Q125 91.6 123 93.2Q123.6 99.5 118 101.2Q108 102 101 94Z" fill={fill('skin')} />
          <path d="M104 95Q110 101.5 118 101.2Q122.5 100 123 95Q114 98.5 104 95Z" fill={SKIN_FAR} opacity="0.75" />
          <path d="M112 84Q117 90 114 96Q108 96 105 91Z" fill={SKIN_FAR} opacity="0.35" />
          <circle cx="118.2" cy="96.8" r="1.2" fill="#2E170C" />

          {/* Cabelo: o contraluz por trás, a massa, e os cachos um a um */}
          <g opacity={rimOpacity}>
            {CURLS.filter((k) => k.y < 74).map((k, i) => <circle key={i} cx={k.x - 0.5} cy={k.y - 1} r={k.r + 0.3} fill={rim} />)}
          </g>
          <ellipse cx={HAIR_X} cy={HAIR_Y} rx="25" ry="24.5" fill={fill('hair')} />
          {CURLS.map((k, i) => <circle key={i} cx={k.x} cy={k.y} r={k.r} fill={fill('hair')} />)}
          <path d="M112 49Q121 54 119.5 63Q116 68 111 66ZM108 73Q113 84 107 94Q97 100 87 93Z" fill={HAIR} />
          <g {...line} strokeWidth="1.25">
            {RINGLETS.map((k, i) => <path key={i} d={RINGLET} stroke={k.tone} transform={`translate(${n(k.x)} ${n(k.y)}) rotate(${k.turn.toFixed(0)}) scale(${k.size.toFixed(2)})`} />)}
          </g>
          {/* Cachos soltos na testa e na nuca */}
          <path d="M115 60Q120.5 61.5 119 66Q116.5 68.5 115.5 65.5M83 91Q80 96 84 98Q87.5 98 86.5 95M104 94Q104.5 99 100.5 99.5" {...line} stroke={HAIR} strokeWidth="2.2" />

          {/* Óculos vistos de lado: uma lente fina e a haste */}
          <path d="M119.5 74.5L106 73" {...line} stroke="#0A0A0A" strokeWidth="1.9" />
          <ellipse cx="121" cy="76.5" rx="2.9" ry="5.6" fill="#F4FFF0" fillOpacity="0.4" stroke="#0A0A0A" strokeWidth="1.8" transform="rotate(-6 121 76.5)" />
          <path d="M120.3 73.5L119.8 77" {...line} stroke="#FFFFFF" strokeWidth="0.9" opacity="0.9" />
          {night && <path d="M121.5 69Q124 79 127.5 82.5M123.8 89.8Q125 91.6 123 93.2Q123.6 99 119 101" {...line} stroke="#EAF7D2" strokeWidth="1.3" opacity="0.7" />}
        </g>

        {/* Luz da tela */}
        {!bust && <path ref={light} d="M180 125L167 160L116 142L112 62Z" fill={fill('l')} />}

        {/* Braço do café */}
        <g ref={armRef}>
          <path data-part="upper" d={START.upper} fill={SKIN} />
          <path data-part="forearm" d={START.forearm} fill={SKIN} />
          <path data-part="shade" d={START.shade} fill={SKIN_FAR} opacity="0.55" />
          <path data-part="sleeve" d={START.sleeve} fill="#26322B" />
          <path data-part="sleeveShade" d={START.sleeveShade} fill="#0B110D" opacity="0.4" />
          <path data-part="cuff" d={START.cuff} fill="none" stroke="#55675C" strokeWidth="1.1" />
        </g>
        <g ref={mug} transform={`translate(${REST[0]} ${REST[1]})`}>
          <path d="M8 -4Q15 -5 14.5 1Q14 6 7.5 5" {...line} stroke={C.orangeDark} strokeWidth="2.6" />
          <path d="M-8 -9H8.5L7 8.5Q0 11 -6.5 8.5Z" fill={fill('mug')} />
          <path d="M-5.8 -6L-5 6.5" {...line} stroke="#FFC29A" strokeWidth="1.2" opacity="0.7" />
          <ellipse cy="-9" rx="8.2" ry="2.2" fill="#3B2012" stroke="#F57A3A" strokeWidth="1.3" />
          {/* Dorso da mão e quatro dedos em volta da caneca */}
          <path d="M-9.5 -3Q-6 -6.5 -2 -5L-1 7.5Q-6 10 -9.5 5.5Z" fill={SKIN} />
          <path d="M-5 -3.6H2.6M-5 -0.2H3.8M-5 3.2H3.4M-4.5 6.4H2.2" {...line} stroke={SKIN_FAR} strokeWidth="3.5" />
          <path d="M-5 -4H2.4M-5 -0.6H3.6M-5 2.8H3.2M-4.5 6H2" {...line} stroke={SKIN} strokeWidth="2.7" />
          <path d="M-7 -4.5Q-5.5 -8 -2.5 -7.8" {...line} stroke={SKIN_LIT} strokeWidth="2.8" />
          <g ref={steam} {...line} stroke={C.paper} strokeWidth="1.6"><path /><path /></g>
        </g>
      </g>

      {/* Capim na frente */}
      {!bust && Array.from({ length: 58 }, (_, i) => {
        const x = 54 + i * 2.95
        const h = 5 + noise(i + 5) * 10
        const y = 203 + noise(i) * 7
        const lean = noise(i + 90) * 8 - 4
        return (
          <path
            key={i}
            d={`M${n(x - 0.9)} ${n(y)}Q${n(x + lean * 0.3 - 0.4)} ${n(y - h * 0.6)} ${n(x + lean)} ${n(y - h)}Q${n(x + lean * 0.3 + 0.9)} ${n(y - h * 0.5)} ${n(x + 0.9)} ${n(y)}Z`}
            fill={(night ? ['#0F5A32', '#0B4726', '#1D734F'] : ['#4E7F42', '#6B9A50', '#3D6B3B', '#86AE5C'])[i % (night ? 3 : 4)]}
          />
        )
      })}
    </svg>
  )
}
