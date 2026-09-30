/* ============================================================
   RESPONSIVE — dois hooks, duas perguntas diferentes.

   useMediaQuery     → "como é a VIEWPORT?"  (navegação, layout de página)
   useContainerWidth → "quanto espaço ESTE componente tem?" (visuais)

   Os visuais usam o segundo: um gráfico dentro de um card de 340px
   está apertado tanto num celular quanto num grid de 2 colunas em
   tablet, e só a largura do contêiner enxerga os dois casos.

   Os layouts moram em style={{}} inline, que não tem media query —
   por isso a decisão sobe para o React quando o CSS não alcança.
   ============================================================ */

import { useCallback, useRef, useState, useSyncExternalStore } from 'react'

/** Espelham os cortes de global.css. Dois, derivados do conteúdo:
 *  - compact: abaixo disto as seções perdem recuo e os cards apertam
 *  - nav: abaixo disto os 6 links não cabem ao lado do wordmark */
export const MQ = {
  compact: '(max-width: 767.98px)',
  nav: '(max-width: 1023.98px)',
} as const

export function useMediaQuery(query: string): boolean {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const mq = window.matchMedia(query)
      mq.addEventListener('change', onChange)
      return () => mq.removeEventListener('change', onChange)
    },
    [query],
  )
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => false,
  )
}

/**
 * Largura do contêiner, via ResizeObserver.
 * Devolve um callback ref e `compact` (true abaixo de `threshold`).
 */
export function useContainerWidth<T extends Element>(threshold = 400) {
  const [compact, setCompact] = useState(false)
  const observer = useRef<ResizeObserver | null>(null)

  const ref = useCallback(
    (node: T | null) => {
      observer.current?.disconnect()
      observer.current = null
      if (!node) return
      const ro = new ResizeObserver(([entry]) => {
        setCompact(entry.contentRect.width < threshold)
      })
      ro.observe(node)
      observer.current = ro
    },
    [threshold],
  )

  return { ref, compact }
}
