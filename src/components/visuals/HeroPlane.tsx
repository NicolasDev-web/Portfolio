import { useCallback, useEffect, useRef, useState } from 'react'
import type { CSSProperties, MouseEvent, PointerEvent } from 'react'
import { useLenis } from 'lenis/react'
import type { Lang } from '@/content/cv'
import { navigate, opensElsewhere } from '@/lib/navigate'
import { ITEMS, LANES, LINKS, MONTH_COUNT, TICKS, monthLabel } from './data/heroGraph'
import { groundY, laneX, monthDepth, project, projectGround, shadowOf, sunAt, unproject } from './hero3d/field'
import type { FieldLayout, FieldState } from './hero3d/field'
import { CROUCHING, FIGURE_BOX, FIGURE_SCALE, FIGURE_SPOTS, STANDING } from './hero3d/figures'

interface HeroPlaneProps {
  state: FieldState
  layout: FieldLayout
  lang: Lang
  /** A cena 3D já desenha estacas e riscos; aqui ficam rótulos e ponteiro. */
  scene: boolean
}

/* ============================================================
   HERO PLANE — o grafo plantado no campo.

   Um eixo é o tempo (do horizonte até quem olha), o outro são três
   faixas. A interação é a de sempre: cruz tracejada com coordenada,
   estacas que se inclinam para o cursor e linhas até as três mais
   próximas. O pé da estaca não sai do lugar, porque ele é o dado.

   Sem WebGL este componente desenha tudo em SVG. Com WebGL, o SVG some
   e sobram os rótulos e o ponteiro, que alimenta a cena.
   ============================================================ */

/** A cena 3D aparece em --dur-reveal e o desenho some logo depois (hero.css). */
const HANDOVER_MS = 1100

const pt = ([x, y]: [number, number]) => `${x.toFixed(1)} ${y.toFixed(1)}`

const line = (l: FieldLayout, a: { x: number; d: number }, b: { x: number; d: number }) =>
  `M${pt(projectGround(l, a.x, a.d))}L${pt(projectGround(l, b.x, b.d))}`

/** Uma faixa de mês, atravessando a tela. */
function monthBand(l: FieldLayout, month: number) {
  const at = (sx: number, d: number) => projectGround(l, ((sx - l.w / 2) * d) / l.f, d)
  const a = monthDepth(l, month)
  const b = monthDepth(l, month + 1)
  const xs = [0, 0.25, 0.5, 0.75, 1].map((t) => t * l.w)
  return `M${xs.map((x) => pt(at(x, a))).join('L')}L${[...xs].reverse().map((x) => pt(at(x, b))).join('L')}Z`
}

function Person({ layout: l, spot, figure }: {
  layout: FieldLayout
  spot: { lane: number; month: number }
  figure: typeof STANDING
}) {
  const d = monthDepth(l, spot.month)
  const [x, y] = projectGround(l, laneX(l, spot.lane), d)
  const k = (l.pole * FIGURE_SCALE * l.f) / d / FIGURE_BOX.foot
  return (
    <g transform={`translate(${x - (FIGURE_BOX.w / 2) * k} ${y - FIGURE_BOX.foot * k}) scale(${k})`}>
      {figure.parts.map((p) => <path key={p.d} d={p.d} fill={p.fill} />)}
    </g>
  )
}

function handOf(l: FieldLayout, spot: { lane: number; month: number }, hand: [number, number]) {
  const d = monthDepth(l, spot.month)
  const unit = (l.pole * FIGURE_SCALE) / FIGURE_BOX.foot
  const x = laneX(l, spot.lane)
  return project(l, x + (hand[0] - FIGURE_BOX.w / 2) * unit, groundY(l, x, d) + (FIGURE_BOX.foot - hand[1]) * unit, d)
}

export function HeroPlane({ state, layout, lang, scene }: HeroPlaneProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const svgRef = useRef<SVGSVGElement>(null)
  const labels = useRef<(HTMLAnchorElement | null)[]>([])
  const coordRef = useRef<HTMLSpanElement>(null)
  const hideTimer = useRef<number | null>(null)
  const lenis = useLenis()

  /* O desenho só sai depois que a cena apareceu por inteiro: estacas e
     riscos nunca faltam no meio da troca. Se a cena cair, ele volta. */
  const [replaced, setReplaced] = useState(false)
  useEffect(() => {
    if (!scene) return
    const timer = window.setTimeout(() => setReplaced(true), HANDOVER_MS)
    return () => {
      window.clearTimeout(timer)
      setReplaced(false)
    }
  }, [scene])
  const drawn = !scene || !replaced

  /* Escreve no DOM sem passar pelo React: roda a cada quadro. */
  const paint = useCallback(() => {
    const l = state.layout
    ITEMS.forEach((_, i) => {
      const s = state.stake(i)
      const label = labels.current[i]
      if (label) {
        label.style.transform = `translate3d(${s.hx.toFixed(1)}px, ${(s.hy - 9 * s.scale ** 0.5).toFixed(1)}px, 0)`
        label.toggleAttribute('data-active', i === state.active)
      }
    })
    const c = state.cursor
    const coord = coordRef.current
    if (coord) {
      coord.style.opacity = String(state.on)
      if (state.on > 0) {
        const text = state.coordinate(lang)
        if (coord.textContent !== text) coord.textContent = text
        const left = c.x > l.w - 190
        coord.style.transform = `translate3d(${(c.x + (left ? -14 : 14)).toFixed(1)}px, ${(c.y + 12).toFixed(1)}px, 0)${left ? ' translateX(-100%)' : ''}`
      }
    }

    const svg = svgRef.current
    if (!svg) return
    const sun = sunAt(l, state.scroll)
    svg.querySelectorAll<SVGGElement>('[data-stake]').forEach((g, i) => {
      const s = state.stake(i)
      const spot = l.spots[i]
      const tip = shadowOf(l, sun, spot.x + (state.heads[i].x * spot.d) / l.f, groundY(l, spot.x, spot.d) + l.pole, spot.d)
      const [tx, ty] = projectGround(l, tip.x, tip.d)
      const [shade, drop, rod, ball] = g.children
      shade.setAttribute('d', `M${s.bx} ${s.by}L${tx} ${ty}`)
      drop.setAttribute('cx', String(tx))
      drop.setAttribute('cy', String(ty))
      rod.setAttribute('d', `M${s.bx} ${s.by}L${s.hx} ${s.hy}`)
      ball.setAttribute('cx', String(s.hx))
      ball.setAttribute('cy', String(s.hy))
      g.toggleAttribute('data-active', i === state.active)
    })
    svg.querySelectorAll('[data-link]').forEach((p, i) => {
      const k = LINKS[i]
      p.toggleAttribute('data-active', k.a === state.active || k.b === state.active)
    })
    const cross = svg.querySelector('[data-cross]')
    if (!cross) return
    cross.setAttribute('opacity', String(state.on))
    if (state.on === 0) return
    const g = unproject(l, c.x, c.y)
    const half = ((l.w / 2) * g.d) / l.f
    const across = [-1, -0.5, 0, 0.5, 1].map((t) => pt(projectGround(l, t * half, g.d))).join('L')
    const [axes, near, ring] = cross.children
    axes.setAttribute('d', `M${across}${line(l, { x: g.x, d: l.D }, { x: g.x, d: unproject(l, c.x, l.h - 40).d })}`)
    near.setAttribute('d', state.nearest.map((i) => `M${c.x} ${c.y}L${pt(projectGround(l, l.spots[i].x, l.spots[i].d))}`).join(''))
    ring.setAttribute('cx', String(c.x))
    ring.setAttribute('cy', String(c.y))
  }, [state, lang])

  useEffect(() => {
    let raf = 0
    const tick = (now: number) => {
      raf = 0
      const more = state.step(now / 1000)
      paint()
      if (more) wake()
    }
    const wake = () => {
      if (!raf) raf = requestAnimationFrame(tick)
    }
    const unlisten = state.listen(wake)
    return () => {
      unlisten()
      cancelAnimationFrame(raf)
    }
  }, [state, paint])

  /* Tamanho novo ou volta ao 2D: tudo no lugar antes de o quadro sair. */
  useEffect(() => {
    state.setLayout(layout)
    paint()
  }, [state, layout, drawn, paint])

  useEffect(() => () => {
    if (hideTimer.current !== null) window.clearTimeout(hideTimer.current)
  }, [])

  /* No toque não existe "hover": a cruz aparece onde o dedo encosta,
     segue o arrasto horizontal e fica um instante depois de soltar.
     `touch-action: pan-y` mantém a rolagem vertical da página. */
  const track = (e: PointerEvent) => {
    const box = rootRef.current?.parentElement?.getBoundingClientRect()
    if (!box) return
    if (hideTimer.current !== null) window.clearTimeout(hideTimer.current)
    state.point(e.clientX - box.left, e.clientY - box.top)
  }
  const leave = (e: PointerEvent) => {
    if (hideTimer.current !== null) window.clearTimeout(hideTimer.current)
    if (e.pointerType === 'mouse') state.leave()
    else hideTimer.current = window.setTimeout(() => state.leave(), 2200)
  }

  const go = (i: number, e: MouseEvent) => {
    if (opensElsewhere(e)) return
    const lane = LANES.find((n) => n.id === ITEMS[i].lane)
    if (lane && navigate(lane.href, lenis)) e.preventDefault()
  }
  /* Com o mouse, clicar perto de uma estaca basta. No toque só o rótulo
     leva à seção: o toque no campo serve para ler a coordenada. */
  const clickField = (e: MouseEvent<HTMLDivElement>) => {
    if ((e.target as Element).closest('a')) return
    if ((e.nativeEvent as globalThis.PointerEvent).pointerType !== 'mouse') return
    const box = rootRef.current?.parentElement?.getBoundingClientRect()
    const i = box ? state.hit(e.clientX - box.left, e.clientY - box.top) : -1
    if (i >= 0) go(i, e)
  }

  const l = layout
  return (
    <div ref={rootRef} className="hero-plane">
      {drawn && (
        <svg ref={svgRef} className="hero-marks" viewBox={`0 0 ${l.w} ${l.h}`} width={l.w} height={l.h} aria-hidden="true">
          {Array.from({ length: Math.ceil(MONTH_COUNT / 2) }, (_, i) => (
            <path key={i} className="hero-band" d={monthBand(l, i * 2)} />
          ))}
          {[0, LANES[0].to, LANES[1].to, 1].map((u) => (
            <path
              key={u}
              className="hero-furrow"
              d={line(l, { x: laneX(l, u), d: l.dStart }, { x: laneX(l, u), d: l.dEnd })}
            />
          ))}
          {LINKS.map((k) => (
            <path key={`${k.a}-${k.b}`} data-link className="hero-link" d={line(l, l.spots[k.a], l.spots[k.b])} />
          ))}
          <Person layout={l} spot={FIGURE_SPOTS.standing} figure={STANDING} />
          <Person layout={l} spot={FIGURE_SPOTS.crouching} figure={CROUCHING} />
          <path
            className="hero-tape"
            d={`M${pt(handOf(l, FIGURE_SPOTS.standing, STANDING.hand))}L${pt(handOf(l, FIGURE_SPOTS.crouching, CROUCHING.hand))}`}
          />
          {ITEMS.map((it) => (
            <g key={it.id} data-stake className="hero-stake">
              <path className="hero-stake__shade" />
              <ellipse className="hero-stake__drop" rx={5} ry={3} />
              <path className="hero-stake__rod" />
              <circle className="hero-stake__ball" r={5} />
            </g>
          ))}
          <g data-cross className="hero-cross" opacity={0}>
            <path strokeDasharray="5 5" opacity={0.8} />
            <path strokeWidth={1.5} />
            <ellipse rx={7} ry={4.5} />
          </g>
        </svg>
      )}

      <div
        className="hero-reach"
        style={{ top: l.horizon - 24 }}
        onPointerMove={track}
        onPointerEnter={track}
        onPointerDown={track}
        onPointerLeave={leave}
        onPointerCancel={leave}
        onClick={clickField}
        aria-hidden="true"
      />

      <div className="hero-axes" aria-hidden="true">
        {TICKS.map((m) => {
          const [x, y] = projectGround(l, laneX(l, 0), monthDepth(l, m + 0.5))
          return (
            <span key={m} className="hero-tick" style={{ left: Math.max(x - 4, l.small ? 82 : 98), top: y }}>
              {monthLabel(m, lang)}
            </span>
          )
        })}
        {LANES.map((lane) => {
          const [x, y] = projectGround(l, laneX(l, (lane.from + lane.to) / 2), l.dEnd)
          return (
            <span key={lane.id} className="hero-lane" style={{ left: x, top: y + (l.small ? 5 : -5) }}>
              {lane.label[lang]}
            </span>
          )
        })}
      </div>

      <ul
        className="hero-labels"
        role="list"
        aria-label={lang === 'en' ? 'Timeline: work, projects and achievements' : 'Linha do tempo: trabalho, projetos e conquistas'}
      >
        {ITEMS.map((it, i) => {
          const lane = LANES.find((n) => n.id === it.lane)!
          const when = monthLabel(it.month, lang)
          const side = l.spots[i].x * l.f / l.spots[i].d / l.w
          return (
            <li key={it.id} style={{ '--i': i } as CSSProperties}>
              <a
                ref={(el) => {
                  labels.current[i] = el
                }}
                href={lane.href}
                className="hero-label"
                data-side={side > 0.3 ? 'right' : side < -0.3 ? 'left' : undefined}
                aria-label={`${it.label}: ${lane.one[lang]}, ${when}`}
                draggable={false}
                onClick={(e) => go(i, e)}
                onPointerMove={track}
                onPointerEnter={track}
                onPointerLeave={leave}
                onFocus={(e) => e.currentTarget.matches(':focus-visible') && state.focus(i)}
                onBlur={() => state.focus(-1)}
              >
                <span className="hero-label__tag">
                  {l.w < 1360 ? it.short : it.label}
                  <span className="hero-label__date">{when}</span>
                </span>
              </a>
            </li>
          )
        })}
      </ul>
      <span ref={coordRef} className="hero-coord" aria-hidden="true" />
    </div>
  )
}
