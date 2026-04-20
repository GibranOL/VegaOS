/* ==========================================================================
   CORTANA OS — QuickAddEvents
   Structured form for adding calendar events directly to DB.
   Bypasses AI for 100% reliability, shows confirmation in chat.
   ========================================================================== */

import { useState } from 'react'
import type { EventType } from '../../lib/types'

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface QuickEventRow {
  type: EventType
  title: string
  date: string
  time: string
}

const TYPE_OPTIONS: { value: EventType; label: string; icon: string }[] = [
  { value: 'gym',        label: 'Gym',         icon: '💪' },
  { value: 'meal',       label: 'Comida',      icon: '🥗' },
  { value: 'meditation', label: 'Meditación',  icon: '🧘' },
  { value: 'project',    label: 'Proyecto',    icon: '📁' },
  { value: 'sleep',      label: 'Sueño',       icon: '🌙' },
  { value: 'medication', label: 'Medicamento', icon: '💊' },
]

const TYPE_TO_LABEL: Record<EventType, string> = {
  gym: 'Gym',
  meal: 'Comida',
  meditation: 'Meditación',
  project: 'Proyecto',
  sleep: 'Sueño',
  medication: 'Medicamento',
}

function getTomorrow(): string {
  const d = new Date()
  d.setDate(d.getDate() + 1)
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

function createEmptyRow(): QuickEventRow {
  return { type: 'gym', title: 'Gym', date: getTomorrow(), time: '08:00' }
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

interface QuickAddEventsProps {
  onSubmit: (rows: QuickEventRow[]) => void
  onClose: () => void
  disabled?: boolean
}

export function QuickAddEvents({ onSubmit, onClose, disabled }: QuickAddEventsProps) {
  const [rows, setRows] = useState<QuickEventRow[]>([createEmptyRow()])

  const updateRow = (index: number, updates: Partial<QuickEventRow>): void => {
    setRows(prev => prev.map((row, i) =>
      i === index ? { ...row, ...updates } : row
    ))
  }

  const handleTypeChange = (index: number, type: EventType): void => {
    updateRow(index, { type, title: TYPE_TO_LABEL[type] })
  }

  const addRow = (): void => {
    setRows(prev => [...prev, createEmptyRow()])
  }

  const removeRow = (index: number): void => {
    if (rows.length <= 1) return
    setRows(prev => prev.filter((_, i) => i !== index))
  }

  const handleSubmit = (): void => {
    const valid = rows.filter(r => r.title.trim() && r.date && r.time)
    if (valid.length === 0) return
    onSubmit(valid)
    setRows([createEmptyRow()])
  }

  return (
    <div style={styles.container}>
      {/* Header */}
      <div style={styles.header}>
        <span style={styles.headerTitle}>📅 AÑADIR EVENTOS</span>
        <button onClick={onClose} style={styles.closeBtn} aria-label="Cerrar">✕</button>
      </div>

      {/* Event rows */}
      <div style={styles.rowsContainer}>
        {rows.map((row, i) => (
          <div key={i} style={styles.eventRow}>
            {/* Row 1: Type + Title */}
            <div style={styles.rowTop}>
              <select
                value={row.type}
                onChange={(e) => handleTypeChange(i, e.target.value as EventType)}
                style={styles.typeSelect}
              >
                {TYPE_OPTIONS.map(opt => (
                  <option key={opt.value} value={opt.value}>
                    {opt.icon} {opt.label}
                  </option>
                ))}
              </select>
              <input
                type="text"
                value={row.title}
                onChange={(e) => updateRow(i, { title: e.target.value })}
                placeholder="Nombre del evento"
                style={styles.titleInput}
              />
              {rows.length > 1 && (
                <button onClick={() => removeRow(i)} style={styles.removeBtn} aria-label="Eliminar fila">
                  ✕
                </button>
              )}
            </div>
            {/* Row 2: Date + Time */}
            <div style={styles.rowBottom}>
              <input
                type="date"
                value={row.date}
                onChange={(e) => updateRow(i, { date: e.target.value })}
                style={styles.dateInput}
              />
              <input
                type="time"
                value={row.time}
                onChange={(e) => updateRow(i, { time: e.target.value })}
                style={styles.timeInput}
              />
            </div>
          </div>
        ))}
      </div>

      {/* Add row button */}
      <button onClick={addRow} style={styles.addRowBtn}>
        + Agregar otro evento
      </button>

      {/* Submit */}
      <button
        onClick={handleSubmit}
        disabled={disabled}
        style={{
          ...styles.submitBtn,
          ...(disabled ? styles.submitBtnDisabled : {}),
        }}
      >
        ENVIAR A CORTANA
      </button>
    </div>
  )
}

// ---------------------------------------------------------------------------
// Styles — matches retro-futurist tokens from tokens.css
// ---------------------------------------------------------------------------

const styles: Record<string, React.CSSProperties> = {
  container: {
    backgroundColor: 'var(--bg-inset)',
    border: '1px solid rgba(0, 212, 255, 0.2)',
    borderRadius: 'var(--radius-lg)',
    padding: 'var(--space-3)',
    display: 'flex',
    flexDirection: 'column',
    gap: 'var(--space-2)',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: 'var(--space-2)',
    borderBottom: '1px solid var(--border-subtle)',
  },
  headerTitle: {
    fontFamily: 'var(--font-display)',
    fontSize: 'var(--text-xs)',
    color: 'var(--color-cortana)',
    letterSpacing: 'var(--tracking-widest)',
  },
  closeBtn: {
    background: 'none',
    border: 'none',
    color: 'var(--text-muted)',
    fontSize: '12px',
    cursor: 'pointer',
    padding: 'var(--space-1)',
    lineHeight: 1,
  },
  rowsContainer: {
    display: 'flex',
    flexDirection: 'column',
    gap: 'var(--space-2)',
  },
  eventRow: {
    display: 'flex',
    flexDirection: 'column',
    gap: 'var(--space-1-5)',
    padding: 'var(--space-2)',
    backgroundColor: 'var(--bg-surface)',
    borderRadius: 'var(--radius-md)',
    border: '1px solid var(--border-subtle)',
  },
  rowTop: {
    display: 'flex',
    gap: 'var(--space-1-5)',
    alignItems: 'center',
  },
  rowBottom: {
    display: 'flex',
    gap: 'var(--space-1-5)',
    alignItems: 'center',
  },
  typeSelect: {
    flex: '0 0 auto',
    minWidth: '110px',
    backgroundColor: 'var(--bg-raised)',
    border: '1px solid var(--border-default)',
    borderRadius: 'var(--radius-sm)',
    color: 'var(--text-primary)',
    fontFamily: 'var(--font-body)',
    fontSize: 'var(--text-sm)',
    padding: 'var(--space-1) var(--space-2)',
    outline: 'none',
    cursor: 'pointer',
  },
  titleInput: {
    flex: 1,
    backgroundColor: 'var(--bg-raised)',
    border: '1px solid var(--border-default)',
    borderRadius: 'var(--radius-sm)',
    color: 'var(--text-primary)',
    fontFamily: 'var(--font-body)',
    fontSize: 'var(--text-sm)',
    padding: 'var(--space-1) var(--space-2)',
    outline: 'none',
  },
  removeBtn: {
    flex: '0 0 auto',
    background: 'none',
    border: '1px solid rgba(255, 71, 87, 0.3)',
    borderRadius: 'var(--radius-sm)',
    color: 'var(--color-error)',
    fontSize: '10px',
    cursor: 'pointer',
    padding: 'var(--space-1)',
    width: '24px',
    height: '24px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    lineHeight: 1,
  },
  dateInput: {
    flex: 1,
    backgroundColor: 'var(--bg-raised)',
    border: '1px solid var(--border-default)',
    borderRadius: 'var(--radius-sm)',
    color: 'var(--text-primary)',
    fontFamily: 'var(--font-display)',
    fontSize: 'var(--text-xs)',
    padding: 'var(--space-1) var(--space-2)',
    outline: 'none',
    colorScheme: 'dark',
  },
  timeInput: {
    flex: 1,
    backgroundColor: 'var(--bg-raised)',
    border: '1px solid var(--border-default)',
    borderRadius: 'var(--radius-sm)',
    color: 'var(--text-primary)',
    fontFamily: 'var(--font-display)',
    fontSize: 'var(--text-xs)',
    padding: 'var(--space-1) var(--space-2)',
    outline: 'none',
    colorScheme: 'dark',
  },
  addRowBtn: {
    background: 'none',
    border: '1px dashed var(--border-strong)',
    borderRadius: 'var(--radius-md)',
    color: 'var(--text-secondary)',
    fontFamily: 'var(--font-display)',
    fontSize: 'var(--text-xs)',
    padding: 'var(--space-2)',
    cursor: 'pointer',
    letterSpacing: 'var(--tracking-wide)',
    transition: 'border-color 150ms, color 150ms',
  },
  submitBtn: {
    background: 'var(--grad-cortana)',
    border: 'none',
    borderRadius: 'var(--radius-sm)',
    color: 'var(--text-inverse)',
    fontFamily: 'var(--font-display)',
    fontSize: 'var(--text-xs)',
    fontWeight: 'var(--weight-semibold)' as unknown as number,
    padding: 'var(--space-2) var(--space-4)',
    cursor: 'pointer',
    letterSpacing: 'var(--tracking-widest)',
    marginTop: 'var(--space-1)',
  },
  submitBtnDisabled: {
    opacity: 0.4,
    cursor: 'not-allowed',
  },
}
