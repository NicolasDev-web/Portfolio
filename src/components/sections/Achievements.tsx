import { useEffect, useRef, useState } from 'react'
import {
  AnimatePresence,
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
import { Section, SectionTitle, Button } from '@/components/ui'
import { easings } from '@/lib/motion'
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
  const [zoomed, setZoomed] = useState<Achievement | null>(null)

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
      <Lightbox item={zoomed} lang={lang} onClose={() => setZoomed(null)} />
    </Section>
  )
}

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

function Walk({ lang, title, onZoom }: { lang: Lang; title: string; onZoom: (a: Achievement) => void }) {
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

  const groundZ = useTransform(camera, (v) => (v * STEP) % 600)

  return (
    <div ref={ref} className="walk" style={{ height: `${100 + (N - 1) * 95}vh` }}>
      <div className="walk__view">
        <div className="walk__title"><SectionTitle>{title}</SectionTitle></div>

        <div className="walk__field" aria-hidden="true">
          <motion.div className="walk__ground" style={{ z: groundZ }} />
        </div>

        <div className="walk__world">
          {achievements.map((item, i) => (
            <Panel key={item.id} item={item} index={i} camera={camera} current={current} lang={lang} onZoom={onZoom} />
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

function Panel({ item, index, camera, current, lang, onZoom }: {
  item: Achievement
  index: number
  camera: MotionValue<number>
  current: number
  lang: Lang
  onZoom: (a: Achievement) => void
}) {
  const z = useTransform(camera, (v) => (v - index) * STEP)
  /* Quem já passou sai pela direita, perto da câmera. */
  const x = useTransform(camera, (v) => Math.max(0, v - index) * 900)
  const rotateY = useTransform(camera, (v) => Math.max(-1, Math.min(1, v - index)) * -16 - 5)
  const opacity = useTransform(camera, (v) => {
    const d = v - index
    return d > 0 ? Math.max(0, 1 - d / 0.42) : Math.max(0, Math.min(1, (d + 1.9) / 0.9))
  })
  const visibility = useTransform(opacity, (o) => (o < 0.01 ? 'hidden' : 'visible'))

  return (
    <motion.div className="panel" data-shape={shape(item)} style={{ z, x, rotateY, opacity, visibility, zIndex: N - index }}>
      <span className="panel__shadow" aria-hidden="true" />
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
  onZoom: (a: Achievement) => void
  inert?: boolean
}) {
  const { photo } = item
  return (
    <button
      type="button"
      className="award__photo"
      inert={inert}
      onClick={() => onZoom(item)}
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

/* <dialog> nativo: Esc, foco preso e devolução do foco vêm de graça. */
function Lightbox({ item, lang, onClose }: { item: Achievement | null; lang: Lang; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  const lenis = useLenis()

  useEffect(() => {
    if (!item) return
    const dialog = ref.current
    dialog?.showModal()
    lenis?.stop()
    return () => {
      dialog?.close()
      lenis?.start()
    }
  }, [item, lenis])

  return (
    <dialog ref={ref} className="lightbox" onCancel={(e) => { e.preventDefault(); onClose() }} onClick={onClose}>
      <AnimatePresence>
        {item && (
          <motion.figure
            key={item.id}
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4, ease: easings.reveal }}
          >
            <img
              src={`${PHOTO_BASE}${item.photo.src}`}
              alt={item.photo.alt[lang]}
              width={item.photo.width}
              height={item.photo.height}
            />
            <figcaption>{item.title[lang]}</figcaption>
          </motion.figure>
        )}
      </AnimatePresence>
      <button type="button" className="lightbox__close" onClick={onClose}>{lang === 'pt' ? 'Fechar' : 'Close'}</button>
    </dialog>
  )
}
