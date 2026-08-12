import { useState, useEffect, useRef } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { useLenis } from 'lenis/react'
import { useTranslation } from 'react-i18next'
import { Container } from '@/components/ui'
import { identity } from '@/content/cv'
import { easings, durations } from '@/lib/motion'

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
   ============================================================ */

const SECTIONS = ['#experience', '#projects', '#achievements', '#certifications', '#skills', '#contact']

const NAV_HEIGHT = 64

/* Wordmark curto derivado do nome completo — "Nicolas Xavier" */
const parts = identity.name.split(' ')
const WORDMARK = `${parts[0]} ${parts[parts.length - 1]}`

export function Navbar() {
  const { t, i18n } = useTranslation()
  const shouldReduceMotion = useReducedMotion()
  const [scrolled, setScrolled] = useState(false)
  const [visible, setVisible] = useState(true)
  const [activeSection, setActiveSection] = useState<string | null>(null)
  const lastScrollY = useRef(0)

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
    SECTIONS.forEach((href) => {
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
    if (!lenis) {
      if (target) (target as HTMLElement).scrollIntoView()
      else window.scrollTo(0, 0)
      return
    }
    if (href === '#') lenis.scrollTo(0)
    else lenis.scrollTo(target as HTMLElement, { offset: -NAV_HEIGHT })
  }

  const navLinks = [
    { href: '#experience', label: t('nav.experience') },
    { href: '#projects', label: t('nav.projects') },
    { href: '#achievements', label: t('nav.achievements') },
    { href: '#certifications', label: t('nav.certifications') },
    { href: '#skills', label: t('nav.skills') },
    { href: '#contact', label: t('nav.contact') },
  ]

  const underlineTransition = {
    duration: shouldReduceMotion ? 0 : durations.micro,
    ease: easings.micro,
  }

  return (
    <motion.nav
      initial={!shouldReduceMotion ? { y: -NAV_HEIGHT } : undefined}
      animate={{ y: !shouldReduceMotion && !visible ? -(NAV_HEIGHT + 16) : 0 }}
      transition={{ duration: durations.ui, ease: easings.reveal }}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 'var(--z-nav)' as unknown as number,
        /* color-mix mantém o token como fonte da cor e ainda deixa
           o backdrop-filter ter o que borrar. Nenhum hex cru. */
        backgroundColor: 'color-mix(in srgb, var(--bg-canvas) 82%, transparent)',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        borderBottom: '1px solid',
        borderBottomColor: scrolled ? 'var(--border-hairline)' : 'transparent',
        transition: 'border-color var(--dur-ui) var(--ease-micro)',
      }}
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
          textTransform: 'uppercase',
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
              minHeight: 44,
              fontFamily: 'var(--font-editorial)',
              fontSize: 'var(--fs-h3)',
              lineHeight: 1,
              letterSpacing: 'var(--ls-h3)',
              color: 'var(--text-primary)',
              whiteSpace: 'nowrap',
            }}
          >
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
            {navLinks.map((link) => {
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
                      textTransform: 'uppercase',
                      color: isActive ? 'var(--text-primary)' : 'var(--text-muted)',
                      whiteSpace: 'nowrap',
                      transition: 'color var(--dur-micro) var(--ease-micro)',
                    }}
                  >
                    {link.label}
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

          {/* Toggle de idioma — chip acromático, à direita */}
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
        </div>
      </Container>
    </motion.nav>
  )
}
