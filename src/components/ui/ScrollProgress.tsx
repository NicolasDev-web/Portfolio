import { motion, useReducedMotion, useScroll, useSpring } from 'framer-motion'

/** Fio de tinta no topo da tela: quanto da página já foi lido.
 *  Fica fora da Navbar porque ela se esconde ao rolar para baixo. */
export function ScrollProgress() {
  const { scrollYProgress } = useScroll()
  const shouldReduceMotion = useReducedMotion()
  const smooth = useSpring(scrollYProgress, { stiffness: 160, damping: 34, mass: 0.3 })

  return (
    <motion.div
      aria-hidden="true"
      className="scroll-progress"
      style={{ scaleX: shouldReduceMotion ? scrollYProgress : smooth }}
    />
  )
}
