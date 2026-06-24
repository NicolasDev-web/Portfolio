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

export function Kpi({ label, value, description, inView = true, animate = true }: KpiProps) {
  const displayed = useCountUp(value, inView && animate)
  const ref = useRef<HTMLDivElement>(null)

  return (
    <div
      ref={ref}
      style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-1)' }}
    >
      <span
        className="text-mono"
        style={{
          fontFamily: 'var(--font-mono)',
          fontSize: 'var(--text-2xl)',
          fontWeight: 'var(--weight-bold)',
          color: 'var(--signal)',
          lineHeight: 1,
          letterSpacing: 'var(--tracking-mono)',
          fontFeatureSettings: '"tnum" 1', /* numerais tabelados: alinhamento em colunas */
          fontVariantNumeric: 'tabular-nums',
        }}
      >
        {displayed}
      </span>
      <span
        style={{
          fontFamily: 'var(--font-mono)',
          fontSize: 'var(--text-xs)',
          fontWeight: 'var(--weight-medium)',
          letterSpacing: 'var(--tracking-wide)',
          textTransform: 'uppercase',
          color: 'var(--muted)',
        }}
      >
        {label}
      </span>
      {description && (
        <span
          style={{
            fontSize: 'var(--text-sm)',
            color: 'var(--muted-2)',
            lineHeight: 'var(--leading-snug)',
          }}
        >
          {description}
        </span>
      )}
    </div>
  )
}
