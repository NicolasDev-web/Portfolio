import { useState, useEffect, useRef } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import { Container } from '@/components/ui'

const SECTIONS = ['#experience', '#projects', '#achievements', '#certifications', '#skills', '#contact']

export function Navbar() {
  const { t, i18n } = useTranslation()
  const shouldReduceMotion = useReducedMotion()
  const [scrolled, setScrolled] = useState(false)
  const [visible, setVisible] = useState(true)
  const [activeSection, setActiveSection] = useState<string | null>(null)
  const lastScrollY = useRef(0)

  useEffect(() => {
    const handler = () => {
      const current = window.scrollY
      setScrolled(current > 20)
      if (current < 80) {
        setVisible(true)
      } else if (current > lastScrollY.current + 8) {
        setVisible(false)
      } else if (current < lastScrollY.current - 8) {
        setVisible(true)
      }
      lastScrollY.current = current
    }
    window.addEventListener('scroll', handler, { passive: true })
    return () => window.removeEventListener('scroll', handler)
  }, [])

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

  const navLinks = [
    { href: '#experience', label: t('nav.experience') },
    { href: '#projects', label: t('nav.projects') },
    { href: '#achievements', label: t('nav.achievements') },
    { href: '#certifications', label: t('nav.certifications') },
    { href: '#skills', label: t('nav.skills') },
    { href: '#contact', label: t('nav.contact') },
  ]

  return (
    <motion.nav
      initial={!shouldReduceMotion ? { y: -60, opacity: 0 } : undefined}
      animate={{
        y: !shouldReduceMotion && !visible ? -80 : 0,
        opacity: 1,
      }}
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 'var(--z-nav)' as unknown as number,
        backgroundColor: scrolled ? 'rgba(20, 24, 31, 0.82)' : 'transparent',
        backdropFilter: scrolled ? 'blur(16px) saturate(1.5)' : 'none',
        borderBottom: scrolled ? '1px solid rgba(255,255,255,0.08)' : '1px solid transparent',
        transition: 'background-color 0.4s cubic-bezier(0.16,1,0.3,1), border-color 0.4s cubic-bezier(0.16,1,0.3,1), backdrop-filter 0.4s cubic-bezier(0.16,1,0.3,1)',
      }}
    >
      {/* Skip link para acessibilidade */}
      <a
        href="#experience"
        style={{
          position: 'absolute',
          left: '-9999px',
          padding: '8px 16px',
          backgroundColor: 'var(--signal)',
          color: '#fff',
          borderRadius: 'var(--radius-sm)',
          zIndex: 9999,
        }}
        onFocus={(e) => (e.currentTarget.style.left = '16px')}
        onBlur={(e) => (e.currentTarget.style.left = '-9999px')}
      >
        Pular para o conteúdo
      </a>

      <Container>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          height: 60,
        }}>
          {/* Logo */}
          <a href="#" style={{ textDecoration: 'none', lineHeight: 0 }}>
            {/* Outer layer: continuous idle float */}
            <motion.div
              animate={!shouldReduceMotion ? { y: [0, -5, 0] } : undefined}
              transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut' }}
            >
              {/* Inner layer: entry + hover interactions */}
              <motion.img
                src={`${import.meta.env.BASE_URL}logo/Gemini_Generated_Image_mc3d59mc3d59mc3d-removebg-preview.png`}
                alt="Nicolas Xavier"
                initial={!shouldReduceMotion ? { opacity: 0, scale: 0.75, rotate: -8 } : undefined}
                animate={{ opacity: 1, scale: 1, rotate: 0 }}
                transition={{ duration: 0.6, ease: [0.34, 1.56, 0.64, 1], delay: 0.2 }}
                whileHover={!shouldReduceMotion ? {
                  scale: 1.18,
                  rotate: 6,
                  filter: scrolled
                    ? 'drop-shadow(0 0 14px rgba(255,255,255,0.65))'
                    : 'drop-shadow(0 0 12px rgba(20,24,31,0.55))',
                } : undefined}
                whileTap={!shouldReduceMotion ? { scale: 0.88 } : undefined}
                style={{
                  height: 52,
                  width: 'auto',
                  display: 'block',
                  cursor: 'pointer',
                  filter: scrolled
                    ? 'drop-shadow(0 0 6px rgba(255,255,255,0.22))'
                    : 'drop-shadow(0 2px 10px rgba(20,24,31,0.38))',
                  transition: 'filter 0.35s',
                }}
              />
            </motion.div>
          </a>

          {/* Links desktop */}
          <ul
            role="list"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 'var(--space-8)',
              listStyle: 'none',
            }}
            className="desktop-nav"
          >
            {navLinks.map(link => {
              const isActive = activeSection === link.href
              const baseColor = isActive
                ? 'var(--signal)'
                : scrolled ? 'rgba(232,234,230,0.8)' : 'var(--muted)'
              return (
              <li key={link.href}>
                <a
                  href={link.href}
                  style={{
                    fontFamily: 'var(--font-body)',
                    fontSize: 'var(--text-sm)',
                    fontWeight: isActive ? 'var(--weight-semibold)' : 'var(--weight-medium)',
                    color: baseColor,
                    textDecoration: 'none',
                    transition: 'color 0.2s cubic-bezier(0.16,1,0.3,1)',
                    position: 'relative',
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.color = isActive ? 'var(--signal)' : (scrolled ? '#E8EAE6' : 'var(--ink)'))}
                  onMouseLeave={(e) => (e.currentTarget.style.color = baseColor)}
                >
                  {link.label}
                  {isActive && (
                    <span style={{
                      position: 'absolute',
                      bottom: -2,
                      left: 0,
                      right: 0,
                      height: 1,
                      backgroundColor: 'var(--signal)',
                      borderRadius: 1,
                    }} />
                  )}
                </a>
              </li>
              )
            })}

            {/* Toggle idioma */}
            <li>
              <button
                onClick={toggleLang}
                aria-label={`Switch to ${i18n.language === 'pt' ? 'English' : 'Português'}`}
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: 'var(--text-xs)',
                  fontWeight: 'var(--weight-medium)',
                  letterSpacing: 'var(--tracking-wide)',
                  textTransform: 'uppercase',
                  color: scrolled ? 'rgba(75,107,255,0.9)' : 'var(--signal)',
                  padding: '4px 10px',
                  borderRadius: 'var(--radius-sm)',
                  border: scrolled ? '1px solid rgba(75,107,255,0.9)' : '1px solid var(--signal)',
                  backgroundColor: 'transparent',
                  cursor: 'pointer',
                  transition: 'background-color var(--duration-fast), color 0.35s, border-color 0.35s',
                }}
                onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--signal-dim)')}
                onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
              >
                {i18n.language === 'pt' ? 'EN' : 'PT'}
              </button>
            </li>
          </ul>
        </div>
      </Container>
    </motion.nav>
  )
}
