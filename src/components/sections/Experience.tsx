import { useInView } from 'react-intersection-observer'
import { motion, useReducedMotion } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import { experience } from '@/content/cv'
import type { Lang } from '@/content/cv'
import { Section, SectionTitle, Eyebrow, Card, Tag, Parallax } from '@/components/ui'
import { SalesFunnel, EtlPipeline, KpiDashboard } from '@/components/visuals'
import { fadeUp, staggerContainer } from '@/lib/motion'

const VISUAL_MAP: Record<string, React.ComponentType<{ inView: boolean; reducedMotion: boolean }>> = {
  SalesFunnel,
  EtlPipeline,
  KpiDashboard,
}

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
        <motion.div variants={!shouldReduceMotion ? fadeUp : undefined} style={{ marginBottom: 'var(--space-12)' }}>
          <Eyebrow>{t('sections.experience')}</Eyebrow>
          <SectionTitle>{t('sections.experience')}</SectionTitle>
        </motion.div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-8)' }}>
          {experience.map((job, i) => {
            const Visual = job.visual ? VISUAL_MAP[job.visual] : null
            return (
              <ExperienceCard
                key={job.id}
                job={job}
                lang={lang}
                Visual={Visual}
                index={i}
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
  shouldReduceMotion,
}: {
  job: typeof experience[number]
  lang: Lang
  Visual: React.ComponentType<{ inView: boolean; reducedMotion: boolean }> | null
  index: number
  shouldReduceMotion: boolean
}) {
  const { ref, inView } = useInView({ triggerOnce: true, threshold: 0.15 })

  return (
    <motion.div
      ref={ref}
      initial={!shouldReduceMotion ? { opacity: 0, y: 24 } : undefined}
      animate={inView ? { opacity: 1, y: 0 } : undefined}
      transition={{ duration: 0.5, delay: index * 0.1, ease: [0.16, 1, 0.3, 1] }}
      whileHover={!shouldReduceMotion ? { y: -3 } : undefined}
      style={{ willChange: 'transform' }}
    >
      <Card as="article">
        <div style={{
          display: 'grid',
          gridTemplateColumns: Visual ? '1fr 1fr' : '1fr',
          gap: 'var(--space-8)',
          alignItems: 'start',
        }}>
          {/* Conteúdo textual */}
          <div>
            <div style={{ marginBottom: 'var(--space-4)' }}>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 'var(--space-3)', flexWrap: 'wrap', marginBottom: 'var(--space-1)' }}>
                <h3 style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: 'var(--text-lg)',
                  fontWeight: 'var(--weight-semibold)',
                }}>
                  {job.company}
                </h3>
                <span style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: 'var(--text-xs)',
                  color: 'var(--muted-2)',
                  letterSpacing: 'var(--tracking-mono)',
                }}>
                  {job.period[lang]}
                </span>
              </div>
              <p style={{
                fontFamily: 'var(--font-display)',
                fontSize: 'var(--text-base)',
                color: 'var(--muted)',
                fontWeight: 'var(--weight-medium)',
              }}>
                {job.role[lang]}
              </p>
            </div>

            <ul style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 'var(--space-2)',
              paddingLeft: 'var(--space-4)',
              marginBottom: 'var(--space-5)',
            }}>
              {job.bullets[lang].map((bullet, bi) => (
                <li key={bi} style={{
                  fontSize: 'var(--text-sm)',
                  color: 'var(--ink)',
                  lineHeight: 'var(--leading-normal)',
                  listStyleType: 'none',
                  position: 'relative',
                  paddingLeft: 'var(--space-4)',
                }}>
                  <span style={{
                    position: 'absolute',
                    left: 0,
                    top: '0.55em',
                    width: 4,
                    height: 4,
                    borderRadius: '50%',
                    backgroundColor: 'var(--signal)',
                    display: 'block',
                  }} />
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

          {/* Visualização */}
          {Visual && (
            <div style={{ borderLeft: 'var(--border-base)', paddingLeft: 'var(--space-6)' }}>
              <Parallax offset={34} direction={index % 2 === 0 ? 'up' : 'down'}>
                <Visual inView={inView} reducedMotion={shouldReduceMotion} />
              </Parallax>
            </div>
          )}
        </div>
      </Card>
    </motion.div>
  )
}
