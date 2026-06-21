import { useState, useEffect } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import { Container } from '@/components/ui'

export function Navbar() {
  const { t, i18n } = useTranslation()
  const shouldReduceMotion = useReducedMotion()
  const [scrolled, setScrolled] = useState(false)


  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', handler, { passive: true })
    return () => window.removeEventListener('scroll', handler)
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
    { href: '#skills', label: t('nav.skills') },
    { href: '#contact', label: t('nav.contact') },
  ]

  return (
    <motion.nav
      initial={!shouldReduceMotion ? { y: -60, opacity: 0 } : undefined}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 'var(--z-nav)' as unknown as number,
        backgroundColor: scrolled ? 'rgba(244,245,242,0.88)' : 'transparent',
        backdropFilter: scrolled ? 'blur(12px)' : 'none',
        borderBottom: scrolled ? 'var(--border-base)' : '1px solid transparent',
        transition: 'background-color 0.3s, border-color 0.3s, backdrop-filter 0.3s',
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
          {/* Logo/nome */}
          <a href="#" style={{
            fontFamily: 'var(--font-mono)',
            fontSize: 'var(--text-sm)',
            fontWeight: 'var(--weight-semibold)',
            color: 'var(--ink)',
            letterSpacing: 'var(--tracking-mono)',
            textDecoration: 'none',
          }}>
            NX<span style={{ color: 'var(--signal)' }}>.</span>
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
            {navLinks.map(link => (
              <li key={link.href}>
                <a
                  href={link.href}
                  style={{
                    fontFamily: 'var(--font-body)',
                    fontSize: 'var(--text-sm)',
                    fontWeight: 'var(--weight-medium)',
                    color: 'var(--muted)',
                    textDecoration: 'none',
                    transition: 'color var(--duration-fast)',
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--ink)')}
                  onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--muted)')}
                >
                  {link.label}
                </a>
              </li>
            ))}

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
                  color: 'var(--signal)',
                  padding: '4px 10px',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--signal)',
                  backgroundColor: 'transparent',
                  cursor: 'pointer',
                  transition: 'background-color var(--duration-fast)',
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
