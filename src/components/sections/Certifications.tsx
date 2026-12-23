import { useRef } from 'react'
import { motion, useInView, useReducedMotion } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import { certifications } from '@/content/cv'
import type { Certification, Lang } from '@/content/cv'
import { Section, SectionTitle, Eyebrow, Guilloche } from '@/components/ui'
import { durations, easings, fadeUp } from '@/lib/motion'

const LOGO_BASE = `${import.meta.env.BASE_URL}logos/`

/* ============================================================
   04 — CURSOS & CERTIFICAÇÕES

   Cada certificado é uma credencial: roseta de linhas própria, selo
   carimbado e papel que inclina na mão.

   Motion:
   1. Entrada — o card gira para a frente, a roseta se desenha e o selo bate
   2. Ponteiro — inclinação 3D e um brilho que segue o cursor (só mouse)
   ============================================================ */

export function Certifications() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language as Lang
  const reduced = !!useReducedMotion()

  return (
    <Section id="certifications">
      <motion.div
        variants={!reduced ? fadeUp : undefined}
        initial={!reduced ? 'hidden' : false}
        whileInView="show"
        viewport={{ once: true, margin: '-80px' }}
        style={{ marginBottom: 'var(--head-gap)', maxWidth: 'var(--measure)' }}
      >
        <Eyebrow index="04">{t('nav.certifications')}</Eyebrow>
        <SectionTitle>{t('sections.certifications')}</SectionTitle>
      </motion.div>

      <div className="cert-grid" style={{ marginLeft: 'var(--indent)' }}>
        {certifications.map((cert, i) => (
          <CredentialCard key={cert.id} cert={cert} index={i} lang={lang} reduced={reduced} label={t('misc.credential')} />
        ))}
      </div>
    </Section>
  )
}

function CredentialCard({ cert, index, lang, reduced, label }: {
  cert: Certification
  index: number
  lang: Lang
  reduced: boolean
  label: string
}) {
  const ref = useRef<HTMLDivElement>(null)
  const seen = useInView(ref, { once: true, margin: '-70px' })
  const column = index % 3

  /* Inclinação em custom properties: o CSS faz a transição e nenhum
     movimento do mouse re-renderiza a lista. */
  const tilt = (e: React.PointerEvent<HTMLElement>) => {
    if (reduced || e.pointerType !== 'mouse') return
    const el = e.currentTarget
    const r = el.getBoundingClientRect()
    const x = (e.clientX - r.left) / r.width
    const y = (e.clientY - r.top) / r.height
    el.style.setProperty('--ry', `${((x - 0.5) * 14).toFixed(2)}deg`)
    el.style.setProperty('--rx', `${((0.5 - y) * 12).toFixed(2)}deg`)
    el.style.setProperty('--mx', `${(x * 100).toFixed(1)}%`)
    el.style.setProperty('--my', `${(y * 100).toFixed(1)}%`)
  }
  const settle = (e: React.PointerEvent<HTMLElement>) => {
    e.currentTarget.style.setProperty('--rx', '0deg')
    e.currentTarget.style.setProperty('--ry', '0deg')
  }

  return (
    <div ref={ref} className="cert-slot">
      <motion.div
        style={{ height: '100%', transformPerspective: 1100, transformOrigin: '50% 100%' }}
        initial={!reduced ? { opacity: 0, y: 60, rotateX: -28 } : false}
        animate={seen || reduced ? { opacity: 1, y: 0, rotateX: 0 } : undefined}
        transition={{ duration: durations.wipe, delay: column * 0.12, ease: easings.reveal }}
      >
        <article className="cert" onPointerMove={tilt} onPointerLeave={settle} data-logo-host data-seen={seen}>
          <span className="cert__rosette">
            <Guilloche seed={index} drawn={seen} reduced={reduced} />
          </span>

          <motion.span
            className="cert__seal"
            aria-hidden="true"
            initial={!reduced ? { opacity: 0, scale: 2.1, rotate: 24 } : false}
            animate={seen || reduced ? { opacity: 1, scale: 1, rotate: -12 } : undefined}
            transition={{ duration: 0.5, delay: 0.95 + column * 0.12, ease: easings.spring }}
          >
            {cert.logo
              ? <img src={`${LOGO_BASE}${cert.logo}`} alt="" loading="lazy" className="brand-logo" />
              : <span className="cert__mark">{cert.mark}</span>}
          </motion.span>

          <p className="t-meta cert__top" aria-hidden="true">
            {label} Nº {String(index + 1).padStart(2, '0')}
          </p>

          <div className="cert__main">
            <p className="t-meta">
              {cert.org}{cert.date && ` · ${cert.date[lang]}`}
            </p>
            <h3 className="t-h3">{cert.name}</h3>
            {cert.credentialId && <p className="t-meta cert__id">ID {cert.credentialId}</p>}
          </div>

          <span className="cert__sheen" aria-hidden="true" />
        </article>
      </motion.div>
    </div>
  )
}
