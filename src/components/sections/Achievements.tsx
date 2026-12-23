import { useRef } from 'react'
import { motion, useInView, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import { achievements } from '@/content/cv'
import type { Achievement, Lang } from '@/content/cv'
import { Section, SectionTitle, Eyebrow, Tag, Button, CountUp } from '@/components/ui'
import { Lakehouse } from '@/components/visuals'
import { fadeUp, imageRevealInner, imageRevealWrap, staggerContainer } from '@/lib/motion'
import { useMediaQuery } from '@/lib/responsive'

const LOGO_BASE = `${import.meta.env.BASE_URL}logos/`
const PHOTO_BASE = `${import.meta.env.BASE_URL}achievements/`

/* Só empilha quando o card inteiro cabe na tela: um card fixo mais alto
   que a janela esconderia o próprio rodapé. */
const STACK_QUERY = '(min-width: 1024px) and (min-height: 800px)'

/* ============================================================
   03 — CONQUISTAS · FAIXA INVERSE (device 5)

   Quatro cards com foto. No desktop eles são fixos: o próximo sobe por
   cima do anterior, que recua um passo, como um baralho.

   As fotos ficam em tom quente monocromático (a paleta da página) e
   ganham cor quando chegam ao centro da tela ou no hover.

   Motion: baralho pela rolagem · máscara da foto · números que contam.
   ============================================================ */

export function Achievements() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language as Lang
  const reduced = !!useReducedMotion()
  const stacked = useMediaQuery(STACK_QUERY) && !reduced

  return (
    <Section id="achievements" inverse>
      <motion.div
        variants={!reduced ? staggerContainer() : undefined}
        initial={!reduced ? 'hidden' : false}
        whileInView="show"
        viewport={{ once: true, margin: '-80px' }}
        style={{ marginBottom: 'var(--head-gap)', maxWidth: 'var(--measure)' }}
      >
        <motion.div variants={!reduced ? fadeUp : undefined}>
          <Eyebrow index="03">{t('nav.achievements')}</Eyebrow>
          <SectionTitle>{t('sections.achievements')}</SectionTitle>
        </motion.div>
      </motion.div>

      <div className="award-stack" data-stacked={stacked}>
        {achievements.map((item, i) => (
          <AwardCard
            key={item.id}
            item={item}
            index={i}
            total={achievements.length}
            lang={lang}
            stacked={stacked}
            reduced={reduced}
          />
        ))}
      </div>
    </Section>
  )
}

function AwardCard({ item, index, total, lang, stacked, reduced }: {
  item: Achievement
  index: number
  total: number
  lang: Lang
  stacked: boolean
  reduced: boolean
}) {
  const slotRef = useRef<HTMLDivElement>(null)
  const seen = useInView(slotRef, { once: true, margin: '-120px' })
  const live = useInView(slotRef, { margin: '-45% 0px -45% 0px' })

  /* Enquanto o próximo card sobe, este encolhe um pouco e escurece. */
  const { scrollYProgress } = useScroll({ target: slotRef, offset: ['start start', 'end start'] })
  const last = index === total - 1
  const scale = useTransform(scrollYProgress, [0, 1], [1, stacked && !last ? 0.94 : 1])
  const veil = useTransform(scrollYProgress, [0.2, 1], [0, stacked && !last ? 0.55 : 0])

  const { photo, stat, link } = item
  const reveal = !reduced ? { initial: 'hidden', animate: seen ? 'show' : 'hidden' } : { initial: false as const }

  return (
    /* O slot rola normalmente e mede o progresso; o card dentro dele é fixo. */
    <div ref={slotRef} className="award-slot" style={{ '--i': index } as React.CSSProperties}>
      <motion.article
        className="award"
        data-layout={item.visual ? 'split' : photo.height > photo.width ? 'portrait' : 'landscape'}
        data-flip={index % 2 === 1}
        data-live={live}
        style={{ scale }}
      >
        <motion.div
          className="award__text"
          variants={!reduced ? staggerContainer(0.09, 0.2) : undefined}
          {...reveal}
        >
          <motion.div variants={!reduced ? fadeUp : undefined} className="award__org" data-logo-host>
            <span className="award__logo">
              {item.logo ? (
                <img src={`${LOGO_BASE}${item.logo}`} alt="" width={26} height={26} className="brand-logo" style={{ objectFit: 'contain' }} />
              ) : (
                <span className="t-meta" aria-hidden="true">{item.org.slice(0, 2)}</span>
              )}
            </span>
            <span style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-1)' }}>
              <span className="t-meta" style={{ color: 'var(--text-primary)' }}>{item.org}</span>
              <span className="t-meta">{item.period[lang]}</span>
            </span>
            <span className="t-meta award__index" aria-hidden="true">
              {String(index + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
            </span>
          </motion.div>

          <motion.h3 variants={!reduced ? fadeUp : undefined} className="t-h1">
            {item.title[lang]}
          </motion.h3>

          <motion.p variants={!reduced ? fadeUp : undefined} className="t-body-lg" style={{ color: 'var(--text-secondary)' }}>
            {item.description[lang]}
          </motion.p>

          {stat && (
            <motion.p variants={!reduced ? fadeUp : undefined} className="award__stat">
              <CountUp value={stat.value} lang={lang} className="stat-number" />
              <span className="t-meta">{stat.label[lang]}</span>
            </motion.p>
          )}

          <motion.div variants={!reduced ? fadeUp : undefined} style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-2)' }}>
            {item.tags[lang].map((tag) => <Tag key={tag}>{tag}</Tag>)}
          </motion.div>

          {link && (
            <motion.div variants={!reduced ? fadeUp : undefined}>
              <Button href={link.href} variant="secondary" target="_blank" rel="noopener noreferrer">
                {link.label[lang]} →
              </Button>
            </motion.div>
          )}
        </motion.div>

        <div className="award__media">
          <motion.div className="award__photo" variants={!reduced ? imageRevealWrap : undefined} {...reveal}>
            <motion.img
              variants={!reduced ? imageRevealInner : undefined}
              src={`${PHOTO_BASE}${photo.src}`}
              alt={photo.alt[lang]}
              width={photo.width}
              height={photo.height}
              loading="lazy"
              decoding="async"
              style={{ objectPosition: photo.position }}
            />
          </motion.div>
          {item.visual === 'Lakehouse' && (
            <div className="viz-panel award__viz">
              <Lakehouse inView={seen} reducedMotion={reduced} />
            </div>
          )}
        </div>

        <motion.span aria-hidden="true" className="award__veil" style={{ opacity: veil }} />
      </motion.article>
    </div>
  )
}
