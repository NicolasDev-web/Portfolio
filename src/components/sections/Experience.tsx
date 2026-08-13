import { useInView } from 'react-intersection-observer'
import { motion, useReducedMotion } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import { experience } from '@/content/cv'
import type { Lang } from '@/content/cv'
import { Section, SectionTitle, Eyebrow, Card, Tag, Parallax } from '@/components/ui'
import { SalesFunnel, EtlPipeline, KpiDashboard } from '@/components/visuals'
import { fadeUp, staggerContainer } from '@/lib/motion'

const VISUAL_MAP: Record<string, React.ComponentType<{ inView: boolean; reducedMotion: boolean; lang: Lang }>> = {
  SalesFunnel,
  EtlPipeline,
  KpiDashboard,
}

const LOGO_BASE = `${import.meta.env.BASE_URL}logos/`

/* Grade que colapsa para uma coluna sem media query — inline styles
   não têm breakpoints, então a queda vem do próprio auto-fit. */
const SPLIT_GRID = 'repeat(auto-fit, minmax(min(100%, 320px), 1fr))'

/* ============================================================
   01 — EXPERIÊNCIA

   Orçamento de motion desta seção (limite: 2 por altura de tela):
   1. Entrada escalonada dos cards (fadeUp + staggerContainer)
   2. Receita 10 — parallax das visualizações, direção alternando
      por índice
   Nada mais entra aqui.
   ============================================================ */

export function Experience() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language as Lang
  const shouldReduceMotion = useReducedMotion()

  return (
    <Section id="experience">
      <motion.div
        variants={!shouldReduceMotion ? staggerContainer() : undefined}
        initial={!shouldReduceMotion ? 'hidden' : undefined}
        whileInView="show"
        viewport={{ once: true, margin: '-80px' }}
      >
        {/* Cabeçalho assimétrico — ancorado à esquerda, medida curta */}
        <motion.div
          variants={!shouldReduceMotion ? fadeUp : undefined}
          style={{ marginBottom: 'var(--space-16)', maxWidth: 'var(--measure)' }}
        >
          <Eyebrow index="01">{t('nav.experience')}</Eyebrow>
          <SectionTitle>{t('sections.experience')}</SectionTitle>
        </motion.div>

        {/* As entradas recuam à direita do cabeçalho: a assimetria é
            estrutural, não decorativa. */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 'var(--space-12)',
            marginLeft: 'clamp(0px, 5vw, 96px)',
          }}
        >
          {experience.map((job, i) => {
            const Visual = job.visual ? VISUAL_MAP[job.visual] : null
            return (
              <ExperienceCard
                key={job.id}
                job={job}
                lang={lang}
                Visual={Visual}
                index={i}
                total={experience.length}
                shouldReduceMotion={!!shouldReduceMotion}
              />
            )
          })}
        </div>
      </motion.div>
    </Section>
  )
}

function ExperienceCard({
  job,
  lang,
  Visual,
  index,
  total,
  shouldReduceMotion,
}: {
  job: typeof experience[number]
  lang: Lang
  Visual: React.ComponentType<{ inView: boolean; reducedMotion: boolean; lang: Lang }> | null
  index: number
  total: number
  shouldReduceMotion: boolean
}) {
  const { ref, inView } = useInView({ triggerOnce: true, threshold: 0.15 })

  return (
    <motion.div
      ref={ref}
      initial={!shouldReduceMotion ? { opacity: 0, y: 24 } : undefined}
      animate={inView ? { opacity: 1, y: 0 } : undefined}
      transition={{ duration: 0.8, delay: index * 0.1, ease: [0.16, 1, 0.3, 1] }}
    >
      {/* O hover de elevação vive no primitivo Card (repouso --shadow-card
          → --shadow-float + translateY(-4px)). Não duplicar aqui. */}
      <Card
        as="article"
        style={{ padding: 'clamp(var(--space-6), 3.5vw, var(--space-12))' }}
      >
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: Visual ? SPLIT_GRID : '1fr',
            gap: 'var(--space-10)',
            alignItems: 'start',
          }}
        >
          {/* Coluna de texto */}
          <div>
            <p
              className="t-meta"
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: 'var(--space-4)',
                marginBottom: 'var(--space-4)',
              }}
            >
              <span aria-hidden="true" style={{ opacity: 0.6 }}>
                {String(index + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
              </span>
              <span>{job.period[lang]}</span>
              <span style={{ opacity: 0.7 }}>{job.location[lang]}</span>
            </p>

            <div data-logo-host style={{ marginBottom: 'var(--space-2)' }}>
              {'logo' in job && job.logo ? (
                <img
                  src={`${LOGO_BASE}${job.logo}`}
                  alt={job.company}
                  loading="lazy"
                  className="brand-logo"
                  style={{ display: 'block', height: 40, width: 'auto', objectFit: 'contain' }}
                />
              ) : (
                <h3 className="t-h2" style={{ margin: 0 }}>
                  {job.company}
                </h3>
              )}
            </div>

            <p
              className="t-body"
              style={{
                color: 'var(--text-secondary)',
                marginBottom: 'var(--space-8)',
              }}
            >
              {job.role[lang]}
            </p>

            <ul
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: 'var(--space-4)',
                marginBottom: 'var(--space-8)',
                maxWidth: 'var(--measure)',
                listStyle: 'none',
              }}
            >
              {job.bullets[lang].map((bullet, bi) => (
                <li
                  key={bi}
                  className="t-body-sm"
                  style={{
                    color: 'var(--text-secondary)',
                    position: 'relative',
                    paddingLeft: 'var(--space-8)',
                  }}
                >
                  {/* Sem cor disponível, o marcador é um traço de régua —
                      peso e forma fazem o trabalho que o matiz faria. */}
                  <span
                    aria-hidden="true"
                    style={{
                      position: 'absolute',
                      left: 0,
                      top: '0.75em',
                      width: 'var(--space-5)',
                      height: 1,
                      backgroundColor: 'var(--text-muted)',
                      display: 'block',
                    }}
                  />
                  {bullet}
                </li>
              ))}
            </ul>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-2)' }}>
              {job.tags.map(tag => (
                <Tag key={tag}>{tag}</Tag>
              ))}
            </div>
          </div>

          {/* Visualização — painel recuado dentro do card.
              Receita 10: o painel inteiro flutua, direção alternando. */}
          {Visual && (
            <Parallax offset={34} direction={index % 2 === 0 ? 'up' : 'down'}>
              <div
                style={{
                  backgroundColor: 'var(--bg-alt)',
                  border: '1px solid var(--border-hairline)',
                  borderRadius: 'var(--radius-md)',
                  padding: 'var(--space-6)',
                }}
              >
                <Visual inView={inView} reducedMotion={shouldReduceMotion} lang={lang} />
              </div>
            </Parallax>
          )}
        </div>
      </Card>
    </motion.div>
  )
}
