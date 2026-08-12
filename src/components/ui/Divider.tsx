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
          margin: 'var(--space-12) 0',
        }}
        className={className}
        role="separator"
      >
        <span style={{ flex: 1, height: 1, backgroundColor: 'var(--border-hairline)' }} />
        <span className="t-meta" style={{ margin: 0 }}>{label}</span>
        <span style={{ flex: 1, height: 1, backgroundColor: 'var(--border-hairline)' }} />
      </div>
    )
  }

  return (
    <hr
      style={{
        border: 'none',
        borderTop: '1px solid var(--border-hairline)',
        margin: 'var(--space-12) 0',
      }}
      className={className}
    />
  )
}
