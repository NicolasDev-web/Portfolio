import { useEffect, useRef, useState } from 'react'

interface KpiProps {
  label: string
  value: string
  description?: string
  inView?: boolean
  animate?: boolean
}

/* Conta numericamente quando é um valor numérico puro */
function useCountUp(target: string, active: boolean) {
  const [display, setDisplay] = useState(target)
  const numMatch = target.match(/^([^0-9]*)([0-9]+(?:[.,][0-9]+)?)([^0-9]*)$/)

  useEffect(() => {
    if (!active || !numMatch) return
    const num = parseFloat(numMatch[2].replace(',', '.'))
    const prefix = numMatch[1]
    const suffix = numMatch[3]
    const duration = 1200
    const start = performance.now()

    const tick = (now: number) => {
      const t = Math.min((now - start) / duration, 1)
      const eased = 1 - Math.pow(1 - t, 3)
      const current = Math.round(eased * num * 10) / 10
      setDisplay(`${prefix}${current % 1 === 0 ? current : current.toFixed(1)}${suffix}`)
      if (t < 1) requestAnimationFrame(tick)
    }
    requestAnimationFrame(tick)
  }, [active]) // eslint-disable-line react-hooks/exhaustive-deps

  return display
}

/**
 * Bloco de KPI. O número fica em mono com numerais tabelados — num
 * portfólio de dados o alinhamento em coluna vale mais que a elegância
 * da serif, e o mono é a terceira família, então não conflita com a
 * regra de "uma escala de display por seção".
 *
 * O salto de escala entre o número e o label é o que carrega a
 * hierarquia aqui, já que não há cor para carregá-la.
 */
export function Kpi({ label, value, description, inView = true, animate = true }: KpiProps) {
  const displayed = useCountUp(value, inView && animate)
  const ref = useRef<HTMLDivElement>(null)

  return (
    <div
      ref={ref}
      style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}
    >
      <span
        className="text-mono"
        style={{
          fontFamily: 'var(--font-mono)',
          fontSize: 'var(--fs-h1)',
          fontWeight: 500,
          color: 'var(--text-primary)',
          lineHeight: 1,
          letterSpacing: '-0.02em',
          fontFeatureSettings: '"tnum" 1',
          fontVariantNumeric: 'tabular-nums',
        }}
      >
        {displayed}
      </span>
      <span className="t-meta">{label}</span>
      {description && (
        <span
          style={{
            fontSize: 'var(--fs-caption)',
            color: 'var(--text-muted)',
            lineHeight: 'var(--lh-caption)',
            maxWidth: 'var(--measure-narrow)',
          }}
        >
          {description}
        </span>
      )}
    </div>
  )
}
