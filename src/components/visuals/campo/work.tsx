import { useRef } from 'react'
import { C, noise, oval, slab, useLoop } from './base'
import type { SceneProps } from './base'
import { Cut, Lift, Person, Scene } from './kit'

/* As três cenas de Experiência. */

/* ---------- MRV: o funil é uma cratera em degraus ---------- */

const CX = 312
const TERRACES = [262, 208, 156, 108, 66]
const DROP = 23
const rimY = (k: number) => 322 + k * DROP
const TERRACE_FLOORS = [C.g1, '#33724F', '#246443', '#175638', C.forest]
const LEADS = Array.from({ length: 46 }, (_, i) => ({
  offset: i / 46,
  lane: noise(i) * 0.5 + 0.25,
  /* Até onde este lead desce antes de sair do funil */
  stop: i % 6 === 0 ? 1.1 : i % 3 === 0 ? 0.15 + noise(i + 90) * 0.3 : 0.52 + noise(i + 90) * 0.06,
}))
/* No meio da descida a fila anda devagar: é o gargalo. */
const NARROW = 0.46
const queue = (u: number) => u - 0.125 * Math.sin(2 * Math.PI * (u - NARROW))

function leadAt(u: number, lane: number): [number, number] {
  const k = Math.min(3.999, u * 4)
  const level = Math.floor(k)
  const f = k - level
  const go = Math.max(0, (f - 0.72) / 0.28)
  const mid = (n: number) => TERRACES[n] - (TERRACES[n] - (TERRACES[n + 1] ?? 20)) * lane
  const next = Math.min(level + 1, 3)
  const r = mid(level) + (mid(next) - mid(level)) * go
  const y0 = rimY(level + 1) + (rimY(next + 1) - rimY(level + 1)) * go
  const a = -2.5 + u * 9.2
  return [CX + Math.cos(a) * r, y0 + Math.sin(a) * r * 0.6]
}

const [flagX, flagY] = leadAt(NARROW, 0.5)

export function FunnelCrater({ live }: SceneProps) {
  const dots = useRef<(SVGGElement | null)[]>([])
  useLoop(live, 6, (t) => {
    LEADS.forEach((lead, i) => {
      const el = dots.current[i]
      if (!el) return
      const raw = (lead.offset + t / 26) % 1
      const u = queue(raw)
      const [x, y] = leadAt(u, lead.lane)
      const gone = Math.min(1, Math.max(0, (lead.stop - u) / 0.05)) * Math.min(1, raw / 0.03) * Math.min(1, (1 - raw) / 0.03)
      el.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`)
      el.setAttribute('opacity', gone.toFixed(2))
    })
  })
  return (
    <Scene
      ground={C.g2}
      label="Ilustração: um funil cavado no campo como uma cratera em degraus. Pontos claros descem em espiral, vários ficam pelo caminho e uma bandeira laranja marca o degrau onde a fila aperta."
      still={(id) => (
        <>
          {TERRACES.map((r, k) => (
            <Cut key={r} id={id} name={`t${k}`} shape={{ d: oval(CX, rimY(k), r) }} depth={DROP} wall={k < 2 ? '#2C7F58' : C.wall} floor={TERRACE_FLOORS[k]} />
          ))}
        </>
      )}
    >
      {LEADS.map((lead, i) => (
        <g key={i} ref={(el) => { dots.current[i] = el }} data-lead={lead.offset}>
          <ellipse cx="4" cy="2.6" rx="6.5" ry="3" fill={C.night} opacity="0.4" />
          <circle r="4.8" cy="-2" fill={C.paper} />
        </g>
      ))}
      <g transform={`translate(${flagX} ${flagY})`}>
        <path d="M0 0L34 14" stroke={C.night} strokeWidth="4" opacity="0.4" strokeLinecap="round" />
        <path d="M0 0V-54" stroke={C.paper} strokeWidth="3" strokeLinecap="round" />
        <path d="M1 -54L32 -45L1 -34Z" fill={C.orange} />
      </g>
      <Person x={92} y={470} s={1.25} shirt={C.paper} pants={C.forest} skin={0} pose="point" />
      <Person x={528} y={196} s={1.1} shirt={C.forest} pants={C.night} skin={1} flip />
    </Scene>
  )
}

/* ---------- Accord: a água corre sozinha, e quem carregava balde descansa ---------- */

const BRANCHES = [
  'M112 214C120 288 190 300 250 330S330 372 352 392',
  'M300 196C292 250 330 300 336 340S346 380 352 392',
  'M486 220C478 292 420 316 390 346S360 380 352 392',
]
const MAIN = 'M352 392C366 430 398 442 420 470'
const CHANNELS = `${BRANCHES.join('')}${MAIN}`
const SPRINGS: [number, number, number][] = [[112, 200, 50], [300, 182, 42], [486, 206, 54]]
const BASIN = slab(330, 462, 218, 104, 22)

export function SelfRunningChannels({ live }: SceneProps) {
  const flows = useRef<(SVGPathElement | null)[]>([])
  const rings = useRef<(SVGEllipseElement | null)[]>([])
  useLoop(live, 2, (t) => {
    flows.current.forEach((el, i) => el?.setAttribute('stroke-dashoffset', (-t * (34 + (i % 3) * 5)).toFixed(1)))
    rings.current.forEach((el, i) => {
      if (!el) return
      const p = (t * 0.32 + i / 3) % 1
      el.setAttribute('rx', (8 + p * 74).toFixed(1))
      el.setAttribute('ry', (4 + p * 32).toFixed(1))
      el.setAttribute('opacity', ((1 - p) * 0.75).toFixed(2))
    })
  })
  return (
    <Scene
      ground={C.g3}
      label="Ilustração: três nascentes correm por canais que se juntam e enchem sozinhos um tanque. Ao lado, os baldes estão largados no chão e uma pessoa descansa numa cadeira laranja."
      still={(id) => (
        <>
          <Cut
            id={id}
            name="ch"
            shape={[{ d: CHANNELS, w: 38 }, ...SPRINGS.map(([x, y, r]) => ({ d: oval(x, y, r) })), { d: BASIN }]}
            depth={18}
            floor={C.water}
          />
          {/* Os baldes que ninguém carrega mais */}
          {([[92, 432, 0], [132, 452, 1], [66, 470, 0]] as const).map(([x, y, tipped]) => (
            <g key={x} transform={`translate(${x} ${y}) rotate(${tipped ? 78 : 0})`}>
              <path d={tipped ? 'M0 0L-24 -34L-10 -30Z' : 'M-8 2L10 3L42 18L30 20Z'} fill={C.night} opacity="0.3" />
              <path d="M-12 -18L-8 3Q0 7 8 3L12 -18Z" fill={C.sand} />
              <path d="M2 5Q6 5 8 3L12 -18H4Z" fill={C.olive} opacity="0.45" />
              <ellipse cy="-18" rx="12" ry="5" fill={C.forest} stroke={C.paper} strokeWidth="1.8" />
              <path d="M-12 -18Q0 -36 12 -18" fill="none" stroke={C.night} strokeWidth="1.6" />
            </g>
          ))}
        </>
      )}
    >
      {[...BRANCHES, MAIN].map((d, i) => (
        <path
          key={d}
          ref={(el) => { flows.current[i] = el }}
          d={d}
          transform="translate(0 13)"
          fill="none"
          stroke={C.sprout}
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeDasharray="20 30 7 26"
          opacity="0.85"
        />
      ))}
      <clipPath id="accord-basin"><path d={slab(332, 480, 214, 84, 20)} /></clipPath>
      <g clipPath="url(#accord-basin)" fill="none" stroke={C.sprout} strokeWidth="2">
        {[0, 1, 2].map((i) => <ellipse key={i} ref={(el) => { rings.current[i] = el }} cx="424" cy="506" />)}
      </g>
      {/* Cadeira laranja e quem ganhou o tempo de volta */}
      <g transform="translate(214 500) scale(1.45)">
        <path d="M-14 4L16 4L64 24L30 25Z" fill={C.night} opacity="0.32" />
        <path d="M-13 -34L-9 -8M-9 -8H11M-9 -8L-13 4M11 -8L14 4" stroke={C.orangeDark} strokeWidth="3" strokeLinecap="round" />
        <path d="M-16 -36L-8 -37L-4 -10L-11 -9Z" fill={C.orange} />
        <path d="M-11 -11L12 -11L13 -7L-9 -6Z" fill={C.orange} />
      </g>
      <Person x={212} y={504} s={1.45} shirt={C.paper} pants={C.forest} skin={2} pose="sit" />
    </Scene>
  )
}

/* ---------- Stronghold: 12 mostradores no chão ---------- */

const DIALS = Array.from({ length: 12 }, (_, i) => ({
  x: 92 + (i % 4) * 138 + (Math.floor(i / 4) % 2 ? 12 : -4),
  y: 246 + Math.floor(i / 4) * 124,
  aim: -150 + noise(i + 7) * 120,
  sway: 5 + noise(i + 31) * 9,
  pace: 0.5 + noise(i + 53) * 0.6,
}))
const WATCHED = 6

export function TwelveDials({ live }: SceneProps) {
  const needles = useRef<(SVGGElement | null)[]>([])
  useLoop(live, 1, (t) => {
    DIALS.forEach((d, i) => {
      const a = ((d.aim + Math.sin(t * d.pace * 2 + i) * d.sway + Math.sin(t * d.pace * 5.3) * 2) * Math.PI) / 180
      const el = needles.current[i]
      if (!el) return
      const [x, y] = [Math.cos(a) * 40, Math.sin(a) * 25]
      el.firstElementChild?.setAttribute('d', `M0 0L${(x + 5).toFixed(1)} ${(y + 6).toFixed(1)}`)
      el.lastElementChild?.setAttribute('d', `M0 0L${x.toFixed(1)} ${y.toFixed(1)}`)
    })
  })
  return (
    <Scene
      ground={C.g1}
      label="Ilustração: doze mostradores redondos apoiados no campo, em três fileiras de quatro, com ponteiros que oscilam. Uma pessoa com prancheta caminha entre eles e um dos ponteiros é laranja."
      still={() => (
        <>
          {DIALS.map((d, i) => (
            <g key={i}>
              <Lift shape={{ d: oval(d.x, d.y, 55, 35) }} h={11} top={C.paper} side={C.olive} shadow={2.2} />
              <path d={oval(d.x, d.y - 11, 46, 28.5)} fill="none" stroke={C.g3} strokeWidth="1.6" />
              {Array.from({ length: 7 }, (_, k) => {
                const a = Math.PI + (k * Math.PI) / 6
                const [c, s] = [Math.cos(a), Math.sin(a)]
                return <path key={k} d={`M${d.x + c * 46} ${d.y - 11 + s * 28.5}L${d.x + c * 38} ${d.y - 11 + s * 23.5}`} stroke={C.forest} strokeWidth="2.2" />
              })}
            </g>
          ))}
        </>
      )}
    >
      {DIALS.map((d, i) => (
        <g key={i} transform={`translate(${d.x} ${d.y - 7})`}>
          <g ref={(el) => { needles.current[i] = el }} fill="none" strokeLinecap="round">
            <path stroke={C.night} strokeWidth="3" opacity="0.22" />
            <path stroke={i === WATCHED ? C.orange : C.forest} strokeWidth={i === WATCHED ? 5 : 3.4} />
          </g>
          <circle r="5" fill={i === WATCHED ? C.orange : C.forest} />
        </g>
      ))}
      <Person x={318} y={442} s={1.25} shirt={C.paper} pants={C.forest} skin={3} pose="walk" flip>
        <path d="M9 -33L20 -31L18 -19L7 -21Z" fill={C.cream} stroke={C.night} strokeWidth="1" />
      </Person>
      <Person x={566} y={196} s={1} shirt={C.forest} skin={1} flip />
    </Scene>
  )
}
