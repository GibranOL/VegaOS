import { useDietStore } from '../../store/diet.store'

const DAY_LABELS = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb']
const LABEL_COLORS: Record<string, string> = {
  A: 'var(--color-diet)',
  B: 'var(--color-tasks)',
  C: 'var(--color-health)',
  D: 'var(--color-accent)',
}

function labelColor(label: string) {
  return LABEL_COLORS[label] ?? 'var(--text-muted)'
}

export function Rotation() {
  const { rotationDays, isLoading } = useDietStore()
  const today = new Date().toISOString().split('T')[0]

  if (isLoading) {
    return (
      <div style={{ color: 'var(--text-muted)', textAlign: 'center', marginTop: '40px' }}>
        Cargando rotación...
      </div>
    )
  }

  if (rotationDays.length === 0) {
    return (
      <div style={{
        display: 'flex', flexDirection: 'column', alignItems: 'center',
        justifyContent: 'center', height: '40vh', gap: 'var(--space-4)', textAlign: 'center'
      }}>
        <div style={{ fontSize: 'var(--text-4xl)' }}>📅</div>
        <p style={{ color: 'var(--text-secondary)', maxWidth: '300px' }}>
          Sin rotación configurada. Activa plantillas en la app Dieta.
        </p>
      </div>
    )
  }

  const weeks: (typeof rotationDays)[] = []
  let week: typeof rotationDays = []

  for (const day of rotationDays.slice(0, 28)) {
    const date = new Date(day.date + 'T12:00:00')
    const dow = date.getDay()
    if (week.length > 0 && dow === 0) {
      weeks.push(week)
      week = []
    }
    week.push(day)
  }
  if (week.length > 0) weeks.push(week)

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
      <header>
        <h2 style={{
          fontFamily: 'var(--font-display)', fontSize: 'var(--text-xl)',
          color: 'var(--text-primary)', margin: 0
        }}>
          Rotación de Plantillas
        </h2>
        <p style={{ color: 'var(--text-muted)', fontSize: 'var(--text-sm)', marginTop: '4px' }}>
          Próximas 4 semanas
        </p>
      </header>

      {/* Day headers */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 'var(--space-2)' }}>
        {DAY_LABELS.map(d => (
          <div key={d} style={{
            textAlign: 'center', fontFamily: 'var(--font-display)',
            fontSize: 'var(--text-2xs)', color: 'var(--text-muted)',
            textTransform: 'uppercase', letterSpacing: 'var(--tracking-wider)',
            paddingBottom: 'var(--space-2)',
          }}>
            {d}
          </div>
        ))}
      </div>

      {weeks.map((w, wi) => {
        const firstDow = new Date(w[0].date + 'T12:00:00').getDay()
        return (
          <div key={wi} style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 'var(--space-2)' }}>
            {Array.from({ length: firstDow }).map((_, i) => (
              <div key={`pad-${i}`} />
            ))}
            {w.map((day) => {
              const date = new Date(day.date + 'T12:00:00')
              const isToday = day.date === today
              const isRest = !day.template_label
              const color = day.template_label ? labelColor(day.template_label) : 'var(--border-subtle)'

              return (
                <div
                  key={day.date}
                  style={{
                    borderRadius: 'var(--radius-md)',
                    border: `1px solid ${isToday ? color : 'var(--border-subtle)'}`,
                    padding: 'var(--space-2)',
                    backgroundColor: isToday ? `${color}18` : 'var(--bg-surface)',
                    textAlign: 'center',
                    boxShadow: isToday ? `0 0 0 2px ${color}` : 'none',
                  }}
                >
                  <div style={{
                    fontSize: 'var(--text-2xs)', color: 'var(--text-muted)',
                    marginBottom: '2px'
                  }}>
                    {date.getDate()}
                  </div>
                  <div style={{
                    fontFamily: 'var(--font-display)',
                    fontWeight: 'var(--weight-bold)',
                    fontSize: 'var(--text-sm)',
                    color: isRest ? 'var(--text-muted)' : color,
                  }}>
                    {isRest ? '—' : day.template_label}
                  </div>
                </div>
              )
            })}
          </div>
        )
      })}

      {/* Legend */}
      <div style={{
        display: 'flex', flexWrap: 'wrap', gap: 'var(--space-3)',
        paddingTop: 'var(--space-4)', borderTop: '1px solid var(--border-subtle)'
      }}>
        {Object.entries(LABEL_COLORS).map(([label, color]) => (
          <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
            <div style={{
              width: '10px', height: '10px', borderRadius: '2px',
              backgroundColor: color,
            }} />
            <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)' }}>
              Plantilla {label}
            </span>
          </div>
        ))}
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
          <div style={{
            width: '10px', height: '10px', borderRadius: '2px',
            backgroundColor: 'var(--border-subtle)',
          }} />
          <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>
            Descanso
          </span>
        </div>
      </div>
    </div>
  )
}
