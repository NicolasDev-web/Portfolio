import { useId } from 'react'
import type { ReactNode } from 'react'
import { C } from './base'
import type { Shape } from './base'

/* Kit das cenas do campo: tudo é visto de cima e um pouco de frente, com a
   luz vindo do alto à esquerda. Duas operações fazem o relevo: `Cut` cava o
   chão e `Lift` levanta uma peça dele. */

const paint = ({ w }: Shape, color: string) =>
  w
    ? { fill: 'none', stroke: color, strokeWidth: w, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const }
    : { fill: color }

/* ---------- cena ---------- */

export function Scene({ ground, sun = 1, label, still, children }: {
  ground: string
  /** Força da luz no canto de cima, onde fica o título */
  sun?: number
  label: string
  /** Peças paradas: passam pelo filtro que irregulariza as bordas */
  still: (id: string) => ReactNode
  children?: ReactNode
}) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, '')
  return (
    <svg className="campo" viewBox="0 0 600 600" preserveAspectRatio="xMidYMid slice" role="img" aria-label={label}>
      <defs>
        <filter id={`${id}-hand`} x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency="0.028" numOctaves="1" seed="4" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="4.5" xChannelSelector="R" yChannelSelector="G" />
        </filter>
        <pattern id={`${id}-hatch`} width="7" height="46" patternUnits="userSpaceOnUse" patternTransform="skewX(-6)">
          <path d="M1 0V30M3.4 9V46M5.6 0V20M5.8 28V46" stroke={C.night} strokeWidth="0.9" opacity="0.38" />
          <path d="M2.2 14V40" stroke={C.sprout} strokeWidth="0.7" opacity="0.35" />
        </pattern>
        <radialGradient id={`${id}-sun`} cx="0.05" cy="-0.1" r="1.5">
          <stop offset="0" stopColor="#FFF3C9" stopOpacity="0.36" />
          <stop offset="0.55" stopColor="#FFF3C9" stopOpacity="0" />
          <stop offset="1" stopColor={C.night} stopOpacity="0.3" />
        </radialGradient>
      </defs>
      <rect width="600" height="600" fill={ground} />
      <rect width="600" height="600" fill={`url(#${id}-sun)`} opacity={sun} />
      <g filter={`url(#${id}-hand)`}>{still(id)}</g>
      {children}
    </svg>
  )
}

/* ---------- relevo ---------- */

/** Cava o contorno: a parede de trás aparece, e o fundo desce `depth`.
 *  Vários contornos viram um buraco só. */
export function Cut({ id, name, shape, depth, wall = C.wall, floor = C.forest, children }: {
  id: string
  name: string
  shape: Shape | Shape[]
  depth: number
  wall?: string
  floor?: string
  children?: ReactNode
}) {
  const mask = `${id}-${name}`
  const all = Array.isArray(shape) ? shape : [shape]
  const draw = (color: string) => all.map((s) => <path key={s.d} d={s.d} {...paint(s, color)} />)
  return (
    <>
      <mask id={mask} maskUnits="userSpaceOnUse" x="-60" y="-60" width="720" height="720">{draw('#fff')}</mask>
      {/* Beirada iluminada do lado de cá */}
      <g opacity="0.4" transform="translate(1.5 2.5)">{draw(C.cream)}</g>
      <g mask={`url(#${mask})`}>
        <rect x="-60" y="-60" width="720" height="720" fill={wall} />
        <rect x="-60" y="-60" width="720" height="720" fill={`url(#${id}-hatch)`} />
        <g opacity="0.45" transform={`translate(0 ${depth - 5})`}>{draw(C.night)}</g>
        <g transform={`translate(0 ${depth})`}>{draw(floor)}</g>
        {children}
      </g>
    </>
  )
}

/** Levanta o contorno `h` do chão, com lateral e sombra comprida. */
export function Lift({ shape, h, top, side, shadow = 1.5 }: {
  shape: Shape
  h: number
  top: string
  side: string
  /** Comprimento da sombra, em alturas */
  shadow?: number
}) {
  const cast = Math.max(2, Math.ceil((h * shadow) / 5))
  const rise = Math.max(1, Math.ceil(h / 2.5))
  return (
    <>
      <g opacity="0.34">
        {Array.from({ length: cast + 1 }, (_, i) => (
          <path key={i} d={shape.d} {...paint(shape, C.night)} transform={`translate(${(i / cast) * h * shadow} ${(i / cast) * h * shadow * 0.42})`} />
        ))}
      </g>
      {Array.from({ length: rise }, (_, i) => (
        <path key={i} d={shape.d} {...paint(shape, side)} transform={`translate(0 ${(-h * i) / rise})`} />
      ))}
      <path d={shape.d} {...paint(shape, top)} transform={`translate(0 ${-h})`} />
    </>
  )
}

/* ---------- gente ---------- */

const SKIN = ['#8A5636', '#C98E62', '#5F3A24', '#E0AE84']

/** Pessoa minúscula. (x, y) é onde pisa; com `flip` olha para a esquerda. */
export function Person({ x, y, s = 1, shirt = C.paper, pants = C.night, skin = 0, flip = false, pose = 'stand', children }: {
  x: number
  y: number
  s?: number
  shirt?: string
  pants?: string
  skin?: number
  flip?: boolean
  pose?: 'stand' | 'walk' | 'point' | 'sit'
  /** O que ela segura, no sistema de coordenadas dela (mão em 13,-27) */
  children?: ReactNode
}) {
  const tone = SKIN[skin % SKIN.length]
  const limb = { fill: 'none', strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const }
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-4 1L4 2L52 21Q60 26 50 26L40 24Z" fill={C.night} opacity="0.34" />
      <g transform={flip ? 'scale(-1 1)' : undefined}>
        {pose === 'sit' ? (
          <path d="M-3 -15L9 -14L10 0" {...limb} stroke={pants} strokeWidth="6" />
        ) : (
          <path d={pose === 'walk' ? 'M-1 -18L-7 -8L-10 0M1 -18L6 -9L8 0' : 'M-2.5 -18L-3.5 0M2.5 -18L3.5 0'} {...limb} stroke={pants} strokeWidth="5" />
        )}
        {pose !== 'sit' && <path d={pose === 'walk' ? 'M-10 0h4M8 0h4' : 'M-3.5 0h4M3.5 0h4'} {...limb} stroke={C.paper} strokeWidth="2.6" />}
        <path d="M-5.5 -35Q0 -39 5.5 -35L6.5 -16Q0 -13 -6.5 -16Z" fill={shirt} />
        <path d="M1 -36Q6 -36 5.5 -35L6.5 -16Q3 -14 1 -14.4Z" fill={C.night} opacity="0.16" />
        <path d="M-5 -33L-8 -25L-6 -18" {...limb} stroke={shirt} strokeWidth="4" />
        <path d={pose === 'point' ? 'M5 -33L13 -31L21 -34' : 'M5 -33L9 -27L13 -27'} {...limb} stroke={shirt} strokeWidth="4" />
        <circle cx={pose === 'point' ? 22.5 : 14.5} cy={pose === 'point' ? -34.5 : -27} r="2.3" fill={tone} />
        <circle cx="0.8" cy="-42" r="5.2" fill={tone} />
        <path d="M-4.8 -40.5Q-6.4 -49 1 -49Q7 -49 6 -43.6Q1 -46.4 -1.4 -43.6Q-1.6 -40 -4.8 -40.5Z" fill="#1B1512" />
        {children}
      </g>
    </g>
  )
}
