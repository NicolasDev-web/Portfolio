import { motion, useReducedMotion } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import { skills } from '@/content/cv'
import type { Lang } from '@/content/cv'
import { Section, SectionTitle, Eyebrow } from '@/components/ui'
import { chipStagger, fadeUp, scaleIn, staggerContainer } from '@/lib/motion'

const LOGO_BASE = `${import.meta.env.BASE_URL}logos/`

/* Rótulos que precisam de versão em inglês (o restante é nome próprio) */
const ITEM_LABELS_EN: Record<string, string> = {
  'Excel Avançado': 'Advanced Excel',
  'Validação de Dados': 'Data Validation',
  'Propensão/ML': 'Propensity/ML',
}

/* Marcas com logo oficial em /public/logos — nome exato do skill → arquivo */
const SKILL_LOGOS: Record<string, string> = {
  'Power BI': 'power-bi.svg',
  'Tableau': 'tableau.svg',
  'Looker Studio': 'looker-studio.svg',
  'Metabase': 'metabase.svg',
  'Excel Avançado': 'excel.svg',
  'Google Sheets': 'google-sheets.svg',
  'SQL': 'sql.svg',
  'SQL Server': 'sqlserver.svg',
  'Python': 'python.svg',
  'R': 'r.svg',
  'TypeScript': 'typescript.svg',
  'JavaScript': 'javascript.svg',
  'Java': 'java.svg',
  'Pandas': 'pandas.svg',
  'NumPy': 'numpy.svg',
  'Scikit-Learn': 'scikit-learn.svg',
  'Salesforce': 'salesforce.svg',
  'Databricks': 'databricks.svg',
  'ChromaDB': 'chromadb.svg',
  'LangChain': 'langchain.svg',
  'Claude Code': 'claude.svg',
  'n8n': 'n8n.svg',
  'Ollama': 'ollama.svg',
}

/* ============================================================
   05 — STACK TÉCNICA

   Device 4 — a linha de pills. Hairline em repouso, tinta sólida
   no hover (regra .chip do global.css), 44px de altura mínima
   para o alvo de toque.

   Orçamento de motion (limite: 2 por altura de tela):
   1. Entrada do cabeçalho
   2. chipStagger — entrada dos chips a 60ms
   ============================================================ */

export function Skills() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language as Lang
  const shouldReduceMotion = useReducedMotion()

  return (
    <Section id="skills">
      <motion.div
        variants={!shouldReduceMotion ? staggerContainer() : undefined}
        initial={!shouldReduceMotion ? 'hidden' : undefined}
        whileInView="show"
        viewport={{ once: true, margin: '-80px' }}
        style={{ marginBottom: 'var(--space-16)', maxWidth: 'var(--measure)' }}
      >
        <motion.div variants={!shouldReduceMotion ? fadeUp : undefined}>
          <Eyebrow index="05">{t('nav.skills')}</Eyebrow>
          <SectionTitle>{t('sections.skills')}</SectionTitle>
        </motion.div>
      </motion.div>

      <div style={{ display: 'flex', flexDirection: 'column' }}>
        {skills.map((group) => (
          <motion.div
            key={group.category.pt}
            variants={!shouldReduceMotion ? chipStagger() : undefined}
            initial={!shouldReduceMotion ? 'hidden' : undefined}
            whileInView="show"
            viewport={{ once: true, margin: '-60px' }}
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: 'var(--space-8)',
              paddingTop: 'var(--space-10)',
              paddingBottom: 'var(--space-10)',
              borderTop: '1px solid var(--border-hairline)',
            }}
          >
            {/* Rail de rótulo — estreito, fixo: a assimetria da linha */}
            <div style={{ flex: '0 0 auto', width: 200, maxWidth: '100%' }}>
              <p className="t-meta" style={{ color: 'var(--text-primary)' }}>
                {group.category[lang]}
              </p>
              <p className="t-meta" aria-hidden="true" style={{ marginTop: 'var(--space-2)', opacity: 0.6 }}>
                {String(group.items.length).padStart(2, '0')}
              </p>
            </div>

            {/* Linha de pills */}
            <ul
              style={{
                flex: '1 1 360px',
                display: 'flex',
                flexWrap: 'wrap',
                gap: 'var(--space-3)',
                listStyle: 'none',
                margin: 0,
                padding: 0,
              }}
            >
              {group.items.map((item) => {
                const logo = SKILL_LOGOS[item]
                const label = lang === 'en' ? (ITEM_LABELS_EN[item] ?? item) : item

                return (
                  <motion.li
                    key={item}
                    variants={!shouldReduceMotion ? scaleIn : undefined}
                    className="chip"
                    data-logo-host
                    style={{
                      gap: 'var(--space-3)',
                      paddingLeft: logo ? 'var(--space-3)' : 'var(--space-4)',
                    }}
                  >
                    {logo && (
                      <img
                        src={`${LOGO_BASE}${logo}`}
                        alt=""
                        aria-hidden="true"
                        width={16}
                        height={16}
                        loading="lazy"
                        className="brand-logo"
                        style={{ objectFit: 'contain', flexShrink: 0 }}
                      />
                    )}
                    {label}
                  </motion.li>
                )
              })}
            </ul>
          </motion.div>
        ))}
      </div>
    </Section>
  )
}
