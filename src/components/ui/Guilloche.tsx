import { motion } from 'framer-motion'
import { easings } from '@/lib/motion'

/* Hipotrocoide: a curva das rosetas de papel-moeda e de diplomas.
   Cada certificado usa uma combinação própria, então nenhum desenho se repete. */
const ROSETTES = [
  { R: 60, r: 23, d: 40 },
  { R: 60, r: 17, d: 34 },
  { R: 60, r: 25, d: 46 },
  { R: 60, r: 13, d: 38 },
  { R: 60, r: 22, d: 28 },
  { R: 60, r: 19, d: 48 },
]

const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a)

function rosette({ R, r, d }: (typeof ROSETTES)[number]) {
  const turns = r / gcd(R, r)
  const steps = turns * 72
  const scale = 96 / (R - r + d)
  let path = ''
  for (let i = 0; i <= steps; i++) {
    const a = (i / steps) * turns * 2 * Math.PI
    const k = ((R - r) / r) * a
    const x = ((R - r) * Math.cos(a) + d * Math.cos(k)) * scale
    const y = ((R - r) * Math.sin(a) - d * Math.sin(k)) * scale
    path += `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`
  }
  return `${path}Z`
}

const PATHS = ROSETTES.map(rosette)

/** Roseta de linhas que se desenha na entrada e depois gira devagar (CSS). */
export function Guilloche({ seed, drawn, reduced }: { seed: number; drawn: boolean; reduced: boolean }) {
  return (
    <svg viewBox="-100 -100 200 200" aria-hidden="true" className="guilloche" data-spin={drawn && !reduced}>
      <motion.path
        d={PATHS[seed % PATHS.length]}
        fill="none"
        stroke="currentColor"
        strokeWidth={0.7}
        initial={!reduced ? { pathLength: 0, opacity: 0 } : false}
        animate={drawn || reduced ? { pathLength: 1, opacity: 1 } : undefined}
        transition={{ duration: 2.6, delay: seed * 0.12, ease: easings.wipe }}
      />
    </svg>
  )
}
