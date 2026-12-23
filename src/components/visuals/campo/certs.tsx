import { useRef } from 'react'
import { C, noise, oval, slab, useLoop } from './base'
import type { SceneProps } from './base'
import { Cut, Lift, Person, Scene } from './kit'

/* Uma cena por certificado: o assunto do curso virado paisagem. */

/* ---------- PMI: o cronograma é uma horta, e a última barra ainda cresce ---------- */

const BARS: [number, number, number][] = [[84, 236, 176], [176, 306, 190], [292, 376, 150]]

export function GanttHedges({ live }: SceneProps) {
  const grow = useRef<SVGGElement>(null)
  useLoop(live, 5, (t) => {
    const p = Math.min(1, ((t % 9) / 5.5))
    const w = 12 + 128 * (1 - Math.pow(1 - p, 2))
    grow.current?.querySelectorAll('path').forEach((el) => el.setAttribute('d', `M384 446H${(384 + w).toFixed(1)}`))
  })
  return (
    <Scene
      ground={C.g1}
      label="Ilustração: barras de um cronograma plantadas como cercas vivas em escada. A última ainda cresce dentro do contorno tracejado, regada por uma pessoa, até um marco laranja."
      still={() => (
        <>
          {[0, 1, 2, 3].map((i) => <path key={i} d={`M40 ${262 + i * 70}H560`} stroke={C.night} strokeWidth="1.6" strokeDasharray="3 9" opacity="0.4" />)}
          {BARS.map(([x, y, w]) => (
            <g key={x}>
              <Lift shape={{ d: `M${x} ${y}H${x + w}`, w: 38 }} h={24} top={C.g3} side="#2C6B45" shadow={1.2} />
              {Array.from({ length: Math.round(w / 11) }, (_, i) => (
                <ellipse key={i} cx={x + i * 11.5} cy={y - 24 + (noise(i + x) - 0.5) * 22} rx="6" ry="4" fill={i % 3 ? C.sprout : C.g2} opacity="0.8" />
              ))}
            </g>
          ))}
          <path d="M384 446H524" stroke={C.paper} strokeWidth="44" strokeLinecap="round" opacity="0.12" />
          <path d="M384 424H524A22 22 0 0 1 524 468H384A22 22 0 0 1 384 424Z" fill="none" stroke={C.paper} strokeWidth="2.4" strokeDasharray="8 8" opacity="0.85" />
        </>
      )}
    >
      <g ref={grow} fill="none" strokeLinecap="round">
        <path stroke={C.night} strokeWidth="38" opacity="0.3" transform="translate(16 7)" />
        {[0, -5, -10, -14].map((y) => <path key={y} stroke="#2C6B45" strokeWidth="38" transform={`translate(0 ${y})`} />)}
        <path stroke={C.sprout} strokeWidth="38" transform="translate(0 -18)" />
      </g>
      <g transform="translate(560 384)">
        <path d="M0 40L26 20L52 34L24 54Z" fill={C.night} opacity="0.3" transform="translate(-6 8)" />
        <path d="M0 -4L22 22L0 48L-22 22Z" fill={C.orangeDark} transform="translate(0 7)" />
        <path d="M0 -4L22 22L0 48L-22 22Z" fill={C.orange} />
      </g>
      <Person x={318} y={492} s={1.35} shirt={C.paper} pants={C.forest} skin={2}>
        <path d="M12 -29H24V-18H12ZM24 -26L33 -32" fill={C.cream} stroke={C.night} strokeWidth="1.2" />
        <path d="M34 -31Q40 -26 41 -14M33 -30Q37 -24 37 -14" fill="none" stroke={C.paper} strokeWidth="1.3" strokeDasharray="2 3" />
      </Person>
    </Scene>
  )
}

/* ---------- AI Fluency: conversa entre dois balões-ilha ---------- */

const BUBBLE_A = 'M80 232Q80 196 116 196H296Q332 196 332 232V306Q332 342 296 342H176L128 384L134 342H116Q80 342 80 306Z'
const BUBBLE_B = 'M300 420Q300 386 334 386H494Q528 386 528 420V484Q528 518 494 518H480L488 556L436 518H334Q300 518 300 484Z'

export function TalkingIslands({ live }: SceneProps) {
  const stones = useRef<(SVGGElement | null)[]>([])
  const walker = useRef<SVGGElement>(null)
  useLoop(live, 0.6, (t) => {
    stones.current.forEach((el, i) => {
      const up = Math.max(0, Math.sin(t * 3.2 - i * 0.75)) * 9
      el?.setAttribute('transform', `translate(0 ${(-up).toFixed(1)})`)
    })
    const x = Math.sin(t * 0.35) * 14
    walker.current?.setAttribute('transform', `translate(${x.toFixed(1)} 0)`)
  })
  return (
    <Scene
      ground={C.water}
      sun={0.35}
      label="Ilustração: duas ilhas em forma de balão de fala ligadas por uma ponte de tábuas. Numa delas há uma pessoa; na outra, três pedras que se mexem como quem está respondendo, uma delas laranja."
      still={() => (
        <>
          {[0, 1, 2, 3, 4, 5, 6].map((i) => (
            <path key={i} d={`M${30 + noise(i) * 480} ${150 + i * 66}q14 -7 28 0t28 0`} fill="none" stroke={C.waterLight} strokeWidth="2" opacity="0.55" />
          ))}
          <Lift shape={{ d: BUBBLE_A }} h={26} top={C.g3} side="#4B6B3E" shadow={0.9} />
          <Lift shape={{ d: BUBBLE_B }} h={26} top={C.sprout} side="#4B6B3E" shadow={0.9} />
          <path d="M268 318L352 392" stroke={C.night} strokeWidth="26" opacity="0.35" transform="translate(12 12)" />
          <path d="M262 296L346 374" stroke={C.olive} strokeWidth="28" transform="translate(0 5)" />
          <path d="M262 296L346 374" stroke={C.sand} strokeWidth="28" />
          <path d="M262 296L346 374" stroke={C.olive} strokeWidth="28" strokeDasharray="1.6 9" />
        </>
      )}
    >
      {[368, 414, 460].map((x, i) => (
        <g key={x}>
          <ellipse cx={x + 7} cy={436} rx="17" ry="8" fill={C.night} opacity="0.3" />
          <g ref={(el) => { stones.current[i] = el }}>
            <circle cx={x} cy={424} r="15" fill={i === 2 ? C.orange : C.paper} />
            <path d={`M${x + 4} 410A15 15 0 0 1 ${x + 4} 438A19 19 0 0 0 ${x + 4} 410Z`} fill={C.night} opacity="0.16" />
          </g>
        </g>
      ))}
      <g ref={walker}><Person x={180} y={282} s={1.5} shirt={C.paper} pants={C.forest} skin={1} pose="point" /></g>
    </Scene>
  )
}

/* ---------- Databricks: o dado se organiza a cada degrau ---------- */

const STEPS: [number, number, number, number][] = [[300, 442, 238, 118], [300, 372, 170, 82], [300, 312, 104, 48]]
const RAW = Array.from({ length: 26 }, (_, i) => {
  const a = 0.15 + (i / 26) * (Math.PI - 0.3)
  return { x: 300 + Math.cos(a) * (190 + noise(i) * 26), y: 424 + Math.sin(a) * (92 + noise(i + 40) * 14), r: noise(i + 80) * 90, k: i % 3 }
})

export function OrderingTerraces({ live }: SceneProps) {
  const movers = useRef<(SVGGElement | null)[]>([])
  useLoop(live, 1.4, (t) => {
    movers.current.forEach((el, i) => {
      const p = (t * 0.13 + i / 5) % 1
      /* Sobe um degrau, segue reto, sobe outro */
      const y = p < 0.4 ? 520 - 118 * (p / 0.4) : p < 0.55 ? 402 : 402 - 104 * ((p - 0.55) / 0.45)
      el?.setAttribute('transform', `translate(300 ${y.toFixed(1)}) rotate(${((1 - Math.min(1, p / 0.4)) * 50).toFixed(1)})`)
      el?.setAttribute('opacity', Math.min(1, p / 0.08, (1 - p) / 0.08).toFixed(2))
    })
  })
  const bit = (k: number) => (k === 0 ? 'M-7 -7H7V7H-7Z' : k === 1 ? 'M0 -8L8 6H-8Z' : oval(0, 0, 7, 7))
  return (
    <Scene
      ground={C.g3}
      label="Ilustração: três patamares redondos empilhados no campo. No de baixo as peças estão espalhadas; no do meio, em fila; no de cima, arrumadas numa grade com uma peça laranja."
      still={() => (
        <>
          {STEPS.map(([x, y, rx, ry], i) => (
            <Lift key={i} shape={{ d: oval(x, y, rx, ry) }} h={34} top={[C.g2, C.g1, C.wall][i]} side={['#2C6B45', '#1C5A3A', C.forest][i]} shadow={i ? 0.7 : 1.3} />
          ))}
          {RAW.map((b, i) => (
            <g key={i} transform={`translate(${b.x} ${b.y}) rotate(${b.r})`}>
              <path d={bit(b.k)} fill={C.night} opacity="0.3" transform="translate(4 4)" />
              <path d={bit(b.k)} fill={i % 4 ? C.cream : C.sand} />
            </g>
          ))}
          {Array.from({ length: 11 }, (_, i) => {
            const a = 0.35 + (i / 10) * (Math.PI - 0.7)
            return <path key={i} d={bit(0)} fill={C.cream} transform={`translate(${300 + Math.cos(a) * 138} ${346 + Math.sin(a) * 63})`} />
          })}
          {Array.from({ length: 12 }, (_, i) => (
            <path key={i} d={bit(0)} fill={i === 6 ? C.orange : C.paper} transform={`translate(${246 + (i % 4) * 36} ${256 + Math.floor(i / 4) * 22}) scale(1.1 .95)`} />
          ))}
        </>
      )}
    >
      {[0, 1, 2, 3, 4].map((i) => (
        <g key={i} ref={(el) => { movers.current[i] = el }}><path d={bit(0)} fill={C.paper} /></g>
      ))}
      <Person x={82} y={520} s={1.35} shirt={C.forest} pants={C.night} skin={0} pose="point" />
    </Scene>
  )
}

/* ---------- Claude Code 101: linhas de código cortadas na grama ---------- */

const CODE: [number, number][] = [[84, 300], [128, 196], [128, 330], [172, 210], [128, 120]]
const LAST: [number, number] = [84, 250]
const rowY = (i: number) => 214 + i * 52

export function CodeMower({ live }: SceneProps) {
  const mower = useRef<SVGGElement>(null)
  const track = useRef<SVGPathElement>(null)
  useLoop(live, 3.2, (t) => {
    const p = Math.min(1, (t % 7) / 5)
    const x = LAST[0] + LAST[1] * (p < 0.5 ? 2 * p * p : 1 - 2 * (1 - p) * (1 - p))
    mower.current?.setAttribute('transform', `translate(${x.toFixed(1)} ${rowY(5)})`)
    track.current?.setAttribute('d', `M${LAST[0]} ${rowY(5)}H${x.toFixed(1)}`)
  })
  return (
    <Scene
      ground={C.g1}
      label="Ilustração: linhas de código com recuos aparecem como faixas aparadas num gramado alto. Um cortador laranja abre a última linha enquanto uma pessoa acompanha."
      still={() => (
        <>
          {Array.from({ length: 330 }, (_, i) => {
            const [x, y] = [noise(i) * 600, 150 + noise(i + 500) * 450]
            return <path key={i} d={`M${x} ${y}q${2 - noise(i + 9) * 4} -7 ${3 - noise(i + 3) * 6} -13`} stroke={i % 3 ? '#2F7350' : C.g3} strokeWidth="1.8" fill="none" opacity="0.55" />
          })}
          {CODE.map(([x, w], i) => (
            <g key={i} fill="none" strokeLinecap="round">
              <path d={`M${x} ${rowY(i)}H${x + w}`} stroke={C.deep} strokeWidth="34" />
              <path d={`M${x} ${rowY(i) + 5}H${x + w}`} stroke={i % 2 ? C.g3 : C.sprout} strokeWidth="25" />
              <path d={`M${x} ${rowY(i) + 5}H${x + w}`} stroke={C.g2} strokeWidth="25" strokeDasharray="1 30" opacity="0.6" />
            </g>
          ))}
        </>
      )}
    >
      <path d={`M${LAST[0]} ${rowY(5)}h1`} ref={track} fill="none" stroke={C.cream} strokeWidth="26" strokeLinecap="round" />
      <g ref={mower}>
        <path d="M-20 10H22L52 26H12Z" fill={C.night} opacity="0.32" />
        <rect x="-24" y="-20" width="48" height="34" rx="11" fill={C.orangeDark} transform="translate(0 6)" />
        <rect x="-24" y="-20" width="48" height="34" rx="11" fill={C.orange} />
        <path d="M-10 -12H8M-10 -4H2" stroke={C.paper} strokeWidth="3" strokeLinecap="round" />
        <circle cx="16" cy="-3" r="3.4" fill={C.night} />
      </g>
      <Person x={506} y={452} s={1.45} shirt={C.paper} pants={C.night} skin={3} flip pose="point" />
    </Scene>
  )
}

/* ---------- Fiocruz: a cruz da saúde é um canteiro, contado muda por muda ---------- */

const CROSS = 'M232 224H368V322H486V446H368V556H232V446H114V322H232Z'
const inCross = (x: number, y: number) => (x > 246 && x < 354 && y > 256 && y < 552) || (x > 128 && x < 472 && y > 354 && y < 442)
const SEEDLINGS = Array.from({ length: 11 * 12 }, (_, i) => ({ x: 146 + (i % 11) * 31, y: 272 + Math.floor(i / 11) * 28 })).filter((p) => inCross(p.x, p.y))

export function HealthPlot({ live }: SceneProps) {
  const plants = useRef<(SVGGElement | null)[]>([])
  useLoop(live, 2.6, (t) => {
    const wave = ((t * 0.2) % 1.35) * 620
    plants.current.forEach((el, i) => {
      const p = SEEDLINGS[i]
      const lift = Math.max(0, 1 - Math.abs(p.x + p.y * 0.35 - 180 - wave) / 60)
      el?.setAttribute('transform', `translate(${p.x} ${(p.y - lift * 6).toFixed(1)}) scale(${(1 + lift * 0.5).toFixed(2)})`)
    })
  })
  return (
    <Scene
      ground={C.g2}
      label="Ilustração: um canteiro em forma de cruz com mudas alinhadas em grade. Uma onda passa por elas como uma contagem; uma muda é laranja. Duas pessoas medem a borda."
      still={(id) => <Cut id={id} name="cross" shape={{ d: CROSS }} depth={26} wall={C.wall} floor={C.forest} />}
    >
      {SEEDLINGS.map((_, i) => (
        <g key={i} ref={(el) => { plants.current[i] = el }}>
          <ellipse cx="4" cy="4" rx="8" ry="3" fill={C.night} opacity="0.5" />
          {i === 24 ? <circle cy="-3" r="7" fill={C.orange} /> : (
            <path d="M0 3Q-10 0 -8 -9Q0 -8 0 3Q0 -9 8 -11Q10 -1 0 3Z" fill={i % 4 ? C.sprout : C.cream} />
          )}
        </g>
      ))}
      <path d="M418 500Q470 514 520 496" fill="none" stroke={C.paper} strokeWidth="2" />
      <Person x={400} y={530} s={1.3} shirt={C.paper} pants={C.forest} skin={2} />
      <Person x={540} y={526} s={1.3} shirt={C.forest} pants={C.night} skin={1} flip />
    </Scene>
  )
}

/* ---------- Full stack: a janela em cima, o banco de dados embaixo ---------- */

export function WindowAndCellar({ live }: SceneProps) {
  const parcels = useRef<(SVGGElement | null)[]>([])
  useLoop(live, 1.2, (t) => {
    parcels.current.forEach((el, i) => {
      const p = (t * 0.16 + i / 3) % 1
      el?.setAttribute('transform', `translate(${402 + (i % 2) * 2} ${(464 - p * 150).toFixed(1)})`)
      el?.setAttribute('opacity', Math.min(1, p / 0.1, (1 - p) / 0.1).toFixed(2))
    })
  })
  return (
    <Scene
      ground={C.g3}
      label="Ilustração: uma janela de navegador deitada na grama abre para um porão. Lá embaixo há um banco de dados em forma de cilindro, e uma escada laranja liga os dois andares."
      still={(id) => (
        <>
          <Lift shape={{ d: slab(76, 196, 448, 340, 26) }} h={12} top={C.paper} side={C.olive} shadow={2} />
          <path d={slab(76, 184, 448, 46, 24)} fill={C.cream} />
          {[106, 128, 150].map((x, i) => <circle key={x} cx={x} cy="207" r="6.5" fill={[C.g1, C.g2, C.g3][i]} />)}
          <path d="M184 207H400" stroke={C.paper} strokeWidth="18" strokeLinecap="round" />
          <Cut id={id} name="cellar" shape={{ d: slab(98, 240, 404, 262, 12) }} depth={84} wall={C.wall} floor={C.forest}>
            <ellipse cx="256" cy="452" rx="92" ry="30" fill={C.night} opacity="0.5" />
            {[0, 1, 2].map((i) => (
              <g key={i} transform={`translate(0 ${-i * 34})`}>
                <path d="M160 412V436A76 25 0 0 0 312 436V412Z" fill={i % 2 ? C.g2 : C.g1} />
                <path d="M264 412V460A76 25 0 0 0 312 436V412Z" fill={C.night} opacity="0.18" />
                <ellipse cx="236" cy="412" rx="76" ry="25" fill={C.sprout} />
                <ellipse cx="236" cy="412" rx="76" ry="25" fill="none" stroke={C.forest} strokeWidth="1.6" />
              </g>
            ))}
          </Cut>
        </>
      )}
    >
      <path d="M384 262L384 470M420 262L420 470M384 290H420M384 320H420M384 350H420M384 380H420M384 410H420M384 440H420" fill="none" stroke={C.orange} strokeWidth="6" strokeLinecap="round" />
      {[0, 1, 2].map((i) => (
        <g key={i} ref={(el) => { parcels.current[i] = el }}>
          <rect x="-10" y="-9" width="20" height="17" rx="3" fill={C.paper} />
          <path d="M3 -9H7A3 3 0 0 1 10 -6V5A3 3 0 0 1 7 8H3Z" fill={C.sand} />
        </g>
      ))}
      <Person x={462} y={254} s={1.4} shirt={C.forest} pants={C.night} skin={0} flip />
    </Scene>
  )
}
