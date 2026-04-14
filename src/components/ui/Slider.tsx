import React, { useCallback, useId } from 'react'

/* ==========================================================================
   Slider — Precision range input for mood/stress metrics (1–10 scale)
   Custom styled track + thumb. Displays current value in monospace.
   ========================================================================== */

type SliderVariant =
  | 'cortana'
  | 'projects'
  | 'diet'
  | 'gym'
  | 'mental'
  | 'sleep'
  | 'meds'
  | 'default'

interface SliderProps {
  value: number
  onChange: (value: number) => void
  min?: number
  max?: number
  step?: number
  variant?: SliderVariant
  label?: string
  showValue?: boolean
  startIcon?: string  // emoji or text
  endIcon?: string
  disabled?: boolean
  className?: string
}

const variantColor: Record<SliderVariant, string> = {
  cortana:  'var(--color-cortana)',
  projects: 'var(--color-projects)',
  diet:     'var(--color-diet)',
  gym:      'var(--color-gym)',
  mental:   'var(--color-mental)',
  sleep:    'var(--color-sleep)',
  meds:     'var(--color-meds)',
  default:  'var(--border-glow)',
}

const variantGlow: Record<SliderVariant, string> = {
  cortana:  '0 0 8px rgba(0, 212, 255, 0.5)',
  projects: '0 0 8px rgba(79, 142, 247, 0.5)',
  diet:     '0 0 8px rgba(62, 207, 142, 0.5)',
  gym:      '0 0 8px rgba(255, 112, 67, 0.5)',
  mental:   '0 0 8px rgba(156, 111, 228, 0.5)',
  sleep:    '0 0 8px rgba(94, 158, 255, 0.5)',
  meds:     '0 0 8px rgba(255, 71, 87, 0.5)',
  default:  'none',
}

export function Slider({
  value,
  onChange,
  min = 1,
  max = 10,
  step = 1,
  variant = 'default',
  label,
  showValue = true,
  startIcon,
  endIcon,
  disabled = false,
  className,
}: SliderProps) {
  const id = useId()
  const color = variantColor[variant]
  const glow = variantGlow[variant]
  const pct = ((value - min) / (max - min)) * 100

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      onChange(Number(e.target.value))
    },
    [onChange]
  )

  return (
    <div className={className} style={{ width: '100%' }}>
      {(label || showValue) && (
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'baseline',
            marginBottom: 'var(--space-2)',
          }}
        >
          {label && (
            <label
              htmlFor={id}
              style={{
                fontFamily: 'var(--font-body)',
                fontSize: 'var(--text-sm)',
                color: 'var(--text-secondary)',
                cursor: disabled ? 'not-allowed' : 'pointer',
              }}
            >
              {label}
            </label>
          )}
          {showValue && (
            <span
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: 'var(--text-md)',
                fontWeight: 'var(--weight-semibold)',
                color,
                marginLeft: 'auto',
                minWidth: '2.5ch',
                textAlign: 'right',
              }}
            >
              {value}
              <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>
                /{max}
              </span>
            </span>
          )}
        </div>
      )}

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 'var(--space-2)',
        }}
      >
        {startIcon && (
          <span
            aria-hidden="true"
            style={{ fontSize: 'var(--text-md)', flexShrink: 0, lineHeight: 1 }}
          >
            {startIcon}
          </span>
        )}

        {/* Custom slider wrapper */}
        <div style={{ flex: 1, position: 'relative' }}>
          {/* Visual track */}
          <div
            aria-hidden="true"
            style={{
              position: 'absolute',
              top: '50%',
              left: 0,
              right: 0,
              height: 4,
              transform: 'translateY(-50%)',
              backgroundColor: 'var(--bg-raised)',
              borderRadius: 'var(--radius-full)',
              overflow: 'hidden',
              pointerEvents: 'none',
            }}
          >
            <div
              style={{
                height: '100%',
                width: `${pct}%`,
                backgroundColor: color,
                borderRadius: 'var(--radius-full)',
                transition: 'width var(--duration-fast) var(--ease-out)',
              }}
            />
          </div>

          {/* Native input (invisible but functional) */}
          <input
            id={id}
            type="range"
            min={min}
            max={max}
            step={step}
            value={value}
            onChange={handleChange}
            disabled={disabled}
            style={{
              // Reset native styles
              WebkitAppearance: 'none',
              appearance: 'none',
              width: '100%',
              height: 20,
              background: 'transparent',
              cursor: disabled ? 'not-allowed' : 'pointer',
              position: 'relative',
              zIndex: 1,
              // Custom thumb via CSS injection (done in global)
            }}
          />
        </div>

        {endIcon && (
          <span
            aria-hidden="true"
            style={{ fontSize: 'var(--text-md)', flexShrink: 0, lineHeight: 1 }}
          >
            {endIcon}
          </span>
        )}
      </div>

      {/* Inline thumb/track styles injected once */}
      <style>{`
        input[type='range']::-webkit-slider-thumb {
          -webkit-appearance: none;
          width: 14px;
          height: 14px;
          border-radius: 50%;
          background: ${color};
          box-shadow: ${glow};
          border: 2px solid var(--bg-base);
          cursor: ${disabled ? 'not-allowed' : 'pointer'};
          transition: box-shadow var(--duration-fast) var(--ease-out),
                      transform var(--duration-fast) var(--ease-out);
        }
        input[type='range']::-webkit-slider-thumb:hover:not(:disabled) {
          transform: scale(1.2);
        }
        input[type='range']::-webkit-slider-thumb:active:not(:disabled) {
          transform: scale(1.15);
        }
        input[type='range']::-webkit-slider-runnable-track {
          background: transparent;
          height: 4px;
        }
        input[type='range']:focus-visible::-webkit-slider-thumb {
          box-shadow: ${glow}, 0 0 0 3px rgba(0, 212, 255, 0.3);
        }
      `}</style>
    </div>
  )
}
