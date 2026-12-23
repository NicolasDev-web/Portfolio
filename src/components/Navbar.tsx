import { useState, useEffect, useRef, useCallback } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { useLenis } from 'lenis/react'
import { useTranslation } from 'react-i18next'
import { Container } from '@/components/ui'
import { identity } from '@/content/cv'
import { Me } from '@/components/visuals/campo/Me'
import { easings, durations } from '@/lib/motion'
import { MQ, useMediaQuery } from '@/lib/responsive'

/* ============================================================
   NAV — Warm Editorial §7 "Nav"

   Fixa, creme com blur, hairline inferior que só aparece depois
   de 80px de rolagem. Wordmark serif à esquerda, links em mono
   meta no centro, toggle de idioma à direita.

   O hover do link NÃO troca cor — não existe cor para trocar.
   Ele varre um sublinhado da esquerda para a direita
   (--ease-micro, --dur-micro).

   O scroll é lido do Lenis, não do window: as duas fontes
   divergem durante a interpolação suave.

   ABAIXO DE 1024px os seis links não cabem ao lado do wordmark.
   Eles não encolhem: viram um menu de tela cheia numa faixa
   inverse, aberto pelo botão "Menu" que ocupa o lugar deles.
   O botão fica parado e troca de rótulo (Menu ↔ Fechar), então
   abrir e fechar acontecem sob o mesmo polegar; os links ficam
   ancorados embaixo, na zona de alcance.
   ============================================================ */

const NAV_HEIGHT = 64

/* Desktop mostra seis; o menu tem espaço para a sétima (Educação). */
const LINKS = [
  { href: '#experience', key: 'experience', desktop: true },
  { href: '#projects', key: 'projects', desktop: true },
  { href: '#achievements', key: 'achievements', desktop: true },
  { href: '#certifications', key: 'certifications', desktop: true },
  { href: '#skills', key: 'skills', desktop: true },
  { href: '#education', key: 'education', desktop: false },
  { href: '#contact', key: 'contact', desktop: true },
] as const

const MENU_ID = 'nav-menu'

/* Wordmark curto derivado do nome completo — "Nicolas Xavier" */
const parts = identity.name.split(' ')
const WORDMARK = `${parts[0]} ${parts[parts.length - 1]}`

export function Navbar() {
  const { t, i18n } = useTranslation()
  const shouldReduceMotion = useReducedMotion()
  const isMenuViewport = useMediaQuery(MQ.nav)
  const [scrolled, setScrolled] = useState(false)
  const [visible, setVisible] = useState(true)
  const [activeSection, setActiveSection] = useState<string | null>(null)
  const [menuOpen, setMenuOpen] = useState(false)
  const lastScrollY = useRef(0)
  const toggleRef = useRef<HTMLButtonElement>(null)

  const open = menuOpen && isMenuViewport

  /* Uma única chamada: devolve a instância (para scrollTo) e
     registra o callback de scroll (para esconder/mostrar). */
  const lenis = useLenis((instance) => {
    const current = instance.scroll
    setScrolled(current > 80)
    if (current < 80) {
      setVisible(true)
    } else if (current > lastScrollY.current + 8) {
      setVisible(false)
    } else if (current < lastScrollY.current - 8) {
      setVisible(true)
    }
    lastScrollY.current = current
  })

  /* Link ativo — IntersectionObserver continua valendo: o Lenis
     move o scroll nativo, então o observer enxerga tudo. */
  useEffect(() => {
    const observers: IntersectionObserver[] = []
    LINKS.forEach(({ href }) => {
      const el = document.querySelector(href)
      if (!el) return
      const obs = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) setActiveSection(href)
        },
        { rootMargin: '-30% 0px -60% 0px', threshold: 0 }
      )
      obs.observe(el)
      observers.push(obs)
    })
    return () => observers.forEach((o) => o.disconnect())
  }, [])

  const closeMenu = useCallback((restoreFocus = true) => {
    setMenuOpen(false)
    if (restoreFocus) toggleRef.current?.focus()
  }, [])

  /* Menu aberto = página parada e fora do alcance do teclado/leitor.
     `inert` no conteúdo faz o papel de focus trap sem armadilha manual:
     só a barra e o menu continuam focáveis. */
  useEffect(() => {
    if (!open) return
    const inertTargets = document.querySelectorAll<HTMLElement>('#main-content, footer')
    inertTargets.forEach((el) => el.setAttribute('inert', ''))
    const prevOverflow = document.documentElement.style.overflow
    document.documentElement.style.overflow = 'hidden'
    lenis?.stop()

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeMenu()
    }
    window.addEventListener('keydown', onKey)

    return () => {
      inertTargets.forEach((el) => el.removeAttribute('inert'))
      document.documentElement.style.overflow = prevOverflow
      lenis?.start()
      window.removeEventListener('keydown', onKey)
    }
  }, [open, lenis, closeMenu])

  const toggleLang = () => {
    const next = i18n.language === 'pt' ? 'en' : 'pt'
    i18n.changeLanguage(next)
    localStorage.setItem('portfolio-lang', next)
  }

  /* Navegação por âncora via Lenis. `scroll-behavior: smooth` saiu
     do CSS justamente para não brigar com isto. */
  const scrollToHref = (e: React.MouseEvent, href: string) => {
    const target = href === '#' ? null : document.querySelector(href)
    if (href !== '#' && !target) return
    e.preventDefault()
    if (open) {
      /* Fecha sem devolver o foco ao botão: o destino é a seção. O
         Lenis está parado pelo menu; religar antes de pedir o scroll. */
      closeMenu(false)
      document.documentElement.style.overflow = ''
      lenis?.start()
    }
    if (!lenis) {
      if (target) (target as HTMLElement).scrollIntoView()
      else window.scrollTo(0, 0)
      return
    }
    if (href === '#') lenis.scrollTo(0)
    else lenis.scrollTo(target as HTMLElement, { offset: -NAV_HEIGHT })
  }

  const underlineTransition = {
    duration: shouldReduceMotion ? 0 : durations.micro,
    ease: easings.micro,
  }

  return (
    <>
      <motion.nav
        className={`nav-bar${open ? ' inverse' : ''}`}
        data-scrolled={scrolled}
        data-menu-open={open}
        initial={!shouldReduceMotion ? { y: '-100%' } : undefined}
        /* Percentual, não px: a barra cresce com a área segura do topo
           (notch) e precisa sair inteira. Com o menu aberto ela nunca
           se esconde — carrega o botão de fechar. */
        animate={{ y: !shouldReduceMotion && !visible && !open ? '-110%' : '0%' }}
        transition={{ duration: durations.ui, ease: easings.reveal }}
      >
        {/* Skip link */}
        <a
          href="#main-content"
          style={{
            position: 'absolute',
            left: '-9999px',
            top: 'var(--space-2)',
            display: 'inline-flex',
            alignItems: 'center',
            minHeight: 44,
            padding: '0 var(--space-4)',
            backgroundColor: 'var(--text-primary)',
            color: 'var(--bg-canvas)',
            borderRadius: 'var(--radius-full)',
            fontFamily: 'var(--font-mono)',
            fontSize: 'var(--fs-meta)',
            letterSpacing: 'var(--ls-meta)',
            zIndex: 1,
          }}
          onFocus={(e) => (e.currentTarget.style.left = 'var(--gutter)')}
          onBlur={(e) => (e.currentTarget.style.left = '-9999px')}
        >
          {t('misc.skip')}
        </a>

        <Container>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 'var(--space-6)',
              height: NAV_HEIGHT,
            }}
          >
            {/* Wordmark — serif editorial, à esquerda */}
            <a
              href="#"
              onClick={(e) => scrollToHref(e, '#')}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 'var(--space-3)',
                minHeight: 44,
                fontFamily: 'var(--font-editorial)',
                fontSize: 'var(--fs-h3)',
                lineHeight: 1,
                letterSpacing: 'var(--ls-h3)',
                color: 'var(--text-primary)',
                whiteSpace: 'nowrap',
              }}
            >
              <Me bust className="nav-me" />
              {WORDMARK}
            </a>

            {/* Links — mono meta, centro */}
            <ul
              role="list"
              className="desktop-nav"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 'var(--space-6)',
                listStyle: 'none',
                margin: '0 auto',
              }}
            >
              {LINKS.filter((l) => l.desktop).map((link) => {
                const isActive = activeSection === link.href
                return (
                  <li key={link.href}>
                    <motion.a
                      href={link.href}
                      onClick={(e) => scrollToHref(e, link.href)}
                      aria-current={isActive ? 'true' : undefined}
                      initial={false}
                      animate={isActive ? 'on' : 'off'}
                      whileHover="on"
                      whileFocus="on"
                      style={{
                        position: 'relative',
                        display: 'inline-flex',
                        alignItems: 'center',
                        minHeight: 44,
                        fontFamily: 'var(--font-mono)',
                        fontSize: 'var(--fs-meta)',
                        letterSpacing: 'var(--ls-meta)',
                        color: isActive ? 'var(--text-primary)' : 'var(--text-muted)',
                        whiteSpace: 'nowrap',
                        transition: 'color var(--dur-micro) var(--ease-micro)',
                      }}
                    >
                      {t(`nav.${link.key}`)}
                      {/* Sublinhado que varre da esquerda — não há cor
                          de acento para trocar, então o movimento é o
                          estado de hover. */}
                      <motion.span
                        aria-hidden="true"
                        variants={{ off: { scaleX: 0 }, on: { scaleX: 1 } }}
                        transition={underlineTransition}
                        style={{
                          position: 'absolute',
                          left: 0,
                          right: 0,
                          bottom: 12,
                          height: 1,
                          originX: 0,
                          backgroundColor: 'var(--text-primary)',
                        }}
                      />
                    </motion.a>
                  </li>
                )
              })}
            </ul>

            <div className="nav-actions">
              {/* Toggle de idioma — chip acromático */}
              <button
                type="button"
                onClick={toggleLang}
                className="chip"
                aria-label={`Switch to ${i18n.language === 'pt' ? 'English' : 'Português'}`}
                style={{
                  minWidth: 44,
                  justifyContent: 'center',
                  cursor: 'pointer',
                }}
              >
                {i18n.language === 'pt' ? 'EN' : 'PT'}
              </button>

              {/* Abre/fecha o menu. Texto, não ícone: o sistema não
                  tem iconografia, e "Menu" dispensa adivinhação. */}
              <button
                ref={toggleRef}
                type="button"
                className="chip nav-toggle"
                aria-expanded={open}
                aria-controls={MENU_ID}
                onClick={() => (open ? closeMenu() : setMenuOpen(true))}
                style={{ justifyContent: 'center', cursor: 'pointer', minWidth: 84 }}
              >
                {open ? t('nav.close') : t('nav.menu')}
              </button>
            </div>
          </div>
        </Container>
      </motion.nav>

      {/* Irmão da barra, não filho: a barra tem transform + backdrop-filter,
          e qualquer um dos dois prenderia um position:fixed dentro dela. */}
      <AnimatePresence>
        {open && (
          <motion.div
            id={MENU_ID}
            className="nav-menu inverse"
            role="dialog"
            aria-modal="true"
            aria-label={t('nav.menu_label')}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{
              duration: shouldReduceMotion ? 0 : durations.micro,
              ease: easings.micro,
            }}
          >
            {/* Entrada: opacidade + 12px, 40ms de stagger. Curta de
                propósito — é navegação, não um reveal de conteúdo. */}
            <motion.ul
              className="nav-menu__list"
              role="list"
              initial={shouldReduceMotion ? false : 'hidden'}
              animate="show"
              variants={{ hidden: {}, show: { transition: { staggerChildren: 0.04, delayChildren: 0.04 } } }}
            >
              {LINKS.map((link, i) => {
                const isActive = activeSection === link.href
                return (
                  <motion.li
                    key={link.href}
                    variants={{
                      hidden: { opacity: 0, y: 12 },
                      show: { opacity: 1, y: 0, transition: { duration: durations.ui, ease: easings.reveal } },
                    }}
                  >
                    <a
                      href={link.href}
                      className="nav-menu__link"
                      aria-current={isActive ? 'true' : undefined}
                      onClick={(e) => scrollToHref(e, link.href)}
                    >
                      <span className="t-meta nav-menu__index" aria-hidden="true">
                        {String(i + 1).padStart(2, '0')}
                      </span>
                      <span className="nav-menu__label">{t(`nav.${link.key}`)}</span>
                    </a>
                  </motion.li>
                )
              })}
            </motion.ul>

            <div className="nav-menu__foot">
              <a href={`mailto:${identity.email}`} className="t-meta">
                {identity.email}
              </a>
              <span className="t-meta">{t('footer.place')}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
