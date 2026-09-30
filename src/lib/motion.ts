/* ============================================================
   MOTION — Warm Editorial
   As 10 receitas do sistema traduzidas para framer-motion.

   Regras que não se negociam:
   - Nunca um ease/ease-in-out/linear pelado. Sempre um token.
     (Única exceção: linear na translação do marquee infinito.)
   - No máximo DUAS receitas ativas por altura de viewport.
   - Toda receita cujo repouso é invisível precisa resolver para o
     estado FINAL sob prefers-reduced-motion, não para o escondido.
   ============================================================ */

import type { Variants } from 'framer-motion'
import { MQ } from '@/lib/responsive'

/* ------------------------------------------------------------
   ESCALA COMPACTA
   As mesmas receitas, com menos curso e menos tempo em tela estreita.

   Num celular o conteúdo entra em viewport muito mais vezes por
   rolagem (coluna única, blocos menores) e o dedo já está em
   movimento: um reveal de 800ms com 20px de curso ainda está
   assentando quando o bloco sai de cena. Encurtar mantém a receita
   legível como a MESMA receita, só que no ritmo do gesto.

   Lido uma vez, no carregamento: variants são objetos estáticos e
   girar o aparelho não justifica reconstruí-los.
   ------------------------------------------------------------ */
const COMPACT = typeof window !== 'undefined' && window.matchMedia(MQ.compact).matches

/* Curvas — espelham as custom properties de tokens.css */
export const easings = {
  /* --ease-reveal — toda entrada. Sai rápido, assenta longo. */
  reveal: [0.16, 1, 0.3, 1] as [number, number, number, number],
  /* --ease-wipe — cortinas, sweeps de clip-path */
  wipe: [0.76, 0, 0.24, 1] as [number, number, number, number],
  /* --ease-micro — hover, foco, mudanças pequenas de estado */
  micro: [0.33, 1, 0.68, 1] as [number, number, number, number],
  /* --ease-exit — só para sair da tela */
  exit: [0.7, 0, 0.84, 0] as [number, number, number, number],

  /* Aliases retrocompatíveis (as curvas já coincidiam) */
  outExpo: [0.16, 1, 0.3, 1] as [number, number, number, number],
  inExpo: [0.7, 0, 0.84, 0] as [number, number, number, number],
  spring: [0.34, 1.56, 0.64, 1] as [number, number, number, number],
  inOut: [0.45, 0, 0.55, 1] as [number, number, number, number],
} as const

/* Durações — em segundos (framer), espelhando os ms dos tokens */
export const durations = {
  micro: 0.18,
  ui: COMPACT ? 0.26 : 0.32,
  reveal: COMPACT ? 0.55 : 0.8,
  wipe: COMPACT ? 0.8 : 1.1,
  page: 1.4,

  /* Aliases retrocompatíveis */
  fast: 0.18,
  base: 0.32,
  slow: COMPACT ? 0.55 : 0.8,
  long: COMPACT ? 0.55 : 0.8,
  crawl: 1.2,
} as const

/* Curso das entradas (px). Pequeno de propósito: opacidade + um
   deslocamento curto, nunca elementos viajando pela tela. */
export const travel = {
  y: COMPACT ? 12 : 20,
  x: COMPACT ? 12 : 24,
} as const

/* Staggers */
export const staggers = {
  char: 0.022,
  line: COMPACT ? 0.06 : 0.08,
  gridItem: COMPACT ? 0.04 : 0.06,
} as const

/* ============================================================
   CONTAINERS DE ORQUESTRAÇÃO
   ============================================================ */

export const staggerContainer = (stagger: number = staggers.line, delay: number = 0.1): Variants => ({
  hidden: {},
  show: {
    transition: {
      staggerChildren: stagger,
      delayChildren: delay,
    },
  },
})

/* Reveal orquestrado — seções de conquista/projeto, stagger mais lento */
export const orchestratedReveal = (delay: number = 0.15): Variants => ({
  hidden: {},
  show: {
    transition: {
      staggerChildren: COMPACT ? 0.1 : 0.15,
      delayChildren: delay,
    },
  },
})

/* Linha de chips — device 4, stagger de 60ms */
export const chipStagger = (delay: number = 0.1): Variants => ({
  hidden: {},
  show: {
    transition: {
      staggerChildren: staggers.gridItem,
      delayChildren: delay,
    },
  },
})

/* ============================================================
   RECEITA 1 — LINE MASK REVEAL
   O workhorse. Alcance este antes de qualquer coisa mais elaborada.

   Markup: <span className="reveal-line"><motion.span variants={maskLineUp}/></span>
   O pai .reveal-line faz o overflow:hidden; o filho sobe de 110% a 0.
   ============================================================ */

export const maskLineUp: Variants = {
  hidden: { y: '110%' },
  show: {
    y: '0%',
    transition: { duration: durations.reveal, ease: easings.reveal },
  },
}

/* ============================================================
   RECEITA 2 — CHEVRON / CURTAIN WIPE
   O quinto ponto do polígono é o ápice do chevron — é ele que faz
   isto ler como a referência bege em vez de um wipe comum.
   ============================================================ */

export const chevronWipe: Variants = {
  hidden: { clipPath: 'polygon(100% 0, 100% 0, 100% 100%, 100% 100%, 100% 50%)' },
  show: {
    clipPath: 'polygon(0% 0, 100% 0, 100% 100%, 0% 100%, -12% 50%)',
    transition: { duration: durations.wipe, ease: easings.wipe },
  },
}

/* ============================================================
   RECEITA 9 — IMAGE REVEAL
   Duas partes com durações propositalmente dessincronizadas: a
   imagem assenta DEPOIS que a máscara termina. É esse descasamento
   que dá o peso.
   ============================================================ */

export const imageRevealWrap: Variants = {
  hidden: { clipPath: 'inset(100% 0 0 0)' },
  show: {
    clipPath: 'inset(0% 0 0 0)',
    transition: { duration: COMPACT ? 0.7 : 1.0, ease: easings.reveal },
  },
}

export const imageRevealInner: Variants = {
  hidden: { scale: 1.15 },
  show: {
    scale: 1,
    transition: { duration: COMPACT ? 0.85 : 1.2, ease: easings.reveal },
  },
}

/* ============================================================
   VARIANTES DE APOIO
   ============================================================ */

/* Fade + sobe levemente — ainda útil para elementos que não são
   linhas de texto (cards, blocos). Para texto, prefira maskLineUp. */
export const fadeUp: Variants = {
  hidden: { opacity: 0, y: travel.y },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: durations.reveal, ease: easings.reveal },
  },
}

export const fadeIn: Variants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { duration: durations.reveal, ease: easings.reveal },
  },
}

export const slideInLeft: Variants = {
  hidden: { opacity: 0, x: -travel.x },
  show: {
    opacity: 1,
    x: 0,
    transition: { duration: durations.reveal, ease: easings.reveal },
  },
}

/* Draw de path SVG — usado pelas visualizações */
export const drawPath: Variants = {
  hidden: { pathLength: 0, opacity: 0 },
  show: {
    pathLength: 1,
    opacity: 1,
    transition: { duration: durations.crawl, ease: easings.inOut },
  },
}

/* Scale in — chips e badges */
export const scaleIn: Variants = {
  hidden: { opacity: 0, scale: 0.88 },
  show: {
    opacity: 1,
    scale: 1,
    transition: { duration: durations.ui, ease: easings.micro },
  },
}

/* Reveal de linha horizontal (clip-path) — réguas, underlines */
export const revealLine: Variants = {
  hidden: { clipPath: 'inset(0 100% 0 0)' },
  show: {
    clipPath: 'inset(0 0% 0 0)',
    transition: { duration: durations.reveal, ease: easings.reveal },
  },
}

/* Count-up de KPI — o fade; a contagem numérica fica no componente */
export const countUp: Variants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { duration: durations.ui, ease: easings.reveal } },
}
