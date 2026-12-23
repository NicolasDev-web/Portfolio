import { useRef } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import { skills } from '@/content/cv'
import type { Lang } from '@/content/cv'
import { Section, SectionTitle, Eyebrow } from '@/components/ui'
import { chipStagger, durations, easings, fadeUp, staggerContainer } from '@/lib/motion'

/* O chip chega de baixo, um pouco torto, e assenta. */
const chipRise = {
  hidden: { opacity: 0, y: 28, rotate: -5, scale: 0.9 },
  show: { opacity: 1, y: 0, rotate: 0, scale: 1, transition: { duration: durations.reveal, ease: easings.spring } },
}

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
   2. chipStagger — entrada dos chips a 60ms, em onda
   3. Onda do cursor sobre os chips (só mouse)
   ============================================================ */

/* Alcance da onda, em px a partir do cursor */
const WAVE_RADIUS = 150

/**
 * Onda do cursor: cada chip sobe conforme a distância até o ponteiro.
 * Escreve custom properties direto no DOM (nada de re-render por
 * movimento) e usa `translate`/`scale` no CSS, que não disputam com o
 * `transform` que o framer controla na entrada.
 */
function useChipWave(enabled: boolean) {
  const ref = useRef<HTMLDivElement>(null)

  const onPointerMove = (e: React.PointerEvent) => {
    if (!enabled || e.pointerType !== 'mouse') return
    const { clientX, clientY } = e
    const chips = Array.from(ref.current?.querySelectorAll<HTMLElement>('.chip') ?? [])
    /* Lê tudo antes de escrever: um único layout por movimento. */
    const lifts = chips.map((chip) => {
      const r = chip.getBoundingClientRect()
      const d = Math.hypot(clientX - (r.left + r.width / 2), clientY - (r.top + r.height / 2))
      return Math.max(0, 1 - d / WAVE_RADIUS)
    })
    chips.forEach((chip, i) => chip.style.setProperty('--lift', lifts[i].toFixed(3)))
  }

  const onPointerLeave = () =>
    ref.current?.querySelectorAll<HTMLElement>('.chip').forEach((chip) => chip.style.setProperty('--lift', '0'))

  return { ref, onPointerMove, onPointerLeave }
}

export function Skills() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language as Lang
  const shouldReduceMotion = useReducedMotion()
  const wave = useChipWave(!shouldReduceMotion)

  return (
    <Section id="skills">
      <motion.div
        variants={!shouldReduceMotion ? staggerContainer() : undefined}
        initial={!shouldReduceMotion ? 'hidden' : undefined}
        whileInView="show"
        viewport={{ once: true, margin: '-80px' }}
        style={{ marginBottom: 'var(--head-gap)', maxWidth: 'var(--measure)' }}
      >
        <motion.div variants={!shouldReduceMotion ? fadeUp : undefined}>
          <Eyebrow index="05">{t('nav.skills')}</Eyebrow>
          <SectionTitle>{t('sections.skills')}</SectionTitle>
        </motion.div>
      </motion.div>

      <div {...wave} className="skill-wave" style={{ display: 'flex', flexDirection: 'column' }}>
        {skills.map((group) => (
          <motion.div
            key={group.category.pt}
            variants={!shouldReduceMotion ? chipStagger() : undefined}
            initial={!shouldReduceMotion ? 'hidden' : undefined}
            whileInView="show"
            viewport={{ once: true, margin: '-60px' }}
            className="skill-row"
          >
            {/* Rail de rótulo — estreito, fixo: a assimetria da linha.
                No compacto vira uma linha só: categoria à esquerda,
                contagem à direita. */}
            <div className="skill-rail">
              <p className="t-meta" style={{ color: 'var(--text-primary)' }}>
                {group.category[lang]}
              </p>
              <p className="t-meta skill-rail__count" aria-hidden="true">
                {String(group.items.length).padStart(2, '0')}
              </p>
            </div>

            {/* Linha de pills */}
            <ul className="skill-list">
              {group.items.map((item) => {
                const logo = SKILL_LOGOS[item]
                const label = lang === 'en' ? (ITEM_LABELS_EN[item] ?? item) : item

                return (
                  <motion.li
                    key={item}
                    variants={!shouldReduceMotion ? chipRise : undefined}
                    /* chip--static: é rótulo, não alvo de toque — no
                       compacto não precisa dos 44px. */
                    className="chip chip--static"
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
