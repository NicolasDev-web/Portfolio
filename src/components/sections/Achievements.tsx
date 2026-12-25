import { useEffect, useRef, useState } from 'react'
import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'framer-motion'
import type { MotionValue } from 'framer-motion'
import { useLenis } from 'lenis/react'
import { useTranslation } from 'react-i18next'
import { achievements } from '@/content/cv'
import type { Achievement, Lang } from '@/content/cv'
import { Section, SectionTitle, Sun, Button } from '@/components/ui'
import { useMediaQuery } from '@/lib/responsive'
import '@/styles/achievements.css'

const LOGO_BASE = `${import.meta.env.BASE_URL}logos/`
const PHOTO_BASE = `${import.meta.env.BASE_URL}achievements/`

/* Abaixo disto não cabem foto e texto lado a lado: vira sequência. */
const WALK_QUERY = '(min-width: 1024px) and (min-height: 660px)'

/** Distância entre um painel e o próximo, em px da cena. */
const STEP = 2100
const N = achievements.length

/* ============================================================
   03 — CONQUISTAS · quatro fotos de pé no campo

   A câmera anda pela linha do tempo conforme a rolagem e para em cada
   foto. A foto fica sozinha no painel; o texto fica ao lado, no céu.
   É perspectiva em CSS: a foto é uma <img> e o texto continua texto.

   Clicar na foto a amplia. No celular, com movimento reduzido ou em
   janela baixa, as mesmas quatro em sequência, sem cena fixa.
   ============================================================ */

export function Achievements() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language as Lang
  const reduced = !!useReducedMotion()
  const walk = useMediaQuery(WALK_QUERY) && !reduced
  const [zoomed, setZoomed] = useState<Zoomed | null>(null)

  return (
    <Section id="achievements" tone="ceu" bare className={walk ? 'awards awards--walk' : 'awards'}>
      {walk ? (
        <Walk lang={lang} title={t('sections.achievements')} onZoom={setZoomed} />
      ) : (
        <div className="awards__list">
          <SectionTitle>{t('sections.achievements')}</SectionTitle>
          {achievements.map((item) => (
            <article key={item.id} className="award" data-shape={shape(item)}>
              <Photo item={item} lang={lang} onZoom={setZoomed} />
              <Caption item={item} lang={lang} />
            </article>
          ))}
        </div>
      )}
      <Lightbox zoomed={zoomed} lang={lang} onClose={() => setZoomed(null)} />
    </Section>
  )
}

/** A foto escolhida e a imagem na página de onde ela cresce */
interface Zoomed { item: Achievement; from: HTMLImageElement | null }
type OnZoom = (z: Zoomed) => void

const shape = ({ photo }: Achievement) =>
  photo.width < 600 ? 'small' : photo.height > photo.width ? 'tall' : 'wide'

/* ---------- Passeio ---------- */

/** Rolagem (0–1) → posição da câmera (0 a N−1), com uma parada em cada foto. */
const HOLD = 0.3
const stops: number[] = []
const places: number[] = []
for (let i = 0; i < N; i++) {
  const center = i / (N - 1)
  const half = HOLD / (N - 1)
  stops.push(Math.max(0, center - (i === 0 ? 0 : half)), Math.min(1, center + (i === N - 1 ? 0 : half)))
  places.push(i, i)
}
const smooth = (v: number) => v * v * (3 - 2 * v)

function Walk({ lang, title, onZoom }: { lang: Lang; title: string; onZoom: OnZoom }) {
  const ref = useRef<HTMLDivElement>(null)
  const lenis = useLenis()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  const camera = useTransform(scrollYProgress, stops, places, { ease: smooth })
  const [current, setCurrent] = useState(0)
  useMotionValueEvent(camera, 'change', (v) => setCurrent(Math.round(v)))

  const goTo = (i: number) => {
    const el = ref.current
    if (!el) return
    const top = el.getBoundingClientRect().top + window.scrollY + (i / (N - 1)) * (el.offsetHeight - window.innerHeight)
    if (lenis) lenis.scrollTo(top, { duration: 1.4 })
    else window.scrollTo({ top })
  }

  /* O desenho do chão se repete a cada 600 px: andar o resto basta. */
  const groundZ = useTransform(camera, (v) => ((v * STEP) % 600) - 3400)

  /* A primeira foto se ergue do chão enquanto a cena ocupa a tela. */
  const { scrollYProgress: arriving } = useScroll({ target: ref, offset: ['start 75%', 'start 5%'] })

  /* O sol cruza o vão entre o texto e as fotos e desce até perto do campo. */
  const sunY = useTransform(scrollYProgress, [0, 1], ['0vh', '34vh'])

  return (
    <div ref={ref} className="walk" style={{ height: `${100 + (N - 1) * 95}vh` }}>
      <div className="walk__view">
        <div className="walk__title"><SectionTitle>{title}</SectionTitle></div>

        <Sun className="walk__sun" y={sunY} halo={0.75} />
        <div className="walk__field" aria-hidden="true">
          <motion.div className="walk__ground" style={{ z: groundZ, rotateX: 90 }} />
        </div>

        <div className="walk__world">
          {achievements.map((item, i) => (
            <Panel key={item.id} item={item} index={i} camera={camera} arriving={arriving} current={current} lang={lang} onZoom={onZoom} />
          ))}
        </div>

        {achievements.map((item, i) => (
          <WalkText key={item.id} index={i} camera={camera} current={current}>
            <Caption item={item} lang={lang} />
          </WalkText>
        ))}

        <ol className="walk__time">
          {achievements.map((item, i) => (
            <li key={item.id}>
              <button type="button" aria-current={i === current ? 'step' : undefined} onClick={() => goTo(i)}>
                <span className="walk__dot" aria-hidden="true" />
                <span>{item.title[lang]}</span>
              </button>
            </li>
          ))}
        </ol>
      </div>
    </div>
  )
}

function Panel({ item, index, camera, arriving, current, lang, onZoom }: {
  item: Achievement
  index: number
  camera: MotionValue<number>
  arriving: MotionValue<number>
  current: number
  lang: Lang
  onZoom: OnZoom
}) {
  const z = useTransform(camera, (v) => (v - index) * STEP)
  /* Quem já passou sai pela direita, perto da câmera. */
  const x = useTransform(camera, (v) => Math.max(0, v - index) * 900)
  const rotateY = useTransform(camera, (v) => Math.max(-1, Math.min(1, v - index)) * -16 - 5)
  const opacity = useTransform(camera, (v) => {
    const d = v - index
    return d > 0 ? Math.max(0, 1 - d / 0.42) : Math.max(0, Math.min(1, (d + 1.9) / 0.9))
  })
  /* Deitada no campo até a câmera chegar perto; então fica de pé (0 a 1). */
  const stand = useTransform(() => {
    const near = index === 0 ? arriving.get() : (camera.get() - index + 1.25) / 0.6
    return smooth(Math.max(0, Math.min(1, near)))
  })
  const rotateX = useTransform(stand, [0, 1], [80, 0])
  const shadow = useTransform(stand, [0.6, 1], [0, 1])
  const visibility = useTransform(opacity, (o) => (o < 0.01 ? 'hidden' : 'visible'))

  return (
    <motion.div className="panel" data-shape={shape(item)} style={{ z, x, rotateX, rotateY, opacity, visibility, zIndex: N - index }}>
      <motion.span className="panel__shadow" style={{ opacity: shadow }} aria-hidden="true" />
      <Photo item={item} lang={lang} onZoom={onZoom} inert={current !== index} />
      <span className="panel__legs" aria-hidden="true" />
    </motion.div>
  )
}

function WalkText({ index, camera, current, children }: {
  index: number
  camera: MotionValue<number>
  current: number
  children: React.ReactNode
}) {
  const opacity = useTransform(camera, (v) => Math.max(0, 1 - Math.abs(v - index) / 0.3))
  const y = useTransform(camera, (v) => (index - v) * 90)
  return (
    <motion.article className="walk__text" style={{ opacity, y }} inert={current !== index}>
      {children}
    </motion.article>
  )
}

/* ---------- Peças ---------- */

function Photo({ item, lang, onZoom, inert = false }: {
  item: Achievement
  lang: Lang
  onZoom: OnZoom
  inert?: boolean
}) {
  const { photo } = item
  return (
    <button
      type="button"
      className="award__photo"
      inert={inert}
      onClick={(e) => onZoom({ item, from: e.currentTarget.querySelector('img') })}
      aria-label={`${lang === 'pt' ? 'Ampliar foto' : 'Enlarge photo'}: ${photo.alt[lang]}`}
    >
      <img
        src={`${PHOTO_BASE}${photo.src}`}
        alt=""
        width={photo.width}
        height={photo.height}
        loading="lazy"
        decoding="async"
      />
    </button>
  )
}

function Caption({ item, lang }: { item: Achievement; lang: Lang }) {
  const { stat, link } = item
  return (
    <div className="caption">
      <p className="caption__org">
        {item.logo && <img src={`${LOGO_BASE}${item.logo}`} alt="" width={28} height={28} />}
        <span>{item.org}, {item.period[lang]}</span>
      </p>
      <h3 className="caption__title">{item.title[lang]}</h3>
      {stat && (
        <p className="caption__stat">
          <strong>{stat.value}</strong> <span>{stat.label[lang]}</span>
        </p>
      )}
      <p className="t-body">{item.description[lang]}</p>
      {link && (
        <Button href={link.href} variant="secondary" target="_blank" rel="noopener noreferrer">
          {link.label[lang]}
        </Button>
      )}
    </div>
  )
}

/* <dialog> nativo: Esc, foco preso e devolução do foco vêm de graça.
   A foto cresce do lugar onde estava e volta para ele ao fechar. */
function Lightbox({ zoomed, lang, onClose }: { zoomed: Zoomed | null; lang: Lang; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  const photo = useRef<HTMLImageElement>(null)
  const closing = useRef(false)
  const reduced = useReducedMotion()
  const lenis = useLenis()

  /** Move a foto entre o painel (`from`) e o centro da tela. */
  const fly = (from: HTMLImageElement | null, back: boolean) => {
    const img = photo.current
    if (!img || !from || reduced) return null
    const a = from.getBoundingClientRect()
    const b = img.getBoundingClientRect()
    if (!a.width || !b.width) return null
    const away = {
      transform: `translate(${a.left + a.width / 2 - b.left - b.width / 2}px, ${a.top + a.height / 2 - b.top - b.height / 2}px) scale(${a.width / b.width}, ${a.height / b.height})`,
    }
    const here = { transform: 'none' }
    return img.animate(back ? [here, away] : [away, here], {
      duration: back ? 300 : 480,
      easing: back ? 'cubic-bezier(0.76, 0, 0.24, 1)' : 'cubic-bezier(0.16, 1, 0.3, 1)',
      fill: 'both',
    })
  }

  useEffect(() => {
    if (!zoomed) return
    const dialog = ref.current
    closing.current = false
    delete dialog?.dataset.closing
    dialog?.showModal()
    lenis?.stop()
    const opening = fly(zoomed.from, false)
    return () => {
      opening?.cancel()
      dialog?.close()
      lenis?.start()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- só ao abrir
  }, [zoomed, lenis])

  const close = () => {
    if (!zoomed || closing.current) return
    closing.current = true
    if (ref.current) ref.current.dataset.closing = ''
    const flight = fly(zoomed.from, true)
    if (!flight) return onClose()
    flight.onfinish = () => {
      onClose()
      flight.cancel()
    }
  }

  const item = zoomed?.item
  return (
    <dialog ref={ref} className="lightbox" onCancel={(e) => { e.preventDefault(); close() }} onClick={close}>
      {item && (
        <figure key={item.id}>
          <img
            ref={photo}
            src={`${PHOTO_BASE}${item.photo.src}`}
            alt={item.photo.alt[lang]}
            width={item.photo.width}
            height={item.photo.height}
          />
          <figcaption>{item.title[lang]}</figcaption>
        </figure>
      )}
      <button type="button" className="lightbox__close" onClick={close}>{lang === 'pt' ? 'Fechar' : 'Close'}</button>
    </dialog>
  )
}
