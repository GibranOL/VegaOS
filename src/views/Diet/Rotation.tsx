import { useState } from 'react'
import { useDietStore } from '../../store/diet.store'

const DAY_LABELS = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb']

const LABEL_COLORS: Record<string, string> = {
  A: 'var(--color-diet)',
  B: 'var(--color-tasks)',
  C: 'var(--color-health)',
  D: 'var(--color-accent)',
}

function labelColor(label: string) {
  return LABEL_COLORS[label] ?? 'var(--color-accent)'
}

export function Rotation() {
  const { rotationDays, templates, fullTemplates, dayOverrides, setDayOverride, clearDayOverride, isLoading } = useDietStore()
  const [editingDate, setEditingDate] = useState<string | null>(null)
  const today = new Date().toISOString().split('T')[0]

  if (isLoading) {
    return <div style={{ color: 'var(--text-muted)', textAlign: 'center', marginTop: '40px' }}>Cargando rotación...</div>
  }

  if (rotationDays.length === 0) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '40vh', gap: 'var(--space-4)', textAlign: 'center' }}>
        <div style={{ fontSize: 'var(--text-4xl)' }}>📅</div>
        <p style={{ color: 'var(--text-secondary)', maxWidth: '300px' }}>Sin rotación configurada. Activa plantillas en la app Dieta.</p>
      </div>
    )
  }

  // Group into weeks (split on Sunday)
  const weeks: (typeof rotationDays)[] = []
  let week: typeof rotationDays = []
  for (const day of rotationDays.slice(0, 28)) {
    const dow = new Date(day.date + 'T12:00:00').getDay()
    if (week.length > 0 && dow === 0) { weeks.push(week); week = [] }
    week.push(day)
  }
  if (week.length > 0) weeks.push(week)

  // Resolve effective label for a day (considering overrides)
  function effectiveLabel(day: typeof rotationDays[0]): string | null {
    if (Object.prototype.hasOwnProperty.call(dayOverrides, day.date)) {
      const ov = dayOverrides[day.date]
      if (ov === null) return null  // rest
      const t = fullTemplates.find(t => t.id === ov)
      return t?.label ?? day.template_label
    }
    return day.template_label || null
  }

  function isOverridden(date: string) {
    return Object.prototype.hasOwnProperty.call(dayOverrides, date)
  }

  const editingDay = rotationDays.find(d => d.date === editingDate)

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
      <header>
        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-xl)', color: 'var(--text-primary)', margin: 0 }}>
          Rotación de Plantillas
        </h2>
        <p style={{ color: 'var(--text-muted)', fontSize: 'var(--text-sm)', marginTop: '4px' }}>
          Próximas 4 semanas · haz clic en un día para cambiar su dieta
        </p>
      </header>

      {/* Day headers */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 'var(--space-2)' }}>
        {DAY_LABELS.map(d => (
          <div key={d} style={{ textAlign: 'center', fontFamily: 'var(--font-display)', fontSize: 'var(--text-2xs)', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 'var(--tracking-wider)', paddingBottom: 'var(--space-2)' }}>
            {d}
          </div>
        ))}
      </div>

      {/* Weeks grid */}
      {weeks.map((w, wi) => {
        const firstDow = new Date(w[0].date + 'T12:00:00').getDay()
        return (
          <div key={wi} style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 'var(--space-2)' }}>
            {Array.from({ length: firstDow }).map((_, i) => <div key={`pad-${i}`} />)}
            {w.map((day) => {
              const date = new Date(day.date + 'T12:00:00')
              const isToday = day.date === today
              const isEditing = editingDate === day.date
              const overridden = isOverridden(day.date)
              const label = effectiveLabel(day)
              const isRest = label === null
              const color = label ? labelColor(label) : 'var(--border-subtle)'

              return (
                <div
                  key={day.date}
                  onClick={() => setEditingDate(isEditing ? null : day.date)}
                  title="Clic para cambiar la dieta de este día"
                  style={{
                    borderRadius: 'var(--radius-md)',
                    border: `1px solid ${isEditing ? color : isToday ? color : 'var(--border-subtle)'}`,
                    padding: 'var(--space-2)',
                    backgroundColor: isEditing ? `${color}22` : isToday ? `${color}18` : 'var(--bg-surface)',
                    textAlign: 'center',
                    cursor: 'pointer',
                    boxShadow: isEditing ? `0 0 0 2px ${color}` : isToday ? `0 0 0 2px ${color}88` : 'none',
                    transition: 'all var(--duration-fast)',
                    position: 'relative',
                  }}
                >
                  {/* Override dot indicator */}
                  {overridden && (
                    <div style={{
                      position: 'absolute', top: '3px', right: '3px',
                      width: '5px', height: '5px', borderRadius: '50%',
                      backgroundColor: 'var(--color-warning)',
                    }} />
                  )}
                  <div style={{ fontSize: 'var(--text-2xs)', color: 'var(--text-muted)', marginBottom: '2px' }}>
                    {date.getDate()}
                  </div>
                  <div style={{ fontFamily: 'var(--font-display)', fontWeight: 'var(--weight-bold)', fontSize: 'var(--text-sm)', color: isRest ? 'var(--text-muted)' : color }}>
                    {isRest ? '—' : label}
                  </div>
                </div>
              )
            })}
          </div>
        )
      })}

      {/* Editor panel */}
      {editingDate && editingDay && (
        <DayEditor
          date={editingDate}
          currentLabel={effectiveLabel(editingDay)}
          originalLabel={editingDay.template_label || null}
          isOverridden={isOverridden(editingDate)}
          templates={templates}
          fullTemplates={fullTemplates}
          onSelect={(templateId) => { setDayOverride(editingDate, templateId); setEditingDate(null) }}
          onRest={() => { setDayOverride(editingDate, null); setEditingDate(null) }}
          onRestore={() => { clearDayOverride(editingDate); setEditingDate(null) }}
          onClose={() => setEditingDate(null)}
        />
      )}

      {/* Legend */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-4)', paddingTop: 'var(--space-4)', borderTop: '1px solid var(--border-subtle)', alignItems: 'center' }}>
        {Object.entries(LABEL_COLORS).map(([label, color]) => (
          <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
            <div style={{ width: '10px', height: '10px', borderRadius: '2px', backgroundColor: color }} />
            <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)' }}>Plantilla {label}</span>
          </div>
        ))}
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
          <div style={{ width: '10px', height: '10px', borderRadius: '2px', backgroundColor: 'var(--border-subtle)' }} />
          <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>Descanso</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
          <div style={{ width: '5px', height: '5px', borderRadius: '50%', backgroundColor: 'var(--color-warning)' }} />
          <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>Modificado</span>
        </div>
      </div>
    </div>
  )
}

// ─── Day Editor Panel ─────────────────────────────────────────────────────────

interface DayEditorProps {
  date: string
  currentLabel: string | null
  originalLabel: string | null
  isOverridden: boolean
  templates: ReturnType<typeof useDietStore.getState>['templates']
  fullTemplates: ReturnType<typeof useDietStore.getState>['fullTemplates']
  onSelect: (templateId: string) => void
  onRest: () => void
  onRestore: () => void
  onClose: () => void
}

function DayEditor({ date, currentLabel, originalLabel, isOverridden, templates, onSelect, onRest, onRestore, onClose }: DayEditorProps) {
  const dateObj = new Date(date + 'T12:00:00')
  const dateLabel = dateObj.toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long' })

  return (
    <div style={{
      backgroundColor: 'var(--bg-surface)',
      borderRadius: 'var(--radius-xl)',
      border: '1px solid var(--border-subtle)',
      padding: 'var(--space-5)',
      boxShadow: '0 4px 24px rgba(0,0,0,0.15)',
    }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 'var(--space-4)' }}>
        <div>
          <h3 style={{ margin: 0, fontFamily: 'var(--font-display)', fontSize: 'var(--text-md)', color: 'var(--text-primary)', textTransform: 'capitalize' }}>
            {dateLabel}
          </h3>
          <p style={{ margin: '4px 0 0', fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>
            Dieta actual: <span style={{ color: currentLabel ? labelColor(currentLabel) : 'var(--text-muted)', fontWeight: 'var(--weight-semibold)' }}>
              {currentLabel ?? 'Descanso'}
            </span>
            {isOverridden && <span style={{ marginLeft: '6px', color: 'var(--color-warning)' }}>· modificado</span>}
          </p>
        </div>
        <button onClick={onClose} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', fontSize: 'var(--text-lg)', cursor: 'pointer', padding: '2px 6px' }}>✕</button>
      </div>

      {/* Template options */}
      <p style={{ margin: '0 0 var(--space-3)', fontSize: 'var(--text-xs)', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', fontFamily: 'var(--font-display)' }}>
        Seleccionar dieta
      </p>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-2)', marginBottom: 'var(--space-4)' }}>
        {templates.map((t, i) => {
          const colors = ['var(--color-diet)', 'var(--color-tasks)', 'var(--color-health)', 'var(--color-accent)']
          const color = colors[i % colors.length]
          const isCurrent = t.label === currentLabel

          return (
            <button
              key={t.id}
              onClick={() => onSelect(t.id)}
              style={{
                display: 'flex', alignItems: 'center', gap: 'var(--space-2)',
                padding: 'var(--space-2) var(--space-4)',
                borderRadius: 'var(--radius-md)',
                border: `1px solid ${isCurrent ? color : 'var(--border-subtle)'}`,
                backgroundColor: isCurrent ? `${color}18` : 'var(--bg-raised)',
                color: isCurrent ? color : 'var(--text-secondary)',
                cursor: 'pointer', fontFamily: 'var(--font-display)',
                fontSize: 'var(--text-sm)', fontWeight: isCurrent ? 'var(--weight-semibold)' : 'var(--weight-medium)',
                transition: 'all var(--duration-fast)',
              }}
            >
              <span style={{
                width: '22px', height: '22px', borderRadius: 'var(--radius-sm)',
                backgroundColor: color, color: 'var(--bg-base)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 'var(--text-xs)', fontWeight: 'var(--weight-bold)',
              }}>
                {t.label}
              </span>
              <span style={{ maxWidth: '140px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {t.source_pdf_name.replace('.pdf', '')}
              </span>
              {isCurrent && <span style={{ fontSize: '10px' }}>✓</span>}
            </button>
          )
        })}

        {/* Rest day option */}
        <button
          onClick={onRest}
          style={{
            display: 'flex', alignItems: 'center', gap: 'var(--space-2)',
            padding: 'var(--space-2) var(--space-4)',
            borderRadius: 'var(--radius-md)',
            border: `1px solid ${currentLabel === null ? 'var(--text-muted)' : 'var(--border-subtle)'}`,
            backgroundColor: currentLabel === null ? 'rgba(255,255,255,0.05)' : 'var(--bg-raised)',
            color: 'var(--text-muted)',
            cursor: 'pointer', fontFamily: 'var(--font-display)', fontSize: 'var(--text-sm)',
            transition: 'all var(--duration-fast)',
          }}
        >
          <span>😴</span>
          <span>Descanso</span>
          {currentLabel === null && <span style={{ fontSize: '10px' }}>✓</span>}
        </button>
      </div>

      {/* Restore original */}
      {isOverridden && (
        <button
          onClick={onRestore}
          style={{
            background: 'none', border: 'none', padding: 0,
            color: 'var(--text-muted)', fontSize: 'var(--text-xs)',
            cursor: 'pointer', fontFamily: 'var(--font-display)',
            textDecoration: 'underline', textUnderlineOffset: '2px',
          }}
        >
          Restaurar original ({originalLabel ?? 'Descanso'})
        </button>
      )}
    </div>
  )
}
