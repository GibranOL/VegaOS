import React from 'react'

/* ==========================================================================
   ProgressBar — Thin precision bar with optional glow
   Used for project progress, meal completion, etc.
   ========================================================================== */

type ProgressVariant =
  | 'cortana'
  | 'projects'
  | 'diet'
  | 'gym'
  | 'mental'
  | 'sleep'
  | 'meds'
  | 'default'

type ProgressSize = 'xs' | 'sm' | 'md'

interface ProgressBarProps {
  value: number           // 0–100
  max?: number
  variant?: ProgressVariant
  size?: ProgressSize
  showLabel?: boolean
  label?: string          // Custom label override
  animated?: boolean      // Shimmer animation on fill
  className?: string
}

const variantColor: Record<ProgressVariant, string> = {
  cortana:  'var(--color-cortana)',
  projects: 'var(--color-projects)',
  diet:     'var(--color-diet)',
  gym:      'var(--color-gym)',
  mental:   'var(--color-mental)',
  sleep:    'var(--color-sleep)',
  meds:     'var(--color-meds)',
  default:  'var(--border-glow)',
}

const variantGlow: Record<ProgressVariant, string> = {
  cortana:  'var(--glow-cortana)',
  projects: 'var(--glow-projects)',
  diet:     'var(--glow-diet)',
  gym:      'var(--glow-gym)',
  mental:   'var(--glow-mental)',
  sleep:    'var(--glow-sleep)',
  meds:     'var(--glow-meds)',
  default:  'none',
}

const sizeHeight: Record<ProgressSize, number> = {
  xs: 2,
  sm: 4,
  md: 6,
}

export function ProgressBar({
  value,
  max = 100,
  variant = 'default',
  size = 'sm',
  showLabel = false,
  label,
  animated = false,
  className,
}: ProgressBarProps) {
  const pct = Math.min(100, Math.max(0, (value / max) * 100))
  const height = sizeHeight[size]
  const color = variantColor[variant]
  const glow = variantGlow[variant]
  const displayLabel = label ?? `${Math.round(pct)}%`

  return (
    <div className={className} style={{ width: '100%' }}>
      {showLabel && (
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'baseline',
            marginBottom: 'var(--space-1)',
          }}
        >
          {label !== undefined && (
            <span
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: 'var(--text-xs)',
                color: 'var(--text-secondary)',
                letterSpacing: 'var(--tracking-wide)',
                textTransform: 'uppercase',
              }}
            >
              {label}
            </span>
          )}
          <span
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: 'var(--text-xs)',
              color,
              fontWeight: 'var(--weight-medium)',
              marginLeft: 'auto',
            }}
          >
            {displayLabel}
          </span>
        </div>
      )}

      {/* Track */}
      <div
        role="progressbar"
        aria-valuenow={Math.round(pct)}
        aria-valuemin={0}
        aria-valuemax={100}
        style={{
          width: '100%',
          height,
          backgroundColor: 'var(--bg-raised)',
          borderRadius: 'var(--radius-full)',
          overflow: 'hidden',
          position: 'relative',
        }}
      >
        {/* Fill */}
        <div
          style={{
            height: '100%',
            width: `${pct}%`,
            backgroundColor: color,
            borderRadius: 'var(--radius-full)',
            boxShadow: pct > 0 ? glow : 'none',
            transition: 'width var(--duration-slow) var(--ease-out-expo)',
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          {/* Shimmer */}
          {animated && pct > 0 && (
            <span
              aria-hidden="true"
              style={{
                position: 'absolute',
                inset: 0,
                background: `linear-gradient(
                  90deg,
                  transparent 0%,
                  rgba(255,255,255,0.15) 50%,
                  transparent 100%
                )`,
                animation: 'shimmer 2s linear infinite',
              }}
            />
          )}
        </div>
      </div>
    </div>
  )
}
