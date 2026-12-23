import { useEffect, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import { useReducedMotion } from 'framer-motion'
import type { ProjectVizProps } from '@/lib/usePhase'
import { BAIRROS } from '../data/fortaleza'
import { NeighborhoodMap } from '../NeighborhoodMap'
import { webglSupported } from '../three/support'
import { FIRST, HOME, OTHERS, QUIZ, createCity } from './city'
import type { Anchor, City, LandmarkId, Theme } from './city'
import { NAMES } from './geo'
import { ANSWER, RAMP } from './paper'
import './neighborhoods3d.css'

/* Bairros de Fortaleza em relevo: a cidade se ergue lote a lote, muda de
   altura e de tom a cada tema e termina respondendo "onde morar". */

/** Tempo de cada tema na sequência automática (ms). */
const DURATIONS = [6200, 5600, 5600, 5600, 8200] as const

const COPY = {
  pt: {
    city: { word: '121 bairros', sub: 'comparados num mapa só, com dados públicos.' },
    metrics: [
      { word: 'Renda', sub: 'Rendimento médio dos responsáveis, Censo 2022.', lo: 'mais baixa', hi: 'mais alta' },
      { word: 'Saneamento', sub: 'Domicílios com esgoto em rede, Censo 2022.', lo: 'menos rede', hi: 'mais rede' },
      { word: 'Segurança', sub: 'Taxa de mortes violentas por área policial, SSPDS 2019–2025.', lo: 'taxa mais alta', hi: 'taxa mais baixa' },
    ],
    band: 'A altura é a faixa, de 1 a 5, não o valor.',
    quiz: {
      word: 'Onde morar',
      sub: 'Perfil de exemplo: renda R$ 6 mil, 2 quartos, transporte essencial.',
      first: 'mais compatível',
      rest: 'os outros 9 da lista',
      note: 'Aqui a altura só separa quem entrou na lista.',
    },
    hintMouse: 'Arraste para girar. Passe o mouse num bairro para ver as faixas.',
    hintTouch: 'Arraste para o lado para girar. Toque num bairro para ver as faixas.',
    themes: 'Tema do mapa',
    landmarks: 'Maquetes',
    castelao: 'Castelão',
    farol: 'Farol do Mucuripe',
    castelaoAt: 'Arena Castelão, no bairro Boa Vista-Castelão.',
    farolAt: 'Farol do Mucuripe, no bairro Cais do Porto.',
    scale: 'Maquete do próprio projeto, na posição real e ampliada: não segue a escala do mapa.',
    loading: 'Carregando a maquete…',
    failed: 'A maquete não carregou. Tente de novo.',
    of: (n: number) => `faixa ${n} de 5`,
    best: '5 é a melhor faixa',
    play: 'Continuar a animação',
    pause: 'Pausar a animação',
    north: 'Voltar à vista inicial, com o norte para cima',
    n: 'N',
    sea: 'Oceano Atlântico',
    aria: 'Maquete dos 121 bairros de Fortaleza vista do alto. Cada bairro é um lote que sobe ou desce conforme a faixa de renda, saneamento ou segurança. No fim, um lote laranja, Conjunto Ceará II, marca o bairro mais compatível com um perfil de exemplo do questionário Onde morar.',
  },
  en: {
    city: { word: '121 neighborhoods', sub: 'compared on a single map, with public data.' },
    metrics: [
      { word: 'Income', sub: 'Average income of heads of household, 2022 Census.', lo: 'lower', hi: 'higher' },
      { word: 'Sanitation', sub: 'Homes connected to the sewer network, 2022 Census.', lo: 'less coverage', hi: 'more coverage' },
      { word: 'Safety', sub: 'Violent death rate by police area, SSPDS 2019–2025.', lo: 'higher rate', hi: 'lower rate' },
    ],
    band: 'Height is the band, 1 to 5, not the value.',
    quiz: {
      word: 'Where to live',
      sub: 'Sample profile: R$ 6k income, 2 bedrooms, transit essential.',
      first: 'best match',
      rest: 'the other 9 on the list',
      note: 'Here height only shows who made the list.',
    },
    hintMouse: 'Drag to rotate. Hover a neighborhood to see its bands.',
    hintTouch: 'Drag sideways to rotate. Tap a neighborhood to see its bands.',
    themes: 'Map theme',
    landmarks: 'Models',
    castelao: 'Castelão',
    farol: 'Mucuripe Lighthouse',
    castelaoAt: 'Castelão Arena, in Boa Vista-Castelão.',
    farolAt: 'Mucuripe Lighthouse, in Cais do Porto.',
    scale: 'A model from the project itself, in its real position but enlarged: not to map scale.',
    loading: 'Loading the model…',
    failed: 'The model did not load. Try again.',
    of: (n: number) => `band ${n} of 5`,
    best: '5 is the best band',
    play: 'Resume animation',
    pause: 'Pause animation',
    north: 'Back to the initial view, north up',
    n: 'N',
    sea: 'Atlantic Ocean',
    aria: 'Model of the 121 neighborhoods of Fortaleza seen from above. Each one is a plot of land that rises or sinks with its income, sanitation or safety band. At the end, one orange plot, Conjunto Ceará II, marks the best match for a sample profile from the Where to live quiz.',
  },
} as const

/** Mesmo corte do @container em neighborhoods3d.css. */
const NARROW = 680

const LEVELS = new Map(BAIRROS.map((b) => [b[0], [b[3], b[4], b[5]] as const]))

const pin = (el: HTMLElement | null, at: Anchor | null, half: number, width: number) => {
  if (!el || !at) return
  el.style.transform = `translate(${at.x.toFixed(1)}px, ${at.y.toFixed(1)}px)`
  /* A haste fica no bairro; só a caixa se afasta da borda. */
  const x = Math.max(half + 8, Math.min(width - half - 8, at.x))
  el.style.setProperty('--shift', `${(x - at.x).toFixed(1)}px`)
  el.dataset.below = at.y < 176 ? 'true' : ''
  el.dataset.off = at.visible ? '' : 'true'
}

export default function Neighborhoods3D(props: ProjectVizProps) {
  const [supported] = useState(webglSupported)
  if (!supported) {
    return (
      <div className="b3d b3d--flat">
        <div data-tone="papel" className="b3d-flat-sheet"><NeighborhoodMap {...props} /></div>
      </div>
    )
  }
  return <CityMap {...props} />
}

function CityMap({ inView, active, reducedMotion, lang }: ProjectVizProps) {
  const prefersReduced = useReducedMotion()
  const still = reducedMotion || !!prefersReduced
  const t = COPY[lang]

  const [step, setStep] = useState<Theme>(0)
  const [picked, setPicked] = useState(false)
  const [auto, setAuto] = useState(true)
  const [frozen, setFrozen] = useState(false)
  const [hover, setHover] = useState<number | null>(null)
  const [landmark, setLandmark] = useState<{ id: LandmarkId; status: 'loading' | 'on' | 'failed' } | null>(null)
  /* Com um bairro apontado, a sequência espera a leitura. */
  const pointing = hover !== null
  const theme: Theme = still && !picked ? QUIZ : step

  const canvasRef = useRef<HTMLCanvasElement>(null)
  const cityRef = useRef<City | null>(null)
  const hoverRef = useRef<HTMLDivElement>(null)
  const answerRef = useRef<HTMLDivElement>(null)
  const seaRef = useRef<HTMLSpanElement>(null)
  const needleRef = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const city = createCity({
      canvas,
      still,
      light: window.matchMedia('(max-width: 640px), (pointer: coarse)').matches,
      /* Título em cima; no desktop o texto fica à esquerda, no celular embaixo. */
      frame: (w, h) =>
        w < NARROW
          ? { x: w * 0.03, y: 66, w: w * 0.94, h: Math.max(150, h - 66 - 256) }
          : { x: w * 0.335, y: 58, w: w * 0.65, h: h - 58 - 82 },
      onHover: setHover,
      onTouch: () => setAuto(false),
      onDraw: ({ hover: h, answer, sea, north }) => {
        const w = canvas.clientWidth
        pin(hoverRef.current, h, 104, w)
        pin(answerRef.current, answer, 74, w)
        /* O nome do mar some antes de passar por baixo do título ou dos botões,
           e quando o giro o levaria para cima da areia. */
        const turned = Math.abs(Math.sin((north - HOME.az) / 2)) * 2
        const tall = canvas.clientHeight
        const free = turned < (w < NARROW ? 0.3 : 1) && sea.y > 26 && sea.y < tall - (w < NARROW ? 250 : 110) && (w < NARROW ? sea.y > 64 : sea.y > 90 || sea.x > w * 0.5)
        pin(seaRef.current, { ...sea, x: Math.min(sea.x, w - 72), visible: sea.visible && free }, 0, w)
        if (needleRef.current) needleRef.current.style.transform = `rotate(${north}rad)`
      },
    })
    cityRef.current = city
    return () => {
      cityRef.current = null
      city.dispose()
    }
  }, [still])

  useEffect(() => {
    if (inView || still) cityRef.current?.setTheme(theme)
  }, [theme, inView, still])

  useEffect(() => {
    cityRef.current?.setMoving(active && !frozen)
  }, [active, frozen, still])

  useEffect(() => {
    if (!auto || still || !inView || !active || pointing) return
    const timer = window.setTimeout(() => setStep((s) => ((s + 1) % 5) as Theme), DURATIONS[step])
    return () => window.clearTimeout(timer)
  }, [auto, still, inView, active, step, pointing])

  const leaveLandmark = () => {
    setLandmark(null)
    void cityRef.current?.showLandmark(null)
  }
  const choose = (next: Theme) => {
    setAuto(false)
    setPicked(true)
    setStep(next)
    if (landmark) leaveLandmark()
  }
  const visit = (id: LandmarkId) => {
    setAuto(false)
    if (landmark?.id === id && landmark.status !== 'failed') return leaveLandmark()
    setLandmark({ id, status: 'loading' })
    cityRef.current?.showLandmark(id).then(
      () => setLandmark((l) => (l?.id === id ? { id, status: 'on' } : l)),
      () => setLandmark((l) => (l?.id === id ? { id, status: 'failed' } : l)),
    )
  }
  const running = auto && !frozen
  const toggle = () => {
    setAuto(!running)
    setFrozen(running)
    if (!running && landmark) leaveLandmark()
  }

  const metric = theme >= 1 && theme <= 3 ? t.metrics[theme - 1] : null
  const levels = hover === null ? null : LEVELS.get(hover)
  const bands = levels && (
    <dl>
      {t.metrics.map((m, i) => (
        <div key={m.word} data-on={theme === i + 1 || undefined}>
          <dt>{m.word}</dt>
          <dd>
            {t.of(levels[i] + 1)}
          </dd>
        </div>
      ))}
    </dl>
  )
  const coarse = typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches

  return (
    <div className="b3d">
      <canvas ref={canvasRef} className="b3d-canvas" role="img" aria-label={t.aria} />
      <div className="b3d-veil" aria-hidden="true" />

      <div className="b3d-pins">
        <span ref={seaRef} className="b3d-sea" data-hide={landmark ? true : undefined}>{t.sea}</span>
        <div ref={answerRef} className="b3d-answer" data-show={(theme === QUIZ && !landmark && hover === null) || undefined}>
          <span>{NAMES[FIRST]}</span>
        </div>
        <div ref={hoverRef} className="b3d-tip" data-show={levels ? true : undefined} role="status">
          {levels && hover !== null && (
            <div className="b3d-tip-card">
              <strong>{NAMES[hover]}</strong>
              {bands}
              <small>{t.best}</small>
            </div>
          )}
        </div>
      </div>

      <div className="b3d-panel">
        <div className="b3d-caption" key={landmark ? landmark.id : theme} data-lot={levels ? true : undefined}>
          {/* No celular a ficha do bairro ocupa o lugar da legenda, para não tapar o mapa. */}
          {levels && hover !== null && (
            <div className="b3d-lot">
              <p className="b3d-word">{NAMES[hover]}</p>
              {bands}
              <p className="b3d-note">{t.best}</p>
            </div>
          )}
          {landmark ? (
            <>
              <p className="b3d-word">{t[landmark.id]}</p>
              <p className="b3d-sub">{landmark.id === 'castelao' ? t.castelaoAt : t.farolAt}</p>
              <p className="b3d-note" role="status">
                {landmark.status === 'loading' ? t.loading : landmark.status === 'failed' ? t.failed : t.scale}
              </p>
            </>
          ) : metric ? (
            <>
              <p className="b3d-word">{metric.word}</p>
              <p className="b3d-sub">{metric.sub}</p>
              <ol className="b3d-scale">
                {RAMP.map((tone, i) => (
                  <li key={tone}>
                    <i style={{ height: 6 + i * 6, background: tone } as CSSProperties} />
                    {i + 1}
                  </li>
                ))}
              </ol>
              <p className="b3d-ends"><span>{metric.lo}</span><span>{metric.hi}</span></p>
              <p className="b3d-note">{t.band}</p>
            </>
          ) : theme === QUIZ ? (
            <>
              <p className="b3d-word">{t.quiz.word}</p>
              <p className="b3d-sub">{t.quiz.sub}</p>
              <ul className="b3d-key">
                <li><i style={{ background: ANSWER }} /><b>{NAMES[FIRST]}</b>, {t.quiz.first}</li>
                <li title={OTHERS.map((id) => NAMES[id]).join(', ')}><i style={{ background: RAMP[3] }} />{t.quiz.rest}</li>
              </ul>
              <p className="b3d-note">{t.quiz.note}</p>
            </>
          ) : (
            <>
              <p className="b3d-word">{t.city.word}</p>
              <p className="b3d-sub">{t.city.sub}</p>
              <p className="b3d-note">{coarse ? t.hintTouch : t.hintMouse}</p>
            </>
          )}
        </div>

        <div className="b3d-bar">
          <div className="b3d-themes" role="group" aria-label={t.themes}>
            {[...t.metrics.map((m) => m.word), t.quiz.word].map((word, i) => (
              <button key={word} type="button" aria-pressed={theme === i + 1 && !landmark} onClick={() => choose((i + 1) as Theme)}>
                {word}
              </button>
            ))}
          </div>
          <div className="b3d-tools">
            <div className="b3d-models" role="group" aria-label={t.landmarks}>
              {(['castelao', 'farol'] as const).map((id) => (
                <button
                  key={id} type="button" className="b3d-pill"
                  aria-pressed={landmark?.id === id && landmark.status !== 'failed'}
                  aria-busy={landmark?.id === id && landmark.status === 'loading'}
                  onClick={() => visit(id)}
                >
                  {t[id]}
                </button>
              ))}
            </div>
            {!still && (
              <button type="button" className="b3d-round" aria-label={running ? t.pause : t.play} title={running ? t.pause : t.play} onClick={toggle}>
                <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
                  {running ? <path d="M3 2h3.4v12H3zM9.6 2H13v12H9.6z" /> : <path d="M4 2l9.5 6L4 14z" />}
                </svg>
              </button>
            )}
            <button type="button" className="b3d-round" aria-label={t.north} title={t.north} onClick={() => cityRef.current?.recenter()}>
              <span ref={needleRef} className="b3d-needle" aria-hidden="true">
                <svg viewBox="0 0 10 24" width="10" height="24"><path d="M5 1l4 11H1z" /><path d="M5 23L1 12h8z" opacity="0.4" /></svg>
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
