import React, { useCallback, useId, useState } from 'react'

/* ==========================================================================
   TimeInput — 12h AM/PM time picker
   Monospace display. Separate hour/minute/period selectors.
   All internal state is in 12h format; converts to/from 24h for consumers.
   ========================================================================== */

interface TimeInputProps {
  /** Value in HH:MM 24h format */
  value: string
  /** Callback returns HH:MM 24h format */
  onChange: (time24: string) => void
  label?: string
  disabled?: boolean
  className?: string
}

function to12h(time24: string): { hour: string; minute: string; period: 'AM' | 'PM' } {
  const [h, m] = time24.split(':').map(Number)
  const period: 'AM' | 'PM' = h >= 12 ? 'PM' : 'AM'
  const hour12 = h % 12 || 12
  return {
    hour: String(hour12).padStart(2, '0'),
    minute: String(m ?? 0).padStart(2, '0'),
    period,
  }
}

function to24h(hour: string, minute: string, period: 'AM' | 'PM'): string {
  let h = parseInt(hour, 10)
  if (period === 'AM' && h === 12) h = 0
  if (period === 'PM' && h !== 12) h += 12
  return `${String(h).padStart(2, '0')}:${minute}`
}

const HOURS = Array.from({ length: 12 }, (_, i) => String(i + 1).padStart(2, '0'))
const MINUTES = Array.from({ length: 60 }, (_, i) => String(i).padStart(2, '0'))

const selectStyle: React.CSSProperties = {
  fontFamily: 'var(--font-display)',
  fontSize: 'var(--text-md)',
  fontWeight: 'var(--weight-medium)',
  color: 'var(--text-primary)',
  backgroundColor: 'var(--bg-inset)',
  border: '1px solid var(--border-default)',
  borderRadius: 'var(--radius-sm)',
  padding: 'var(--space-1-5) var(--space-2)',
  cursor: 'pointer',
  appearance: 'none',
  WebkitAppearance: 'none',
  textAlign: 'center',
  transition: 'border-color var(--duration-fast) var(--ease-out)',
  width: 'auto',
}

export function TimeInput({ value, onChange, label, disabled = false, className }: TimeInputProps) {
  const labelId = useId()
  const { hour, minute, period } = to12h(value || '09:00')

  const [localHour, setLocalHour] = useState(hour)
  const [localMinute, setLocalMinute] = useState(minute)
  const [localPeriod, setLocalPeriod] = useState<'AM' | 'PM'>(period)

  const emit = useCallback(
    (h: string, m: string, p: 'AM' | 'PM') => {
      onChange(to24h(h, m, p))
    },
    [onChange]
  )

  const handleHour = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setLocalHour(e.target.value)
    emit(e.target.value, localMinute, localPeriod)
  }

  const handleMinute = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setLocalMinute(e.target.value)
    emit(localHour, e.target.value, localPeriod)
  }

  const handlePeriod = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const p = e.target.value as 'AM' | 'PM'
    setLocalPeriod(p)
    emit(localHour, localMinute, p)
  }

  return (
    <div className={className}>
      {label && (
        <div
          id={labelId}
          style={{
            fontFamily: 'var(--font-body)',
            fontSize: 'var(--text-sm)',
            color: 'var(--text-secondary)',
            marginBottom: 'var(--space-1-5)',
          }}
        >
          {label}
        </div>
      )}

      <div
        role="group"
        aria-labelledby={label ? labelId : undefined}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 'var(--space-1)',
          backgroundColor: 'var(--bg-surface)',
          border: '1px solid var(--border-default)',
          borderRadius: 'var(--radius-md)',
          padding: 'var(--space-1-5) var(--space-2)',
        }}
      >
        {/* Hour */}
        <select
          aria-label="Hora"
          value={localHour}
          onChange={handleHour}
          disabled={disabled}
          style={selectStyle}
        >
          {HOURS.map(h => (
            <option key={h} value={h}>{h}</option>
          ))}
        </select>

        {/* Separator */}
        <span
          aria-hidden="true"
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: 'var(--text-lg)',
            fontWeight: 'var(--weight-semibold)',
            color: 'var(--text-muted)',
            lineHeight: 1,
            marginBottom: 1,
          }}
        >
          :
        </span>

        {/* Minute */}
        <select
          aria-label="Minutos"
          value={localMinute}
          onChange={handleMinute}
          disabled={disabled}
          style={selectStyle}
        >
          {MINUTES.map(m => (
            <option key={m} value={m}>{m}</option>
          ))}
        </select>

        {/* Divider */}
        <div
          aria-hidden="true"
          style={{
            width: 1,
            height: 20,
            backgroundColor: 'var(--border-subtle)',
            margin: '0 var(--space-1)',
          }}
        />

        {/* AM/PM */}
        <select
          aria-label="AM o PM"
          value={localPeriod}
          onChange={handlePeriod}
          disabled={disabled}
          style={{
            ...selectStyle,
            color: localPeriod === 'AM' ? 'var(--color-sleep)' : 'var(--color-gym)',
            fontWeight: 'var(--weight-semibold)',
          }}
        >
          <option value="AM">AM</option>
          <option value="PM">PM</option>
        </select>
      </div>
    </div>
  )
}
