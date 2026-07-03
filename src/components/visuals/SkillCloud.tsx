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

/* Marcas com logo oficial em /public/logos (nome exato do skill → arquivo) */
const SKILL_LOGOS: Record<string, string> = {
  'Power BI': 'power-bi',
  'Tableau': 'tableau',
  'Looker Studio': 'looker-studio',
  'Metabase': 'metabase',
  'Excel Avançado': 'excel',
  'Google Sheets': 'google-sheets',
  'SQL': 'sql',
  'SQL Server': 'sqlserver',
  'Python': 'python',
  'R': 'r',
  'TypeScript': 'typescript',
  'Pandas': 'pandas',
  'NumPy': 'numpy',
  'Scikit-Learn': 'scikit-learn',
  'JavaScript': 'javascript',
  'Java': 'java',
  'Salesforce': 'salesforce',
  'Databricks': 'databricks',
  'ChromaDB': 'chromadb',
  'LangChain': 'langchain',
  'Claude Code': 'claude',
  'n8n': 'n8n',
  'Ollama': 'ollama',
}

/* Skills conceituais (sem marca) → glyph genérico desenhado por categoria */
type Glyph = 'db' | 'flow' | 'ai'
const CONCEPT_GLYPHS: Record<string, Glyph> = {
  'Data Lake': 'db',
  'Validação de Dados': 'db',
  'Pentaho PDI': 'flow',
  'Pipelines': 'flow',
  'GenAI': 'ai',
  'RAG': 'ai',
  'Propensão/ML': 'ai',
}

const LOGO_BASE = `${import.meta.env.BASE_URL}logos/`

/* Glyphs inline (herdam a cor da categoria via currentColor) */
function GlyphMark({ type, size = 15 }: { type: Glyph; size?: number }) {
  const common = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.8,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true,
  }
  if (type === 'db') {
    return (
      <svg {...common}>
        <ellipse cx="12" cy="5.5" rx="7" ry="2.8" />
        <path d="M5 5.5v6c0 1.55 3.13 2.8 7 2.8s7-1.25 7-2.8v-6" />
        <path d="M5 11.5v6c0 1.55 3.13 2.8 7 2.8s7-1.25 7-2.8v-6" />
      </svg>
    )
  }
  if (type === 'flow') {
    return (
      <svg {...common}>
        <circle cx="5" cy="6" r="2.2" />
        <circle cx="19" cy="12" r="2.2" />
        <circle cx="5" cy="18" r="2.2" />
        <path d="M7 6.8 16.8 11M7 17.2 16.8 13" />
      </svg>
    )
  }
  // ai — sparkle
  return (
    <svg {...common}>
      <path d="M12 3l1.6 4.9L18.5 9l-4.9 1.6L12 15.5l-1.6-4.9L5.5 9l4.9-1.4L12 3Z" />
      <path d="M18 15l.7 2.1L21 18l-2.3.7L18 21l-.7-2.3L15 18l2.3-.6L18 15Z" />
    </svg>
  )
}

function SkillMark({ skill, color, size = 15 }: { skill: string; color: string; size?: number }) {
  const logo = SKILL_LOGOS[skill]
  if (logo) {
    return (
      <img
        src={`${LOGO_BASE}${logo}.svg`}
        alt=""
        aria-hidden="true"
        width={size}
        height={size}
        loading="lazy"
        style={{ display: 'block', objectFit: 'contain', flexShrink: 0 }}
      />
    )
  }
  const glyph = CONCEPT_GLYPHS[skill]
  if (glyph) {
    return (
      <span style={{ color, display: 'flex', flexShrink: 0 }}>
        <GlyphMark type={glyph} size={size} />
      </span>
    )
  }
  return null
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
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 7,
                    fontFamily: 'var(--font-mono)',
                    fontSize: 'var(--text-xs)',
                    fontWeight: 'var(--weight-medium)',
                    letterSpacing: 'var(--tracking-mono)',
                    padding: '5px 11px 5px 9px',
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
                    y: -2,
                    transition: { duration: 0.15 },
                  } : undefined}
                >
                  <SkillMark skill={skill} color={color} />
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
