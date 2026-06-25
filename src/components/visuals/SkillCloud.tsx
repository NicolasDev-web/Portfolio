import { motion, useReducedMotion } from 'framer-motion'
import { skills } from '@/content/cv'
import type { Lang } from '@/content/cv'

interface SkillCloudProps {
  reducedMotion?: boolean
  inView?: boolean
  lang?: Lang
}

const ITEM_TRANSLATIONS: Record<string, string> = {
  'Excel Avançado': 'Advanced Excel',
  'Validação de Dados': 'Data Validation',
  'Propensão/ML': 'Propensity/ML',
}

const categoryColors: Record<string, string> = {
  'BI & Visualização': 'var(--signal)',
  'BI & Visualization': 'var(--signal)',
  'Linguagens': 'var(--value)',
  'Languages': 'var(--value)',
  'ETL & Dados': 'var(--positive)',
  'ETL & Data': 'var(--positive)',
  'IA & Automação': 'var(--muted)',
  'AI & Automation': 'var(--muted)',
}

export function SkillCloud({ reducedMotion = false, inView = false, lang = 'pt' }: SkillCloudProps) {
  const shouldReduceMotion = useReducedMotion() || reducedMotion

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-8)' }}>
      {skills.map((group, gi) => {
        const catLabel = group.category[lang]
        const color = categoryColors[catLabel] ?? 'var(--muted)'

        return (
          <div key={gi}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: 'var(--space-3)',
              marginBottom: 'var(--space-4)',
            }}>
              <span style={{ width: 3, height: 16, backgroundColor: color, borderRadius: 2, display: 'block', flexShrink: 0 }} />
              <span style={{
                fontFamily: 'var(--font-mono)',
                fontSize: 'var(--text-xs)',
                fontWeight: 'var(--weight-medium)',
                letterSpacing: 'var(--tracking-wide)',
                textTransform: 'uppercase',
                color: 'var(--muted)',
              }}>
                {catLabel}
              </span>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-2)' }}>
              {group.items.map((skill, si) => {
                const label = lang === 'en' ? (ITEM_TRANSLATIONS[skill] ?? skill) : skill
                return (
                <motion.span
                  key={skill}
                  initial={!shouldReduceMotion ? { opacity: 0, scale: 0.88, y: 6 } : undefined}
                  animate={inView ? { opacity: 1, scale: 1, y: 0 } : undefined}
                  transition={{
                    duration: 0.28,
                    delay: shouldReduceMotion ? 0 : gi * 0.12 + si * 0.05,
                    ease: [0.34, 1.56, 0.64, 1],
                  }}
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: 'var(--text-xs)',
                    fontWeight: 'var(--weight-medium)',
                    letterSpacing: 'var(--tracking-mono)',
                    padding: '4px 10px',
                    borderRadius: 'var(--radius-sm)',
                    backgroundColor: 'var(--surface)',
                    border: `1px solid var(--border)`,
                    color: 'var(--ink)',
                    cursor: 'default',
                    transition: `border-color var(--duration-fast), color var(--duration-fast)`,
                  }}
                  whileHover={!shouldReduceMotion ? {
                    borderColor: color,
                    color: color,
                    transition: { duration: 0.15 },
                  } : undefined}
                >
                  {label}
                </motion.span>
                )
              })}
            </div>
          </div>
        )
      })}
    </div>
  )
}
