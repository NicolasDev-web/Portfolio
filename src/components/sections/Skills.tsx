import '@/styles/skills.css'

import { useEffect, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import { achievements, experience, projects, skills } from '@/content/cv'
import type { Lang } from '@/content/cv'
import { Section, SectionTitle } from '@/components/ui'
import { fadeUp, staggerContainer } from '@/lib/motion'

/* STACK — quatro canteiros e, do lado, os lugares onde cada ferramenta foi
   usada. Escolher uma ferramenta puxa as linhas até eles; escolher um lugar
   acende as ferramentas dele. Só há ligação quando o cv.ts a comprova. */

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

/** Nomes diferentes, no CV, para a mesma ferramenta */
const ALSO: Record<string, string[]> = {
  'Propensão/ML': ['ML'],
  'GenAI': ['LLM tool calling', 'Vercel AI SDK'],
}

/** Provas que estão no texto do CV, e não nas tags */
const FROM_TEXT: Record<string, string[]> = {
  'Data Lake': ['mrv'],
  'Validação de Dados': ['accord'],
  'Databricks': ['databricks'],
}

const fellow = achievements.find((a) => a.id === 'databricks')!

const PLACES: { id: string; name: Record<Lang, string>; tags: readonly string[] }[] = [
  ...experience.map((j) => ({ id: j.id, name: { pt: j.company, en: j.company }, tags: j.tags })),
  { id: fellow.id, name: fellow.title, tags: [] },
  ...projects.map((p) => ({ id: p.id, name: p.title, tags: p.tags })),
]

const USES: Record<string, string[]> = Object.fromEntries(
  skills.flatMap((g) => g.items.map((item) => {
    const names = [item, ...(ALSO[item] ?? [])].map((n) => n.toLowerCase())
    return [item, PLACES.filter((p) => FROM_TEXT[item]?.includes(p.id) || p.tags.some((tag) => names.includes(tag.toLowerCase()))).map((p) => p.id)]
  })),
)

type Pick = { kind: 'skill' | 'place'; id: string }

const COPY = {
  pt: { places: 'Onde usei', used: 'usado em', hint: 'Escolha uma ferramenta para ver onde ela entrou, ou um lugar para ver o que usei nele.' },
  en: { places: 'Where I used it', used: 'used in', hint: 'Pick a tool to see where it was used, or a place to see what I used there.' },
} as const

export function Skills() {
  const { t, i18n } = useTranslation()
  const lang = i18n.language as Lang
  const copy = COPY[lang]
  const reduced = !!useReducedMotion()
  const [pick, setPick] = useState<Pick>({ kind: 'skill', id: 'Python' })

  const links = pick.kind === 'skill'
    ? USES[pick.id].map((place) => ({ skill: pick.id, place }))
    : Object.keys(USES).filter((s) => USES[s].includes(pick.id)).map((skill) => ({ skill, place: pick.id }))
  const litSkills = new Set(pick.kind === 'skill' ? [pick.id] : links.map((l) => l.skill))
  const litPlaces = new Set(pick.kind === 'place' ? [pick.id] : links.map((l) => l.place))

  /* Os canteiros sobem ao entrar; as linhas esperam eles pararem */
  const [settled, setSettled] = useState(reduced)

  const board = useRef<HTMLDivElement>(null)
  const wires = useRef<SVGSVGElement>(null)
  /* Fios que estavam na tela antes desta escolha: chave → desenho */
  const before = useRef(new Map<string, string>())
  const hover = useRef(0)
  useEffect(() => () => window.clearTimeout(hover.current), [])

  /* As linhas dependem de onde o navegador pôs cada item: são medidas e
     escritas direto no SVG, sem outra renderização. */
  useEffect(() => {
    const root = board.current
    const svg = wires.current
    if (!root || !svg || !settled) return
    const draw = () => {
      const o = root.getBoundingClientRect()
      svg.querySelectorAll<SVGPathElement>('path:not([data-gone])').forEach((path) => {
        const from = root.querySelector(`[data-skill="${CSS.escape(path.dataset.from!)}"]`)?.getBoundingClientRect()
        const to = root.querySelector(`[data-place="${path.dataset.to}"]`)?.getBoundingClientRect()
        if (!from || !to) return
        const [x1, y1] = [from.right - o.left + 4, from.top + from.height / 2 - o.top]
        const [x2, y2] = [to.left - o.left, to.top + to.height / 2 - o.top]
        const bend = Math.max(40, (x2 - x1) * 0.5)
        path.setAttribute('d', `M${x1} ${y1}C${x1 + bend} ${y1} ${x2 - bend} ${y2} ${x2} ${y2}`)
      })
    }
    draw()
    /* Só o que muda se mexe: o fio que continua fica, o novo se desenha e o
       antigo recolhe para a ferramenta de onde saiu. */
    const old = before.current
    const now = new Map<string, string>()
    let fresh = 0
    svg.querySelectorAll<SVGPathElement>('path:not([data-gone])').forEach((path) => {
      const key = `${path.dataset.from}>${path.dataset.to}`
      now.set(key, path.getAttribute('d') ?? '')
      if (reduced || old.has(key)) return
      path.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 620, delay: fresh++ * 45, easing: 'cubic-bezier(0.16, 1, 0.3, 1)', fill: 'backwards' })
    })
    if (!reduced) {
      old.forEach((d, key) => {
        if (now.has(key) || !d) return
        const gone = document.createElementNS('http://www.w3.org/2000/svg', 'path')
        gone.dataset.gone = ''
        gone.setAttribute('d', d)
        gone.setAttribute('pathLength', '1')
        gone.setAttribute('stroke-dasharray', '1')
        svg.append(gone)
        gone.animate([{ strokeDashoffset: 0 }, { strokeDashoffset: 1 }], { duration: 240, easing: 'cubic-bezier(0.7, 0, 0.84, 0)', fill: 'forwards' }).onfinish = () => gone.remove()
      })
    }
    before.current = now
    const watch = new ResizeObserver(draw)
    watch.observe(root)
    return () => watch.disconnect()
  }, [pick, lang, reduced, settled])

  const choose = (next: Pick) => ({
    /* Uma espera curta: atravessar a lista com o mouse não troca a cada item. */
    onPointerEnter: (e: React.PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      window.clearTimeout(hover.current)
      hover.current = window.setTimeout(() => setPick(next), 80)
    },
    onPointerLeave: () => window.clearTimeout(hover.current),
    onFocus: () => setPick(next),
    onClick: () => setPick(next),
  })

  const placeName = (id: string) => PLACES.find((p) => p.id === id)!.name[lang]
  const skillName = (item: string) => (lang === 'en' ? (ITEM_LABELS_EN[item] ?? item) : item)

  return (
    <Section id="skills" tone="vala">
      <div className="stack__head">
        <SectionTitle>{t('sections.skills')}</SectionTitle>
        <p>{copy.hint}</p>
      </div>

      <div ref={board} className="stack">
        <motion.div
          className="stack__beds"
          variants={!reduced ? staggerContainer(0.1) : undefined}
          initial={!reduced ? 'hidden' : false}
          whileInView="show"
          viewport={{ once: true, margin: '-80px' }}
          onAnimationComplete={() => setSettled(true)}
        >
          {skills.map((group) => (
            <motion.div key={group.category.pt} className="bed" variants={!reduced ? fadeUp : undefined}>
              <h3>{group.category[lang]}</h3>
              <ul>
                {group.items.map((item) => {
                  const logo = SKILL_LOGOS[item]
                  const used = USES[item]
                  const inside = (
                    <>
                      <span className="tool__disc" data-logo-host>
                        {logo ? <img src={`${LOGO_BASE}${logo}`} alt="" width={24} height={24} loading="lazy" className="brand-logo" /> : <Sprout />}
                      </span>
                      {skillName(item)}
                    </>
                  )
                  return (
                    <li key={item}>
                      {used.length ? (
                        <button
                          type="button"
                          className="tool"
                          data-skill={item}
                          data-on={litSkills.has(item)}
                          aria-pressed={pick.kind === 'skill' && pick.id === item}
                          aria-label={`${skillName(item)}, ${copy.used} ${used.map(placeName).join(', ')}`}
                          {...choose({ kind: 'skill', id: item })}
                        >
                          {inside}
                        </button>
                      ) : (
                        <span className="tool">{inside}</span>
                      )}
                    </li>
                  )
                })}
              </ul>
            </motion.div>
          ))}
        </motion.div>

        <div className="stack__places">
          <h3>{copy.places}</h3>
          <ul>
            {PLACES.map((p) => (
              <li key={p.id}>
                <button type="button" className="place" data-place={p.id} data-on={litPlaces.has(p.id)} aria-pressed={pick.kind === 'place' && pick.id === p.id} {...choose({ kind: 'place', id: p.id })}>
                  {p.name[lang]}
                </button>
              </li>
            ))}
          </ul>
        </div>

        <svg ref={wires} className="stack__wires" aria-hidden="true">
          {links.map((l) => (
            <path key={`${l.skill}-${l.place}`} data-from={l.skill} data-to={l.place} pathLength={1} strokeDasharray="1" />
          ))}
        </svg>
      </div>
    </Section>
  )
}

/** Broto no lugar da logo, para o que não é marca */
function Sprout() {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
      <path d="M12 21V11M12 13Q4 13 4 5Q12 5 12 13ZM12 11Q12 4 20 4Q20 11 12 11Z" fill="var(--ground-2)" stroke="var(--ink-800)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
