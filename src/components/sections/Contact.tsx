import '@/styles/contact.css'

import { motion, useReducedMotion } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import { identity } from '@/content/cv'
import { Icon, Section, SectionTitle } from '@/components/ui'
import type { IconName } from '@/components/ui'
import type { Lang } from '@/content/cv'
import { cvFile } from '@/lib/cvFile'
import { fadeUp, staggerContainer } from '@/lib/motion'

/* CONTATO — o fim do dia. Cada caminho é uma linha inteira clicável;
   o e-mail vem primeiro porque é o que mais se usa, e o currículo fecha a
   lista para quem chegou até aqui decidido. */

interface Way { icon: IconName; label: string; detail: string; href: string; download?: string }

const WAYS: Way[] = [
  { icon: 'email', label: 'E-mail', detail: identity.email, href: `mailto:${identity.email}` },
  { icon: 'linkedin', label: 'LinkedIn', detail: 'nicolas-santos-986861304', href: identity.linkedin },
  { icon: 'github', label: 'GitHub', detail: 'NicolasDev-web', href: identity.github },
  { icon: 'whatsapp', label: 'WhatsApp', detail: identity.phone, href: identity.whatsapp },
]

export function Contact() {
  const { t, i18n } = useTranslation()
  const cv = cvFile(i18n.language as Lang)
  const ways: Way[] = [...WAYS, { icon: 'cv', label: t('contact.cv'), detail: t('contact.cv_detail'), href: cv.url, download: cv.name }]
  const reduced = useReducedMotion()
  const item = !reduced ? fadeUp : undefined

  return (
    <Section id="contact" tone="noite">
      <motion.div
        className="reach"
        variants={!reduced ? staggerContainer(0.08) : undefined}
        initial={!reduced ? 'hidden' : undefined}
        whileInView="show"
        viewport={{ once: true, margin: '-80px' }}
      >
        <div className="reach__intro">
          <SectionTitle>{t('contact.title')}</SectionTitle>
          <motion.p variants={item} className="t-body-lg">{t('contact.subtitle')}</motion.p>
        </div>

        <ul className="reach__list">
          {ways.map(({ icon, label, detail, href, download }) => {
            const external = !!download || href.startsWith('http')
            return (
              <motion.li key={icon} variants={item}>
                <a className="reach__row" href={href} download={download} {...(external && { target: '_blank', rel: 'noopener noreferrer' })}>
                  <span className="reach__icon"><Icon name={icon} size={34} /></span>
                  <span className="reach__label">{label}</span>
                  <span className="reach__detail">{detail}</span>
                  <span className="reach__arrow"><Icon name="arrow" size={26} /></span>
                </a>
              </motion.li>
            )
          })}
        </ul>
      </motion.div>
    </Section>
  )
}
