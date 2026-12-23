import { useEffect, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { MQ, useMediaQuery } from '@/lib/responsive'
import { useTranslation } from 'react-i18next'
import { identity } from '@/content/cv'
import { Container, Button, VerticalLabel } from '@/components/ui'
import { HeroPlane } from '@/components/visuals'
import { maskLineUp, fadeUp, staggerContainer, easings, durations } from '@/lib/motion'

/* ============================================================
   HERO — Warm Editorial

   Devices em cena:
   1  cartão flutuante (.surface-float) sobre a tela creme
   2  label vertical rotacionado preso à borda esquerda
   3  sangria de display fora da tela — a única .t-display-hero
      da página inteira, e a única serif desta seção

   Orçamento de motion desta viewport = 2 receitas:
   • Receita 1 — line mask reveal (texto do cartão)
   • Receita 3 — distorção cinética do glifo (a palavra de display)
   Por isso não entram nem o MagneticButton (receita 7) nem o
   Parallax (receita 10) que o herói usava antes.
   ============================================================ */

const MELT_MS = 2000

export function Hero() {
  const { t, i18n } = useTranslation()
  const shouldReduceMotion = useReducedMotion()
  const lang = i18n.language as 'pt' | 'en'

  /* Nome com que o arquivo chega na pasta do recrutador. É também o nome
     real do PDF: a Vercel o envia no cabeçalho e ignora o `download`. */
  const cvName = lang === 'en'
    ? 'Nicolas_Santos_CV_Data-AI-Analyst_EN.pdf'
    : 'Nicolas_Santos_CV_Analista-de-Dados-e-IA_PT.pdf'

  /* PDFs comitados em public/cv/; env vars servem como override opcional.
     `||` e não `??`: uma variável definida em branco também deve
     cair no PDF do site. */
  const cvUrl = ((lang === 'en' ? import.meta.env.VITE_CV_URL_EN : import.meta.env.VITE_CV_URL_PT)
    || `${import.meta.env.BASE_URL}cv/${cvName}`) as string

  /* Layout assimétrico 5/7 no desktop; empilha no estreito.
     Media query em hook porque o layout mora em style inline. */
  const narrow = useMediaQuery('(max-width: 900px)')
  /* Compacto: o primeiro viewport precisa entregar nome, papel e CTAs.
     O respiro desktop (128px no topo, 48px entre blocos) empurrava os
     botões para baixo da dobra. */
  const compact = useMediaQuery(MQ.compact)
  /* Celular deitado: largo o bastante para o layout de duas colunas,
     mas com ~390px de altura — o respiro vertical desktop comeria um
     terço da tela. */
  const short = useMediaQuery('(max-height: 480px)')
  const tight = compact || short

  /* ---- Receita 3 — distorção cinética do glifo ----
     Um feTurbulence alimenta um feDisplacementMap; o hover dispara
     o <animate> da baseFrequency. Caro: exatamente UMA instância
     na página, e é esta. */
  const meltRef = useRef<SVGElement>(null)
  const meltTimer = useRef<number | null>(null)
  const [melting, setMelting] = useState(false)
  const [wordHover, setWordHover] = useState(false)

  useEffect(() => {
    return () => {
      if (meltTimer.current !== null) window.clearTimeout(meltTimer.current)
    }
  }, [])

  const startMelt = () => {
    setWordHover(true)
    /* Reduced motion: sem filtro — só um deslocamento de opacidade
       de 180ms, resolvido pelo estilo abaixo. */
    if (shouldReduceMotion || melting) return
    const node = meltRef.current as (SVGElement & { beginElement?: () => void }) | null
    if (!node?.beginElement) return
    setMelting(true)
    node.beginElement()
    meltTimer.current = window.setTimeout(() => setMelting(false), MELT_MS)
  }

  const endMelt = () => setWordHover(false)

  const reveal = (children: React.ReactNode, style?: React.CSSProperties) => (
    <span className="reveal-line" style={{ paddingBottom: '0.08em' }}>
      <motion.span variants={!shouldReduceMotion ? maskLineUp : undefined} style={style}>
        {children}
      </motion.span>
    </span>
  )

  return (
    <header
      id="hero"
      className="bleed-section"
      style={{
        position: 'relative',
        minHeight: '100svh',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        gap: tight ? 'var(--space-8)' : 'var(--space-12)',
        paddingTop: tight
          ? 'calc(var(--nav-height) + env(safe-area-inset-top, 0px) + var(--space-4))'
          : 'calc(64px + var(--space-16))',
        paddingBottom: tight ? 'var(--space-10)' : 'var(--space-16)',
      }}
    >
      {/* Filtro de derretimento — instância única da página */}
      <svg width="0" height="0" aria-hidden="true" focusable="false" style={{ position: 'absolute' }}>
        <defs>
          <filter id="hero-melt" x="-20%" y="-25%" width="140%" height="150%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.0001 0.0001"
              numOctaves={1}
              result="warp"
            >
              <animate
                ref={meltRef}
                attributeName="baseFrequency"
                dur="2s"
                values="0.0001 0.0001;0.02 0.008;0.0001 0.0001"
                begin="indefinite"
                fill="freeze"
              />
            </feTurbulence>
            <feDisplacementMap
              in="SourceGraphic"
              in2="warp"
              scale={28}
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </defs>
      </svg>

      {/* Device 2 — label vertical na borda esquerda (some abaixo de md) */}
      <VerticalLabel
        index="01"
        style={{
          position: 'absolute',
          left: 'var(--space-4)',
          top: '38%',
          zIndex: 1,
        }}
      >
        {t('misc.label_index')}
      </VerticalLabel>

      {/* Device 1 — cartão flutuante */}
      <Container>
        <motion.div
          className="surface-float"
          variants={!shouldReduceMotion ? staggerContainer(0.08, 0.25) : undefined}
          initial={!shouldReduceMotion ? 'hidden' : undefined}
          animate="show"
          style={{
            position: 'relative',
            display: 'grid',
            gridTemplateColumns: narrow ? '1fr' : 'minmax(0, 5fr) minmax(0, 7fr)',
            gap: 'clamp(24px, 4vw, 56px)',
            alignItems: 'center',
            padding: compact ? 'var(--space-5)' : 'clamp(24px, 3.5vw, 56px)',
          }}
        >
          {/* Coluna de texto */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: compact ? 'var(--space-5)' : 'var(--space-6)' }}>
            {/* Disponibilidade — chip acromático, ponto pulsante em tinta */}
            <motion.div variants={!shouldReduceMotion ? fadeUp : undefined}>
              <span className="chip" style={{ gap: 'var(--space-2)', cursor: 'default' }}>
                <motion.span
                  aria-hidden="true"
                  animate={!shouldReduceMotion ? { opacity: [1, 0.25, 1] } : undefined}
                  transition={{ duration: 2.4, repeat: Infinity, ease: easings.micro }}
                  style={{
                    width: 6,
                    height: 6,
                    borderRadius: 'var(--radius-full)',
                    backgroundColor: 'var(--text-primary)',
                    display: 'inline-block',
                  }}
                />
                {t('hero.available')}
              </span>
            </motion.div>

            {/* Nome — grotesk, nunca serif: a serif é só da palavra de display */}
            <h1 className="t-h1" style={{ margin: 0 }}>
              {reveal(identity.name)}
            </h1>

            {/* Papel — mono meta */}
            <p className="t-meta" style={{ margin: 0 }}>
              {reveal(identity.headline[lang])}
            </p>

            <span
              aria-hidden="true"
              style={{
                display: 'block',
                height: 1,
                width: '100%',
                backgroundColor: 'var(--border-hairline)',
              }}
            />

            {/* Tagline */}
            <p className="t-h3" style={{ margin: 0, color: 'var(--text-secondary)', maxWidth: 'var(--measure-narrow)' }}>
              {reveal(t('hero.tagline'))}
            </p>

            {/* CTAs — a lógica de CV com override por env fica intacta */}
            <motion.div
              variants={!shouldReduceMotion ? fadeUp : undefined}
              className="cta-row"
            >
              <Button href="#projects" variant="primary">
                {t('hero.cta_primary')}
              </Button>
              {cvUrl ? (
                <Button
                  href={cvUrl}
                  variant="secondary"
                  download={cvName}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {t('hero.cta_secondary')}
                </Button>
              ) : (
                <Button href={`mailto:${identity.email}`} variant="secondary">
                  {t('hero.cta_secondary')}
                </Button>
              )}
            </motion.div>

            {/* Coordenadas */}
            <motion.p
              variants={!shouldReduceMotion ? fadeUp : undefined}
              className="t-meta"
              style={{ margin: 0 }}
            >
              {t('hero.coords')}
            </motion.p>
          </div>

          {/* Viz — plano cartesiano, agora sobre cream-0 */}
          <motion.div
            variants={!shouldReduceMotion ? fadeUp : undefined}
            style={{
              height: compact ? 'clamp(200px, 58vw, 260px)' : 'clamp(280px, 42vw, 460px)',
              position: 'relative',
            }}
          >
            <HeroPlane inView reducedMotion={!!shouldReduceMotion} lang={lang} />
          </motion.div>
        </motion.div>
      </Container>

      {/* Device 3 — palavra de display, alinhada ao grid do Container.
          Único .t-display-hero da página. */}
      <Container>
        <div
          aria-hidden="true"
          style={{
            userSelect: 'none',
            lineHeight: 0,
          }}
        >
          <motion.span
            className="t-display-hero"
            onPointerEnter={startMelt}
            onPointerLeave={endMelt}
            initial={!shouldReduceMotion ? { opacity: 0 } : undefined}
            animate={{ opacity: shouldReduceMotion && wordHover ? 0.62 : 1 }}
            transition={{
              duration: shouldReduceMotion ? durations.micro : durations.reveal,
              ease: shouldReduceMotion ? easings.micro : easings.reveal,
              delay: shouldReduceMotion ? 0 : 0.5,
            }}
            style={{
              display: 'inline-block',
              color: 'var(--text-primary)',
              filter: melting ? 'url(#hero-melt)' : undefined,
              willChange: melting ? 'filter' : undefined,
            }}
          >
            {/* A palavra assenta letra por letra. */}
            {[...t('misc.hero_word')].map((char, i) => (
              <motion.span
                key={`${lang}-${i}`}
                initial={!shouldReduceMotion ? { opacity: 0, y: '0.32em', rotate: i % 2 ? 7 : -7 } : false}
                animate={{ opacity: 1, y: 0, rotate: 0 }}
                transition={{ duration: 1.1, delay: 0.55 + i * 0.09, ease: easings.reveal }}
                style={{ display: 'inline-block', transformOrigin: '50% 100%' }}
              >
                {char}
              </motion.span>
            ))}
          </motion.span>
        </div>
      </Container>

      {/* Indicador de scroll — à direita, para não centralizar nada */}
      <motion.div
        initial={!shouldReduceMotion ? { opacity: 0 } : undefined}
        animate={{ opacity: 1 }}
        transition={{ delay: shouldReduceMotion ? 0 : 1.4, duration: durations.ui, ease: easings.reveal }}
        className="scroll-cue"
        style={{
          position: 'absolute',
          right: 'var(--gutter)',
          bottom: 'var(--space-8)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 'var(--space-2)',
        }}
      >
        <span className="t-meta">{t('misc.scroll')}</span>
        <motion.span
          aria-hidden="true"
          animate={!shouldReduceMotion ? { y: [0, 6, 0] } : undefined}
          transition={{ duration: 1.6, repeat: Infinity, ease: easings.micro }}
          style={{
            display: 'block',
            width: 1,
            height: 32,
            backgroundColor: 'var(--border-strong)',
            opacity: 0.35,
          }}
        />
      </motion.div>
    </header>
  )
}
