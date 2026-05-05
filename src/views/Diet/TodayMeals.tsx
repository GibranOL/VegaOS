import { useDietStore } from '../../store/diet.store'
import { Badge } from '../../components/ui/Badge'

const MEAL_EMOJI: Record<string, string> = {
  'Al despertar': '🌅',
  'Desayuno':     '☀️',
  'Medio día':    '🕛',
  'Comida':       '🍽️',
  'Media tarde':  '🍎',
  'Cena':         '🌙',
}

export function TodayMeals() {
  const { today, isLoading, error, checkedMeals, toggleMealCheck } = useDietStore()

  if (isLoading) {
    return <div style={{ color: 'var(--text-muted)', textAlign: 'center', marginTop: '40px' }}>Cargando plan de hoy...</div>
  }

  if (error) {
    return <div style={{ textAlign: 'center', marginTop: '40px', color: 'var(--color-error)', fontSize: 'var(--text-sm)' }}>{error}</div>
  }

  if (!today || today.meals_today.length === 0) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '40vh', gap: 'var(--space-4)', textAlign: 'center' }}>
        <div style={{ fontSize: 'var(--text-4xl)' }}>🥗</div>
        <p style={{ color: 'var(--text-secondary)', maxWidth: '300px' }}>No hay comidas asignadas para hoy.</p>
      </div>
    )
  }

  const checked = checkedMeals[today.date] ?? []
  const doneCount = checked.length
  const totalCount = today.meals_today.length
  const allDone = doneCount === totalCount

  const dateLabel = new Date(today.date + 'T12:00:00').toLocaleDateString('es-MX', {
    weekday: 'long', day: 'numeric', month: 'long',
  })

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 'var(--space-2)' }}>
        <div>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-xl)', color: 'var(--text-primary)', margin: 0, textTransform: 'capitalize' }}>
            {dateLabel}
          </h2>
          {today.template_label && (
            <p style={{ color: 'var(--text-muted)', fontSize: 'var(--text-xs)', marginTop: '4px' }}>
              Plantilla activa: <span style={{ color: 'var(--color-diet)' }}>{today.template_label}</span>
            </p>
          )}
        </div>
        <Badge variant="diet" size="sm">{allDone ? '✓ Completado' : `${doneCount}/${totalCount}`}</Badge>
      </header>

      {/* Progress bar */}
      <div style={{ height: '3px', backgroundColor: 'var(--bg-raised)', borderRadius: '2px', overflow: 'hidden' }}>
        <div style={{ width: `${(doneCount / totalCount) * 100}%`, height: '100%', backgroundColor: 'var(--color-diet)', transition: 'width 0.3s ease-out' }} />
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)', marginTop: 'var(--space-2)' }}>
        {today.meals_today.map((meal, idx) => {
          const isDone = checked.includes(meal.type)
          return (
            <div
              key={idx}
              onClick={() => toggleMealCheck(today.date, meal.type)}
              style={{
                backgroundColor: isDone ? 'rgba(62,207,142,0.05)' : 'var(--bg-surface)',
                borderRadius: 'var(--radius-md)',
                border: `1px solid ${isDone ? 'rgba(62,207,142,0.3)' : 'var(--border-subtle)'}`,
                padding: 'var(--space-4)',
                display: 'flex', alignItems: 'flex-start', gap: 'var(--space-4)',
                cursor: 'pointer',
                transition: 'all var(--duration-fast)',
                opacity: isDone ? 0.7 : 1,
              }}
            >
              <div style={{ fontSize: 'var(--text-xl)', minWidth: '28px', textAlign: 'center', marginTop: '2px' }}>
                {MEAL_EMOJI[meal.type] ?? '🍴'}
              </div>

              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', marginBottom: '6px' }}>
                  <h3 style={{
                    fontFamily: 'var(--font-display)', fontSize: 'var(--text-sm)',
                    color: isDone ? 'var(--text-muted)' : 'var(--color-diet)',
                    margin: 0, textTransform: 'uppercase', letterSpacing: 'var(--tracking-wide)',
                    textDecoration: isDone ? 'line-through' : 'none',
                  }}>
                    {meal.type}
                  </h3>
                  {meal.time && (
                    <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>· {meal.time}</span>
                  )}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
                  {meal.dishes.map((dish, di) => (
                    <p key={di} style={{ margin: 0, fontSize: 'var(--text-sm)', color: isDone ? 'var(--text-muted)' : 'var(--text-primary)' }}>
                      {dish}
                    </p>
                  ))}
                </div>
                {meal.ingredients_preview && (
                  <p style={{ margin: '6px 0 0', fontSize: 'var(--text-2xs)', color: 'var(--text-muted)', fontStyle: 'italic' }}>
                    {meal.ingredients_preview}
                  </p>
                )}
              </div>

              {/* Checkbox visual */}
              <div style={{
                width: '22px', height: '22px', borderRadius: '50%', flexShrink: 0, marginTop: '2px',
                border: `2px solid ${isDone ? 'var(--color-diet)' : 'var(--border-subtle)'}`,
                backgroundColor: isDone ? 'var(--color-diet)' : 'transparent',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                transition: 'all var(--duration-fast)',
              }}>
                {isDone && <span style={{ color: 'var(--bg-base)', fontSize: '12px', fontWeight: 'bold' }}>✓</span>}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
