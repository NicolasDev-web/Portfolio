import '@/styles/work.css'

import { useRef } from 'react'
import { motion, useInView, useReducedMotion } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import { certifications } from '@/content/cv'
import type { Certification, Lang } from '@/content/cv'
import { Section, SectionTitle } from '@/components/ui'
import { CodeMower, GanttHedges, HealthPlot, OrderingTerraces, TalkingIslands, WindowAndCellar } from '@/components/visuals/campo/certs'
import type { SceneProps } from '@/components/visuals/campo/base'
import { durations, easings } from '@/lib/motion'

const LOGO_BASE = `${import.meta.env.BASE_URL}logos/`

/* CURSOS & CERTIFICAÇÕES — seis cards quadrados, cada curso virado paisagem,
   com o nome dentro da arte. Com o mouse, o card inclina na mão. */

const SCENES: Record<string, { Visual: React.ComponentType<SceneProps>; dark?: boolean }> = {
  'pmi-genai': { Visual: GanttHedges },
  'ai-fluency': { Visual: TalkingIslands, dark: true },
  'databricks-fundamentals': { Visual: OrderingTerraces },
  'claude-code-101': { Visual: CodeMower },
  'fiocruz-sus': { Visual: HealthPlot },
  'digital-college-fullstack': { Visual: WindowAndCellar },
}

export function Certifications() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language as Lang
  const reduced = !!useReducedMotion()

  return (
    <Section id="certifications">
      <div style={{ marginBottom: 'var(--head-gap)' }}>
        <SectionTitle>{t('sections.certifications')}</SectionTitle>
      </div>
      <div className="courses">
        {certifications.map((cert, i) => <Course key={cert.id} cert={cert} column={i % 3} lang={lang} reduced={reduced} />)}
      </div>
    </Section>
  )
}

function Course({ cert, column, lang, reduced }: { cert: Certification; column: number; lang: Lang; reduced: boolean }) {
  const ref = useRef<HTMLElement>(null)
  const seen = useInView(ref, { once: true, margin: '-70px' })
  const live = useInView(ref, { amount: 0.2 })
  const { Visual, dark } = SCENES[cert.id]

  /* Inclinação em custom properties: o CSS faz a transição e nenhum
     movimento do mouse re-renderiza a lista. */
  const tilt = (e: React.PointerEvent<HTMLElement>) => {
    if (reduced || e.pointerType !== 'mouse') return
    const el = e.currentTarget
    const r = el.getBoundingClientRect()
    el.style.setProperty('--ry', `${(((e.clientX - r.left) / r.width - 0.5) * 13).toFixed(2)}deg`)
    el.style.setProperty('--rx', `${((0.5 - (e.clientY - r.top) / r.height) * 11).toFixed(2)}deg`)
  }
  const settle = (e: React.PointerEvent<HTMLElement>) => {
    e.currentTarget.style.setProperty('--rx', '0deg')
    e.currentTarget.style.setProperty('--ry', '0deg')
  }

  return (
    <article ref={ref} className="course">
      <motion.div
        style={{ transformPerspective: 1100, transformOrigin: '50% 100%' }}
        initial={!reduced ? { opacity: 0, y: 60, rotateX: -24 } : false}
        animate={seen || reduced ? { opacity: 1, y: 0, rotateX: 0 } : undefined}
        transition={{ duration: durations.wipe, delay: column * 0.12, ease: easings.reveal }}
      >
        <div className="field-art course__art" data-dark={dark} onPointerMove={tilt} onPointerLeave={settle}>
          <Visual live={live && !reduced} />
          <h3 className="field-art__title course__name">{cert.name}</h3>
        </div>
        <div className="course__meta" data-logo-host>
          <span className="course__seal" aria-hidden="true">
            {cert.logo ? <img src={`${LOGO_BASE}${cert.logo}`} alt="" loading="lazy" className="brand-logo" /> : cert.mark}
          </span>
          <p>
            <strong>{cert.org}</strong>
            {cert.date?.[lang]}{cert.date && cert.credentialId && ', '}{cert.credentialId && `ID ${cert.credentialId}`}
          </p>
        </div>
      </motion.div>
    </article>
  )
}
