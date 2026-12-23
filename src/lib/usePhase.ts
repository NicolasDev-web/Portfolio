import { useEffect, useState } from 'react'

/** Contrato de toda animação de projeto. */
export interface ProjectVizProps {
  /** Já entrou na tela ao menos uma vez — dispara a entrada. */
  inView: boolean
  /** Está na tela AGORA — fora dela nenhum loop anda. */
  active: boolean
  reducedMotion: boolean
  lang: 'pt' | 'en'
}

/**
 * Sequência em fases, em loop: fica durations[i] ms na fase i.
 * Fora da tela (running=false) o relógio para na fase atual.
 * Com movimento reduzido devolve sempre finalPhase, sem timer.
 */
export function usePhase(
  durations: readonly number[],
  { running, reduced, finalPhase }: { running: boolean; reduced: boolean; finalPhase: number },
): number {
  const [phase, setPhase] = useState(0)
  const ms = durations[phase]
  const count = durations.length

  useEffect(() => {
    if (!running || reduced) return
    const timer = window.setTimeout(() => setPhase((p) => (p + 1) % count), ms)
    return () => window.clearTimeout(timer)
  }, [phase, running, reduced, ms, count])

  return reduced ? finalPhase : phase
}
