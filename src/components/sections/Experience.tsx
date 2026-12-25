import '@/styles/work.css'

import { useRef } from 'react'
import { motion, useInView, useReducedMotion } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import { experience } from '@/content/cv'
import type { Lang } from '@/content/cv'
import { CountUp, Section, SectionTitle } from '@/components/ui'
import { FunnelCrater, SelfRunningChannels, TwelveDials } from '@/components/visuals/campo/work'
import type { SceneProps } from '@/components/visuals/campo/base'
import { durations, easings, fadeUp, imageRevealWrap, staggerContainer } from '@/lib/motion'

/* EXPERIÊNCIA — uma cena por trabalho, com o que ele resolveu escrito dentro
   da arte. O texto do CV fica fora, sobre o creme. */

const SCENES: Record<string, React.ComponentType<SceneProps>> = {
  mrv: FunnelCrater,
  accord: SelfRunningChannels,
  stronghold: TwelveDials,
}

/** Só a MRV não tem número no CV: a arte leva um título no lugar */
const HEADLINE = { mrv: { pt: 'Gargalos no funil', en: 'Funnel bottlenecks' } } as Record<string, Record<Lang, string>>

const LOGO_BASE = `${import.meta.env.BASE_URL}logos/`

export function Experience() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language as Lang
  const reduced = !!useReducedMotion()

  return (
    <Section id="experience">
      <div style={{ marginBottom: 'var(--head-gap)' }}>
        <SectionTitle>{t('sections.experience')}</SectionTitle>
      </div>
      <div className="jobs">
        {experience.map((job) => <Job key={job.id} job={job} lang={lang} reduced={reduced} />)}
      </div>
    </Section>
  )
}

function Job({ job, lang, reduced }: { job: (typeof experience)[number]; lang: Lang; reduced: boolean }) {
  const art = useRef<HTMLDivElement>(null)
  const seen = useInView(art, { once: true, margin: '0px 0px -80px 0px' })
  const live = useInView(art, { amount: 0.2 })
  const Visual = SCENES[job.id]

  return (
    <article className="job">
      <div ref={art}>
        <motion.div
          className="field-art"
          variants={!reduced ? imageRevealWrap : undefined}
          initial={!reduced ? 'hidden' : false}
          animate={seen ? 'show' : undefined}
        >
          <Visual live={live && !reduced} />
          <div className="field-art__title">
            {'highlight' in job ? (
              <>
                <CountUp value={job.highlight.value} lang={lang} className="job__stat" />
                <span className="job__unit">{job.highlight.label[lang]}</span>
              </>
            ) : (
              <span className="job__headline">{HEADLINE[job.id][lang]}</span>
            )}
          </div>
        </motion.div>
      </div>

      <motion.div
        className="job__text"
        variants={!reduced ? staggerContainer(0.07) : undefined}
        initial={!reduced ? 'hidden' : false}
        whileInView="show"
        viewport={{ once: true, margin: '-80px' }}
        transition={{ duration: durations.reveal, ease: easings.reveal }}
      >
        <motion.div variants={!reduced ? fadeUp : undefined} data-logo-host>
          {'logo' in job ? (
            <h3><img src={`${LOGO_BASE}${job.logo}`} alt={job.company} loading="lazy" className="brand-logo job__logo" /></h3>
          ) : (
            <h3 className="job__company">{job.company}</h3>
          )}
          <p className="job__role">{job.role[lang]}</p>
          <p className="job__when">{job.period[lang]}, {job.location[lang]}</p>
        </motion.div>
        <ul className="job__list">
          {/* Chave por posição: trocar o idioma muda o texto, não o item. */}
          {job.bullets[lang].map((bullet, i) => (
            <motion.li key={i} variants={!reduced ? fadeUp : undefined}>{bullet}</motion.li>
          ))}
        </ul>
        <motion.p variants={!reduced ? fadeUp : undefined} className="job__tags">{job.tags.join(', ')}</motion.p>
      </motion.div>
    </article>
  )
}
