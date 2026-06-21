interface DividerProps {
  className?: string
  label?: string
}

export function Divider({ className = '', label }: DividerProps) {
  if (label) {
    return (
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 'var(--space-4)',
          margin: 'var(--space-8) 0',
        }}
        className={className}
        role="separator"
      >
        <span style={{ flex: 1, height: 1, backgroundColor: 'var(--border)' }} />
        <span className="eyebrow" style={{ margin: 0 }}>{label}</span>
        <span style={{ flex: 1, height: 1, backgroundColor: 'var(--border)' }} />
      </div>
    )
  }

  return (
    <hr
      style={{
        border: 'none',
        borderTop: 'var(--border-base)',
        margin: 'var(--space-8) 0',
      }}
      className={className}
    />
  )
}
