import { useInView } from 'react-intersection-observer'
import { motion, useReducedMotion } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import { achievements } from '@/content/cv'
import type { Lang } from '@/content/cv'
import { Section, SectionTitle, Eyebrow, Tag, Parallax } from '@/components/ui'
import { Lakehouse } from '@/components/visuals'
import { fadeUp, staggerContainer } from '@/lib/motion'

const LOGO_BASE = `${import.meta.env.BASE_URL}logos/`

/* ============================================================
   03 — CONQUISTAS · FAIXA INVERSE (device 5)

   Uma das DUAS faixas inverse da página (a outra é Contact).
   É a quebra de ritmo: o Databricks Student Fellow merece o
   destaque que só a inversão total de tela dá.

   Nada aqui é recolorido à mão. A classe .inverse vira todos os
   aliases semânticos; os filhos se adaptam por usarem tokens.

   Orçamento de motion (limite: 2 por altura de tela):
   1. Entrada escalonada dos blocos
   2. Receita 10 — parallax do painel de visualização
   ============================================================ */

export function Achievements() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language as Lang
  const shouldReduceMotion = useReducedMotion()
  const { ref, inView } = useInView({ triggerOnce: true, threshold: 0.15 })

  return (
    <Section id="achievements" inverse>
      <motion.div
        ref={ref}
        variants={!shouldReduceMotion ? staggerContainer() : undefined}
        initial={!shouldReduceMotion ? 'hidden' : undefined}
        whileInView="show"
        viewport={{ once: true, margin: '-80px' }}
      >
        <motion.div
          variants={!shouldReduceMotion ? fadeUp : undefined}
          style={{ marginBottom: 'var(--head-gap)', maxWidth: 'var(--measure)' }}
        >
          <Eyebrow index="03">{t('nav.achievements')}</Eyebrow>
          <SectionTitle>{t('sections.achievements')}</SectionTitle>
        </motion.div>

        {achievements.map((item) => (
          <motion.article
            key={item.id}
            variants={!shouldReduceMotion ? fadeUp : undefined}
            style={{
              display: 'grid',
              gridTemplateColumns: item.visual
                ? 'repeat(auto-fit, minmax(min(100%, 320px), 1fr))'
                : '1fr',
              gap: 'var(--space-12)',
              alignItems: 'start',
              /* paddingBlock, não só Top: sem o respiro de baixo os tags
                 de uma conquista encostavam na régua da seguinte. */
              paddingBlock: 'var(--space-10)',
              borderTop: '1px solid var(--border-hairline)',
              marginLeft: 'var(--indent)',
            }}
          >
            {/* Texto */}
            <div style={{ minWidth: 0 }}>
              <div
                data-logo-host
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 'var(--space-4)',
                  marginBottom: 'var(--space-8)',
                }}
              >
                <span
                  style={{
                    width: 48,
                    height: 48,
                    borderRadius: 'var(--radius-md)',
                    backgroundColor: 'var(--bg-elevated)',
                    border: '1px solid var(--border-hairline)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  {/* Marca de terceiro: dessaturada em repouso, cor plena
                      na interação (regra .brand-logo do global.css). */}
                  <img
                    src={`${LOGO_BASE}${item.logo}`}
                    alt=""
                    aria-hidden="true"
                    width={26}
                    height={26}
                    className="brand-logo"
                    style={{ objectFit: 'contain' }}
                  />
                </span>

                <span style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-1)' }}>
                  <span className="t-meta" style={{ color: 'var(--text-primary)' }}>
                    {item.org}
                  </span>
                  <span className="t-meta">{item.period[lang]}</span>
                </span>
              </div>

              <h3 className="t-h1" style={{ marginBottom: 'var(--space-6)' }}>
                {item.title[lang]}
              </h3>

              <p
                className="t-body-lg"
                style={{ color: 'var(--text-secondary)', marginBottom: 'var(--space-8)' }}
              >
                {item.description[lang]}
              </p>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-2)' }}>
                {item.tags.map(tag => <Tag key={tag}>{tag}</Tag>)}
              </div>
            </div>

            {/* Visualização — receita 10 (só quando o achievement tem um visual temático) */}
            {item.visual === 'Lakehouse' && (
              <Parallax offset={40} direction="up" style={{ minWidth: 0 }}>
                <div
                  className="viz-panel"
                  style={{
                    backgroundColor: 'var(--bg-elevated)',
                    borderRadius: 'var(--radius-lg)',
                  }}
                >
                  <Lakehouse inView={inView} reducedMotion={!!shouldReduceMotion} />
                </div>
              </Parallax>
            )}
          </motion.article>
        ))}
      </motion.div>
    </Section>
  )
}
