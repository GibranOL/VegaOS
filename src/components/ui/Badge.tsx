import React from 'react'

/* ==========================================================================
   Badge — Compact status indicator
   Variants map to module colors. Monospace label for data density.
   ========================================================================== */

type BadgeVariant =
  | 'cortana'
  | 'projects'
  | 'diet'
  | 'gym'
  | 'mental'
  | 'sleep'
  | 'meds'
  | 'success'
  | 'warning'
  | 'error'
  | 'default'

type BadgeSize = 'sm' | 'md'

interface BadgeProps {
  children: React.ReactNode
  variant?: BadgeVariant
  size?: BadgeSize
  pulse?: boolean
  dot?: boolean
  className?: string
}

const variantStyles: Record<BadgeVariant, React.CSSProperties> = {
  cortana:  { color: 'var(--color-cortana)',  borderColor: 'rgba(0, 212, 255, 0.3)',  backgroundColor: 'var(--fill-cortana)' },
  projects: { color: 'var(--color-projects)', borderColor: 'rgba(79, 142, 247, 0.3)', backgroundColor: 'var(--fill-projects)' },
  diet:     { color: 'var(--color-diet)',     borderColor: 'rgba(62, 207, 142, 0.3)', backgroundColor: 'var(--fill-diet)' },
  gym:      { color: 'var(--color-gym)',      borderColor: 'rgba(255, 112, 67, 0.3)', backgroundColor: 'var(--fill-gym)' },
  mental:   { color: 'var(--color-mental)',   borderColor: 'rgba(156, 111, 228, 0.3)',backgroundColor: 'var(--fill-mental)' },
  sleep:    { color: 'var(--color-sleep)',    borderColor: 'rgba(94, 158, 255, 0.3)', backgroundColor: 'var(--fill-sleep)' },
  meds:     { color: 'var(--color-meds)',     borderColor: 'rgba(255, 71, 87, 0.4)',  backgroundColor: 'var(--fill-meds)' },
  success:  { color: 'var(--color-success)',  borderColor: 'rgba(62, 207, 142, 0.3)', backgroundColor: 'rgba(62, 207, 142, 0.06)' },
  warning:  { color: 'var(--color-warning)',  borderColor: 'rgba(255, 184, 77, 0.3)', backgroundColor: 'rgba(255, 184, 77, 0.06)' },
  error:    { color: 'var(--color-error)',    borderColor: 'rgba(255, 71, 87, 0.4)',  backgroundColor: 'rgba(255, 71, 87, 0.08)' },
  default:  { color: 'var(--text-secondary)', borderColor: 'var(--border-default)',   backgroundColor: 'var(--bg-raised)' },
}

const sizeStyles: Record<BadgeSize, React.CSSProperties> = {
  sm: { fontSize: 'var(--text-2xs)', padding: '1px 5px', gap: '3px' },
  md: { fontSize: 'var(--text-xs)',  padding: '2px 7px', gap: '4px' },
}

export function Badge({
  children,
  variant = 'default',
  size = 'md',
  pulse = false,
  dot = false,
  className,
}: BadgeProps) {
  const isPulsing = pulse && variant === 'meds'

  const baseStyle: React.CSSProperties = {
    display: 'inline-flex',
    alignItems: 'center',
    fontFamily: 'var(--font-display)',
    fontWeight: 'var(--weight-medium)',
    textTransform: 'uppercase',
    letterSpacing: 'var(--tracking-wider)',
    lineHeight: 1,
    borderRadius: 'var(--radius-xs)',
    border: '1px solid',
    whiteSpace: 'nowrap',
    animation: isPulsing ? 'pulse-meds 2s ease-in-out infinite' : undefined,
    ...variantStyles[variant],
    ...sizeStyles[size],
  }

  return (
    <span style={baseStyle} className={className} role="status">
      {dot && (
        <span
          aria-hidden="true"
          style={{
            width: size === 'sm' ? 4 : 5,
            height: size === 'sm' ? 4 : 5,
            borderRadius: '50%',
            backgroundColor: 'currentColor',
            flexShrink: 0,
          }}
        />
      )}
      {children}
    </span>
  )
}
