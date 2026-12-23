import '@/styles/contact.css'

import { motion, useReducedMotion } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import { identity } from '@/content/cv'
import { Icon, Section, SectionTitle } from '@/components/ui'
import type { IconName } from '@/components/ui'
import { fadeUp, staggerContainer } from '@/lib/motion'

/* CONTATO — o fim do dia. Quatro caminhos, cada um uma linha inteira
   clicável; o e-mail vem primeiro porque é o que mais se usa. */

const WAYS: { icon: IconName; label: string; detail: string; href: string }[] = [
  { icon: 'email', label: 'E-mail', detail: identity.email, href: `mailto:${identity.email}` },
  { icon: 'linkedin', label: 'LinkedIn', detail: 'nicolas-santos-986861304', href: identity.linkedin },
  { icon: 'github', label: 'GitHub', detail: 'NicolasDev-web', href: identity.github },
  { icon: 'whatsapp', label: 'WhatsApp', detail: identity.phone, href: identity.whatsapp },
]

export function Contact() {
  const { t } = useTranslation()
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
          {WAYS.map(({ icon, label, detail, href }) => {
            const external = href.startsWith('http')
            return (
              <motion.li key={icon} variants={item}>
                <a className="reach__row" href={href} {...(external && { target: '_blank', rel: 'noopener noreferrer' })}>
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
