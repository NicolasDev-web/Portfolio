import '@/styles/education.css'

import { motion, useReducedMotion } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import { education } from '@/content/cv'
import type { Lang } from '@/content/cv'
import { Section, SectionTitle } from '@/components/ui'
import { easings, fadeUp, staggerContainer } from '@/lib/motion'

/* EDUCAÇÃO — duas placas, uma por instituição, e embaixo o calendário dos
   três cursos na mesma régua: dá para ver o que terminou, o que corre junto
   e onde está hoje. Os logos ficam como a marca os publica. */

const COPY = {
  pt: { today: 'hoje', done: 'Concluído', going: 'Em andamento', aria: 'Linha do tempo dos cursos, de 2023 a 2027' },
  en: { today: 'today', done: 'Completed', going: 'In progress', aria: 'Course timeline, 2023 to 2027' },
} as const

const SCHOOLS = [
  {
    id: 'unifor', tone: 'papel', name: 'Unifor',
    logo: { src: '/logos/unifor.svg', width: 1206, height: 511 },
    courses: education.filter((e) => e.id === 'unifor'),
  },
  {
    id: 'digital', tone: 'noite', name: 'Digital College',
    logo: { src: '/logos/digital-college-escuro.webp', width: 640, height: 241 },
    courses: education.filter((e) => e.id !== 'unifor'),
  },
] as const

const at = (month: string) => Date.parse(`${month}-01`)
const FROM = at('2023-07')
const TO = at('2027-10')
/** Posição de uma data na régua, de 0 a 100 */
const pos = (time: number) => Math.min(100, Math.max(0, ((time - FROM) / (TO - FROM)) * 100))
const TODAY = Date.now()
const YEARS = [2024, 2025, 2026, 2027]
const TRACKS = [...education].sort((a, b) => at(a.span[0]) - at(b.span[0]))

export function Education() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language as Lang
  const copy = COPY[lang]
  const reduced = !!useReducedMotion()
  const once = { once: true, margin: '-80px' } as const

  return (
    <Section id="education">
      <div style={{ marginBottom: 'var(--head-gap)' }}>
        <SectionTitle>{t('sections.education')}</SectionTitle>
      </div>

      <motion.div
        className="schools"
        variants={!reduced ? staggerContainer(0.14) : undefined}
        initial={!reduced ? 'hidden' : undefined}
        whileInView="show"
        viewport={once}
      >
        {SCHOOLS.map((school) => (
          <motion.article key={school.id} className="school" data-tone={school.tone} variants={!reduced ? fadeUp : undefined}>
            <img className="school__logo" {...school.logo} alt={school.name} loading="lazy" />
            <div className="school__courses">
              {school.courses.map((c) => (
                <div key={c.id}>
                  <h3>{c.degree[lang]}</h3>
                  <p>{c.period[lang]}</p>
                  <p>{at(c.span[1]) <= TODAY ? copy.done : copy.going}</p>
                </div>
              ))}
            </div>
          </motion.article>
        ))}
      </motion.div>

      <motion.div
        className="ruler"
        role="img"
        aria-label={copy.aria}
        initial={!reduced ? 'hidden' : false}
        whileInView="show"
        viewport={once}
      >
        {TRACKS.map((c, i) => {
          const start = pos(at(c.span[0]))
          const end = pos(at(c.span[1]))
          const now = pos(TODAY)
          /* Barra que começa no fim da régua leva o nome alinhado à direita */
          const late = start > 50
          return (
            <div key={c.id} className="ruler__track">
              <span className="ruler__name" style={late ? { right: `${100 - end}%` } : { left: `${start}%` }}>
                {c.degree[lang]}
              </span>
              <motion.span
                className="ruler__bar"
                style={{ left: `${start}%`, width: `${end - start}%` }}
                variants={{
                  hidden: { clipPath: 'inset(0 100% 0 0)' },
                  show: { clipPath: 'inset(0 0% 0 0)', transition: { duration: 1.3, delay: 0.15 * i, ease: easings.reveal } },
                }}
              >
                <span className="ruler__past" style={{ width: `${(100 * (Math.min(now, end) - start)) / (end - start)}%` }} />
              </motion.span>
            </div>
          )
        })}
        <div className="ruler__years">
          {YEARS.map((y) => (
            <span key={y} style={{ left: `${pos(at(`${y}-01`))}%` }}>{y}</span>
          ))}
        </div>
        <motion.span
          className="ruler__today"
          style={{ left: `${pos(TODAY)}%` }}
          variants={{
            hidden: { opacity: 0, y: -16 },
            show: { opacity: 1, y: 0, transition: { duration: 0.7, delay: 0.9, ease: easings.reveal } },
          }}
        >
          <b>{copy.today}</b>
        </motion.span>
      </motion.div>
    </Section>
  )
}
