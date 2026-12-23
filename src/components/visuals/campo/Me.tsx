import { useId, useRef } from 'react'
import { useInView, useReducedMotion } from 'framer-motion'
import { C, noise, useLoop } from './base'

/* Nicolas no campo, de lado: sentado na grama, notebook nas pernas. Digita,
   leva o café à boca e volta. De perfil e sem feições, como a gente miúda das
   outras cenas; quem o identifica são os cachos, os óculos e a pinta. */

const SKIN = '#A9683F'
const SKIN_FAR = '#87502F'
const HAIR = '#1C1411'
const TEE = '#18201B'
const PANTS = '#DCC79C'
const PANTS_FAR = '#B9A477'

/* Contorno do cabelo: volta irregular de cachos pequenos */
const CURLS = Array.from({ length: 30 }, (_, i) => {
  const a = (i / 30) * Math.PI * 2
  const j = noise(i + 11)
  return { x: 99 + Math.cos(a) * (23.5 + j * 3), y: 69 + Math.sin(a) * (22.5 + j * 3), r: 4 + noise(i + 60) * 2.4 }
}).filter((c) => !(c.x > 112 && c.y > 64))

const SHOULDER: [number, number] = [93, 119]
const ARM = 35
const REST: [number, number] = [121, 149]
const SIP: [number, number] = [135, 95]

const ease = (x: number) => { const p = Math.min(1, Math.max(0, x)); return p * p * (3 - 2 * p) }

/** Cotovelo de um braço de dois segmentos iguais, caído para baixo */
function elbow([hx, hy]: [number, number]): [number, number] {
  const [sx, sy] = SHOULDER
  const d = Math.hypot(hx - sx, hy - sy)
  const out = Math.sqrt(Math.max(0, ARM * ARM - (d / 2) ** 2))
  return [(sx + hx) / 2 - ((hy - sy) / d) * out, (sy + hy) / 2 + ((hx - sx) / d) * out]
}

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
  const upper = useRef<SVGPathElement>(null)
  const sleeve = useRef<SVGPathElement>(null)
  const forearm = useRef<SVGPathElement>(null)
  const mug = useRef<SVGGElement>(null)
  const typing = useRef<SVGPathElement>(null)
  const steam = useRef<SVGGElement>(null)
  const light = useRef<SVGPathElement>(null)

  useLoop(live, 1.2, (t) => {
    const c = t % CYCLE
    const lift = ease((c - 4.6) / 1.5) - ease((c - 8) / 1.5)
    const tip = ease((c - 6) / 0.5) - ease((c - 7.5) / 0.5)
    const n = (v: number) => v.toFixed(1)
    const hx = REST[0] + (SIP[0] - REST[0]) * lift + Math.sin(lift * Math.PI) * 7
    const hy = REST[1] + (SIP[1] - REST[1]) * lift
    const [ex, ey] = elbow([hx, hy])
    const [sx, sy] = SHOULDER
    upper.current?.setAttribute('d', `M${sx} ${sy}L${n(ex)} ${n(ey)}`)
    sleeve.current?.setAttribute('d', `M${sx} ${sy}L${n(sx + (ex - sx) * 0.55)} ${n(sy + (ey - sy) * 0.55)}`)
    forearm.current?.setAttribute('d', `M${n(ex)} ${n(ey)}L${n(hx)} ${n(hy)}`)
    mug.current?.setAttribute('transform', `translate(${n(hx)} ${n(hy)}) rotate(${n(-tip * 32)})`)
    head.current?.setAttribute('transform', `rotate(${n(4 * (1 - lift) - tip * 7 + Math.sin(t * 1.1) * 0.6)} 100 102)`)
    const tap = (1 - lift * 0.6) * Math.abs(Math.sin(t * 8.5)) * 1.8
    typing.current?.setAttribute('d', `M99 121L112 149L${n(141 + Math.sin(t * 3) * 1.5)} ${n(158 - tap)}`)
    steam.current?.querySelectorAll('path').forEach((p, i) => {
      const u = (t * 0.4 + i / 2) % 1
      p.setAttribute('d', `M${-2 + i * 5} ${n(-13 - u * 11)}q${n(3 + Math.sin(t * 2 + i * 2) * 2)} -4 0 -8t0 -7`)
      p.setAttribute('opacity', (Math.sin(u * Math.PI) * 0.75 * (1 - lift)).toFixed(2))
    })
    light.current?.setAttribute('opacity', (0.9 + Math.sin(t * 5.1) * 0.06 + Math.sin(t * 8.3) * 0.04).toFixed(2))
  })

  const line = { fill: 'none', strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const }
  return (
    <svg ref={root} className={className} style={{ overflow: bust ? 'hidden' : 'visible' }} viewBox={bust ? '53 39 106 106' : '0 0 260 220'} role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      <defs>
        <linearGradient id={`${id}-l`} x1="1" y1="0.6" x2="0" y2="0.3">
          <stop offset="0" stopColor="#F3FFE2" stopOpacity={night ? 0.55 : 0.22} />
          <stop offset="1" stopColor="#F3FFE2" stopOpacity="0" />
        </linearGradient>
        <filter id={`${id}-h`} x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency="0.05" numOctaves="1" seed="7" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="2.4" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </defs>

      {/* Sombra: sempre para baixo e para a direita, como tudo na página */}
      {!bust && <path d="M62 196Q70 186 108 190L222 191Q268 206 300 224Q250 234 178 222L84 206Q60 204 62 196Z" fill={night ? '#02150B' : C.night} opacity={night ? 0.75 : 0.36} />}

      <g transform={flip ? 'translate(268 0) scale(-1 1)' : undefined}>
        <g filter={`url(#${id}-h)`}>
          {/* Perna de trás, cruzada por baixo */}
          <path d="M96 186L152 184L204 195" {...line} stroke={PANTS_FAR} strokeWidth="19" />
          <path d="M202 200Q199 186 207 178Q213 176 215 182L217 199Q210 204 202 200Z" fill={C.sand} />
          <path d="M215 180L218 200" {...line} stroke={C.orangeDark} strokeWidth="3" />
          {/* Perna da frente */}
          <path d="M90 185L150 173L196 189" {...line} stroke={PANTS} strokeWidth="22" />
          <path d="M92 195L150 183L192 198" {...line} stroke="#A08C5F" strokeWidth="3" opacity="0.55" />
          <path d="M143 166L150 171M147 164L154 169" {...line} stroke="#A08C5F" strokeWidth="1.5" opacity="0.8" />
          <path d="M192 197Q188 181 197 171Q205 167 208 174L210 194Q202 202 192 197Z" fill={C.paper} />
          <path d="M208 172L211 195" {...line} stroke={C.orange} strokeWidth="3.4" />
          {/* Costas curvadas, camiseta preta */}
          <path d="M97 103Q82 104 76 121Q68 148 69 176Q69 195 88 196L108 192Q112 172 111 150Q112 124 108 108Z" fill={TEE} />
          <path d="M76 126Q70 150 71 176" {...line} stroke="#57675D" strokeWidth="1.6" />
          <path d="M84 178Q94 184 106 180M80 168Q88 174 98 172" {...line} stroke="#000" strokeWidth="1.5" opacity="0.45" />
        </g>

        {/* Braço que digita, do lado de lá */}
        <path ref={typing} {...line} stroke={SKIN_FAR} strokeWidth="8.5" />

        {/* Notebook de perfil: a tela virada para quem usa */}
        <path d="M124 164L169 163.5L170 168L125 168.5Z" fill={C.olive} />
        <path d="M124 161.5L169 161V165L124 165.5Z" fill={C.paper} />
        <path d="M166 163L181 124L187 125L172 164.5Z" fill={C.paper} />
        <path d="M170 164L185 125L187 125L172 164.5Z" fill={C.sand} />
        <path d="M166.5 161L180.5 125" stroke={night ? '#F6FFE9' : '#D7EBC8'} strokeWidth="2" strokeLinecap="round" />

        {/* Cabeça */}
        <g ref={head}>
          <path d="M94 92L95 112Q104 117 111 109L112 94Z" fill={SKIN_FAR} />
          <path d="M100 62H118Q121 68 121.5 73Q124 79 127.5 82.5Q128 85 123.8 85.8Q125.4 88 123.8 89.8Q125 91.6 123 93.2Q123.6 99.5 118 101.2Q108 102 101 94Z" fill={SKIN} />
          <path d="M104 96Q110 102 118 101.2Q122.5 100 123 95Q115 98 104 96Z" fill={SKIN_FAR} opacity="0.7" />
          <circle cx="118.2" cy="96.8" r="1.2" fill="#2E170C" />
          <ellipse cx="99" cy="69" rx="23" ry="22" fill={HAIR} />
          {CURLS.map((k, i) => <circle key={i} cx={k.x} cy={k.y} r={k.r} fill={HAIR} />)}
          <path d="M113 52Q121 56 119 64Q116 68 112 66ZM108 74Q113 84 107 93Q98 98 90 92Z" fill={HAIR} />
          {[[84, 60], [92, 52], [103, 50], [81, 72], [93, 66], [104, 62], [88, 82], [99, 78], [111, 58]].map(([x, y], i) => (
            <path key={i} d={`M${x - 3} ${y + 1}q0 -4.5 3.5 -4.5t3 3.5`} {...line} stroke="#5C4637" strokeWidth="1.1" />
          ))}
          {/* Óculos vistos de lado: uma lente fina e a haste */}
          <path d="M119.5 74.5L106 73" {...line} stroke="#0A0A0A" strokeWidth="1.9" />
          <ellipse cx="121" cy="76.5" rx="2.9" ry="5.6" fill="#F4FFF0" fillOpacity="0.35" stroke="#0A0A0A" strokeWidth="1.8" transform="rotate(-6 121 76.5)" />
          {night && <path d="M121.5 69Q124 79 127.5 82.5M123.8 89.8Q125 91.6 123 93.2Q123.6 99 119 101" {...line} stroke="#EAF7D2" strokeWidth="1.3" opacity="0.7" />}
        </g>

        {/* Luz da tela */}
        {!bust && <path ref={light} d="M180 125L167 160L116 142L112 62Z" fill={`url(#${id}-l)`} />}

        {/* Braço do café */}
        <path ref={upper} {...line} stroke={SKIN} strokeWidth="9.5" />
        <path ref={forearm} {...line} stroke={SKIN} strokeWidth="9" />
        <path ref={sleeve} {...line} stroke="#222C26" strokeWidth="16" />
        <g ref={mug}>
          <path d="M8 -4Q15 -5 14.5 1Q14 6 7.5 5" {...line} stroke={C.orangeDark} strokeWidth="2.6" />
          <path d="M-8 -9H8.5L7 8.5Q0 11 -6.5 8.5Z" fill={C.orange} />
          <path d="M3.5 -9H8.5L7 8.5Q4.5 9.8 2.5 9.9Z" fill={C.orangeDark} opacity="0.65" />
          <ellipse cy="-9" rx="8.2" ry="2.2" fill="#3B2012" stroke={C.orange} strokeWidth="1.3" />
          <path d="M-5 -1.5H3M-4.5 2.5H3M-3.5 6H2.5" {...line} stroke={SKIN} strokeWidth="3.6" />
          <g ref={steam} {...line} stroke={C.paper} strokeWidth="1.6"><path /><path /></g>
        </g>
      </g>

      {/* Capim na frente */}
      {!bust && Array.from({ length: 30 }, (_, i) => {
        const x = 58 + i * 5.4
        const h = 5 + noise(i + 5) * 9
        return (
          <path
            key={i}
            d={`M${x.toFixed(1)} ${(203 + noise(i) * 6).toFixed(1)}q${(noise(i + 70) * 5 - 2.5).toFixed(1)} ${(-h * 0.6).toFixed(1)} ${(noise(i + 90) * 8 - 4).toFixed(1)} ${(-h).toFixed(1)}`}
            {...line}
            stroke={night ? ['#0F5A32', '#0B4726', '#1D734F'][i % 3] : ['#4E7F42', '#6B9A50', '#3D6B3B'][i % 3]}
            strokeWidth="1.7"
          />
        )
      })}
    </svg>
  )
}
