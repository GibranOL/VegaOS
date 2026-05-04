import { useDietStore } from '../../store/diet.store'
import { Badge } from '../../components/ui/Badge'

const MEAL_EMOJI: Record<string, string> = {
  'Al despertar': '🌅',
  'Desayuno': '☀️',
  'Medio día': '🕛',
  'Comida': '🍽️',
  'Media tarde': '🍎',
  'Cena': '🌙',
}

export function TodayMeals() {
  const { today, isLoading, error } = useDietStore()

  if (isLoading) {
    return (
      <div style={{ color: 'var(--text-muted)', textAlign: 'center', marginTop: '40px' }}>
        Cargando plan de hoy...
      </div>
    )
  }

  if (error) {
    return (
      <div style={{
        textAlign: 'center', marginTop: '40px',
        color: 'var(--color-error)', fontSize: 'var(--text-sm)'
      }}>
        {error}
      </div>
    )
  }

  if (!today || today.meals_today.length === 0) {
    return (
      <div style={{
        display: 'flex', flexDirection: 'column', alignItems: 'center',
        justifyContent: 'center', height: '40vh', gap: 'var(--space-4)', textAlign: 'center'
      }}>
        <div style={{ fontSize: 'var(--text-4xl)' }}>🥗</div>
        <p style={{ color: 'var(--text-secondary)', maxWidth: '300px' }}>
          No hay comidas asignadas para hoy. Es posible que sea día de descanso.
        </p>
      </div>
    )
  }

  const dateLabel = new Date(today.date + 'T12:00:00').toLocaleDateString('es-MX', {
    weekday: 'long', day: 'numeric', month: 'long',
  })

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
      <header style={{
        display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end',
        marginBottom: 'var(--space-4)'
      }}>
        <div>
          <h2 style={{
            fontFamily: 'var(--font-display)', fontSize: 'var(--text-xl)',
            color: 'var(--text-primary)', margin: 0, textTransform: 'capitalize'
          }}>
            {dateLabel}
          </h2>
          {today.template_label && (
            <p style={{ color: 'var(--text-muted)', fontSize: 'var(--text-xs)', marginTop: '4px' }}>
              Plantilla activa: <span style={{ color: 'var(--color-diet)' }}>{today.template_label}</span>
            </p>
          )}
        </div>
        <Badge variant="diet" size="sm">Hoy</Badge>
      </header>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
        {today.meals_today.map((meal, idx) => (
          <div
            key={idx}
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--border-subtle)',
              padding: 'var(--space-4)',
              display: 'flex',
              alignItems: 'flex-start',
              gap: 'var(--space-4)',
            }}
          >
            <div style={{
              fontSize: 'var(--text-xl)',
              minWidth: '28px',
              textAlign: 'center',
              marginTop: '2px',
            }}>
              {MEAL_EMOJI[meal.type] ?? '🍴'}
            </div>

            <div style={{ flex: 1 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', marginBottom: '6px' }}>
                <h3 style={{
                  fontFamily: 'var(--font-display)', fontSize: 'var(--text-sm)',
                  color: 'var(--color-diet)', margin: 0,
                  textTransform: 'uppercase', letterSpacing: 'var(--tracking-wide)'
                }}>
                  {meal.type}
                </h3>
                {meal.time && (
                  <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>
                    · {meal.time}
                  </span>
                )}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
                {meal.dishes.map((dish, di) => (
                  <p key={di} style={{
                    margin: 0, fontSize: 'var(--text-sm)', color: 'var(--text-primary)'
                  }}>
                    {dish}
                  </p>
                ))}
              </div>
              {meal.ingredients_preview && (
                <p style={{
                  margin: '6px 0 0', fontSize: 'var(--text-2xs)',
                  color: 'var(--text-muted)', fontStyle: 'italic'
                }}>
                  {meal.ingredients_preview}
                </p>
              )}
            </div>

            <input
              type="checkbox"
              style={{ width: '18px', height: '18px', accentColor: 'var(--color-diet)', cursor: 'pointer', marginTop: '2px' }}
            />
          </div>
        ))}
      </div>
    </div>
  )
}
