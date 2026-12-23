import { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react'
import type { CSSProperties, ReactNode } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import { identity } from '@/content/cv'
import type { Lang } from '@/content/cv'
import { Button } from '@/components/ui'
import { Gulls, HeroPlane } from '@/components/visuals'
import { Me } from '@/components/visuals/campo/Me'
import { findSeat } from '@/components/visuals/campo/seat'
import { FONT_CAP, FONT_EM, FieldState, computeLayout, crestPath, minHeight, projectGround, sunAt, unproject } from '@/components/visuals/hero3d/field'
import type { FieldInput, FieldLayout } from '@/components/visuals/hero3d/field'
import type { Sky } from '@/components/visuals/gulls/flight'
import { maskLineUp, fadeUp, staggerContainer, easings, durations } from '@/lib/motion'
import '@/components/visuals/hero3d/hero.css'

/* ============================================================
   HERO — a palavra plantada no campo.

   Camadas, de trás para a frente:
   céu (CSS) → gaivotas ao longe → palavra → chão → sombra → cena 3D →
   gaivota de perto → grafo → névoa → texto.
   Tudo o que está antes da cena 3D existe sem ela e fica exatamente nas
   mesmas posições (hero3d/field.ts), então o 3D entra por cima, sem salto,
   e quem não tem WebGL vê a mesma composição.
   ============================================================ */

/* Falha ao baixar a cena não pode derrubar a página. */
const HeroScene = lazy(() => import('@/components/visuals/hero3d').catch(() => ({ default: () => null })))

/** A palavra entra em 1,4 s; a cena só a substitui depois disso. */
const SETTLE_MS = 1500

function Backdrop({ layout: l, sky, reduced }: { layout: FieldLayout; sky: Sky; reduced: boolean }) {
  const letters = l.glyphs.map((g, i) => ({ ...g, key: `${g.char}${i}`, y: l.horizon + g.drop }))
  const fontSize = (l.cap * FONT_EM) / FONT_CAP

  /* Sombra da palavra: reflexo esticado e inclinado, com a mesma ponta
     que a luz da cena 3D calcula. */
  const sun = sunAt(l, 0)
  const tipY = l.horizon + (l.h - l.horizon) * 0.56
  const tipD = unproject(l, l.w / 2, tipY).d
  const tipX = projectGround(l, sun.x * (l.D - tipD), tipD)[0] - l.w / 2
  const stretch = (tipY - l.horizon) / l.cap
  const lean = tipX / l.cap

  return (
    <div className="hero-backdrop" aria-hidden="true">
      <div className="hero-glow" style={{ height: l.horizon + 20 }} />
      <Gulls layout={l} sky={sky} layer="back" reduced={reduced} />
      <svg className="hero-word" width={l.w} height={l.h} viewBox={`0 0 ${l.w} ${l.h}`}>
        {letters.map((g, i) => (
          <motion.text
            key={g.key}
            x={g.x}
            y={g.y}
            fontSize={fontSize}
            initial={reduced ? false : { y: l.cap * 1.08 }}
            animate={{ y: 0 }}
            transition={{ duration: 1.1, delay: 0.1 + i * 0.07, ease: easings.reveal }}
          >
            {g.char}
          </motion.text>
        ))}
      </svg>
      <div className="hero-ground" style={{ clipPath: `path('${crestPath(l)}')`, '--horizon': `${l.horizon}px` } as CSSProperties}>
        <motion.svg
          className="hero-word-shade"
          width={l.w}
          height={l.h}
          viewBox={`0 0 ${l.w} ${l.h}`}
          initial={reduced ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: durations.reveal, delay: reduced ? 0 : 0.7, ease: easings.reveal }}
        >
          <g transform={`matrix(1 0 ${-lean} ${-stretch} ${lean * l.horizon} ${l.horizon * (1 + stretch)})`}>
            {letters.map((g) => <text key={g.key} x={g.x} y={l.horizon} fontSize={fontSize}>{g.char}</text>)}
          </g>
        </motion.svg>
      </div>
    </div>
  )
}

export function Hero() {
  const { t, i18n } = useTranslation()
  const reduced = !!useReducedMotion()
  const lang: Lang = i18n.language.startsWith('en') ? 'en' : 'pt'

  /* Nome com que o arquivo chega na pasta do recrutador. É também o nome
     real do PDF: a Vercel o envia no cabeçalho e ignora o `download`. */
  const cvName = lang === 'en'
    ? 'Nicolas_Santos_CV_Data-AI-Analyst_EN.pdf'
    : 'Nicolas_Santos_CV_Analista-de-Dados-e-IA_PT.pdf'

  /* PDFs comitados em public/cv/; env vars servem como override opcional.
     `||` e não `??`: uma variável definida em branco também deve
     cair no PDF do site. */
  const cvUrl = ((lang === 'en' ? import.meta.env.VITE_CV_URL_EN : import.meta.env.VITE_CV_URL_PT)
    || `${import.meta.env.BASE_URL}cv/${cvName}`) as string

  /* "Dados." vira DADOS: no horizonte a palavra não leva ponto. */
  const word = t('misc.hero_word').replace(/[^\p{L}]/gu, '').toUpperCase()

  /* ---- Medidas: a seção, a janela sem a barra do navegador e o texto ---- */
  const rootRef = useRef<HTMLElement>(null)
  const viewRef = useRef<HTMLDivElement>(null)
  const copyRef = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState<FieldInput>(() => ({
    w: document.documentElement.clientWidth || window.innerWidth,
    h: window.innerHeight,
    view: window.innerHeight,
    textBottom: 0,
  }))
  /* Céu sem texto: entre os dois blocos, ou à direita deles se empilhados. */
  const [clear, setClear] = useState({ from: 0, to: 0 })
  useEffect(() => {
    const [root, view, copy] = [rootRef.current, viewRef.current, copyRef.current]
    if (!root || !view || !copy) return
    const [id, pitch] = [...copy.children] as HTMLElement[]
    const ro = new ResizeObserver(() => {
      const next = {
        w: root.clientWidth,
        h: root.clientHeight,
        view: view.clientHeight,
        textBottom: copy.offsetTop + copy.offsetHeight,
      }
      setSize((prev) => (Object.keys(next) as (keyof FieldInput)[]).every((k) => prev[k] === next[k]) ? prev : next)
      const [a, b] = [id.getBoundingClientRect(), pitch.getBoundingClientRect()]
      const beside = b.left > a.right
      const from = Math.round(beside ? a.right : Math.max(a.right, b.right)) + 12
      const to = beside ? Math.round(b.left) - 12 : root.clientWidth
      setClear((prev) => (prev.from === from && prev.to === to ? prev : { from, to }))
    })
    ;[root, view, copy, id, pitch].forEach((el) => ro.observe(el))
    return () => ro.disconnect()
  }, [])

  const layout = useMemo(() => computeLayout(size, word), [size, word])
  const sky = useMemo<Sky>(() => ({ textBottom: size.textBottom, ...clear }), [size.textBottom, clear])
  const seat = useMemo(() => findSeat(layout, lang), [layout, lang])
  const [state] = useState(() => new FieldState(layout))
  useEffect(() => {
    state.setReduced(reduced)
  }, [state, reduced])

  /* ---- O sol desce com a rolagem ---- */
  useEffect(() => {
    const root = rootRef.current
    if (!root || reduced) return
    const onScroll = () => {
      const p = Math.min(1, Math.max(0, window.scrollY / (root.clientHeight || 1)))
      root.style.setProperty('--dusk', p.toFixed(3))
      state.setScroll(p)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [state, reduced])

  /* ---- 3D: só depois que a página respirou, e se a máquina aguenta ---- */
  const [wants3d, setWants3d] = useState(false)
  const [ready, setReady] = useState(false)
  useEffect(() => {
    const saver = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData
    /* O teste completo (placa fraca, renderização por software) fica na
       própria cena: importá-lo aqui traria o three.js para o pacote inicial. */
    if (saver || !('WebGL2RenderingContext' in window)) return
    const timer = window.setTimeout(() => setWants3d(true), reduced ? 100 : SETTLE_MS)
    return () => window.clearTimeout(timer)
  }, [reduced])

  const reveal = (children: ReactNode) => (
    <span className="reveal-line" style={{ paddingBottom: '0.08em' }}>
      <motion.span variants={!reduced ? maskLineUp : undefined}>{children}</motion.span>
    </span>
  )

  return (
    <header
      ref={rootRef}
      id="hero"
      className="hero"
      data-tone="ceu"
      data-scene={ready || undefined}
      style={{
        minHeight: `max(100svh, ${minHeight(size, word)}px)`,
        '--word-x': `${layout.wordX}px`,
      } as CSSProperties}
    >
      <div ref={viewRef} className="hero-view" aria-hidden="true" />
      <Backdrop key={word} layout={layout} sky={sky} reduced={reduced} />

      {wants3d && (
        <Suspense fallback={null}>
          <HeroScene state={state} layout={layout} onReady={setReady} />
        </Suspense>
      )}
      <Gulls layout={layout} sky={sky} layer="front" reduced={reduced} />

      <div className="hero-fog" aria-hidden="true" />

      <motion.div
        ref={copyRef}
        className="hero-copy"
        variants={!reduced ? staggerContainer(0.08, 0.15) : undefined}
        initial={!reduced ? 'hidden' : undefined}
        animate="show"
      >
        <div className="hero-id">
          <h1 className="hero-name">{reveal(identity.name)}</h1>
          <p className="hero-role">{reveal(identity.headline[lang])}</p>
          <motion.p variants={!reduced ? fadeUp : undefined} className="hero-status">
            <span className="hero-status__dot" aria-hidden="true" />
            {t('hero.available')}
          </motion.p>
        </div>

        <div className="hero-pitch">
          <p className="hero-tagline">{reveal(t('hero.tagline'))}</p>
          <motion.div variants={!reduced ? fadeUp : undefined} className="cta-row">
            <Button href="#projects" variant="primary">
              {t('hero.cta_primary')}
            </Button>
            {cvUrl ? (
              <Button
                href={cvUrl}
                variant="secondary"
                download={cvName}
                target="_blank"
                rel="noopener noreferrer"
              >
                {t('hero.cta_secondary')}
              </Button>
            ) : (
              <Button href={`mailto:${identity.email}`} variant="secondary">
                {t('hero.cta_secondary')}
              </Button>
            )}
          </motion.div>
        </div>
      </motion.div>

      {seat && (
        <motion.div
          className="hero-me"
          style={seat}
          initial={reduced ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: durations.reveal, delay: reduced ? 0 : 1.1, ease: easings.reveal }}
        >
          <Me flip={seat.left + seat.width / 2 > layout.w / 2} label={t('misc.me')} />
        </motion.div>
      )}
      <HeroPlane state={state} layout={layout} lang={lang} scene={ready} />

      <div className="hero-foot">
        <span>{t('hero.coords')}</span>
        <span className="scroll-cue hero-scroll" aria-hidden="true">{t('misc.scroll')}</span>
      </div>
    </header>
  )
}
