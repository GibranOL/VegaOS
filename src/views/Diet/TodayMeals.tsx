import React from 'react'
import { useDietStore } from '../../store/diet.store'
import { Badge } from '../../components/ui/Badge'

export function TodayMeals() {
  const { activeTemplate, isLoading } = useDietStore()

  if (isLoading) {
    return (
      <div style={{ color: 'var(--text-muted)', textAlign: 'center', marginTop: '40px' }}>
        Cargando plan de alimentación...
      </div>
    )
  }

  if (!activeTemplate) {
    return (
      <div style={{ 
        display: 'flex', 
        flexDirection: 'column', 
        alignItems: 'center', 
        justifyContent: 'center', 
        height: '40vh',
        gap: 'var(--space-4)',
        textAlign: 'center'
      }}>
        <div style={{ fontSize: 'var(--text-4xl)' }}>🥗</div>
        <p style={{ color: 'var(--text-secondary)', maxWidth: '300px' }}>
          No hay una plantilla activa. Sube un PDF para comenzar o selecciona una en "Plantillas".
        </p>
      </div>
    )
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
      <header style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'flex-end',
        marginBottom: 'var(--space-4)'
      }}>
        <div>
          <h2 style={{ 
            fontFamily: 'var(--font-display)', 
            fontSize: 'var(--text-xl)', 
            color: 'var(--text-primary)',
            margin: 0
          }}>
            Plan del día
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: 'var(--text-xs)', marginTop: '4px' }}>
            Plantilla activa: <span style={{ color: 'var(--color-diet)' }}>{activeTemplate.label} — {activeTemplate.name}</span>
          </p>
        </div>
        <Badge variant="diet" size="sm">Hoy</Badge>
      </header>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
        {activeTemplate.meals.map((meal) => (
          <div
            key={meal.id}
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--border-subtle)',
              padding: 'var(--space-4)',
              display: 'flex',
              alignItems: 'center',
              gap: 'var(--space-4)',
            }}
          >
            <div style={{
              minWidth: '100px',
              fontFamily: 'var(--font-display)',
              fontSize: 'var(--text-xs)',
              color: 'var(--text-muted)',
              borderRight: '1px solid var(--border-subtle)',
              paddingRight: 'var(--space-4)'
            }}>
              {meal.time_suggest}
            </div>
            
            <div style={{ flex: 1 }}>
              <h3 style={{ 
                fontFamily: 'var(--font-display)', 
                fontSize: 'var(--text-sm)', 
                color: 'var(--color-diet)',
                margin: 0,
                marginBottom: '4px',
                textTransform: 'uppercase',
                letterSpacing: 'var(--tracking-wide)'
              }}>
                {meal.meal_type}
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                {meal.dishes.map((dish) => (
                  <p key={dish.id} style={{ 
                    margin: 0, 
                    fontSize: 'var(--text-sm)', 
                    color: 'var(--text-primary)' 
                  }}>
                    {dish.name}
                  </p>
                ))}
              </div>
            </div>

            <input 
              type="checkbox" 
              style={{
                width: '18px',
                height: '18px',
                accentColor: 'var(--color-diet)',
                cursor: 'pointer'
              }}
            />
          </div>
        ))}
      </div>

      <footer style={{ 
        marginTop: 'var(--space-6)', 
        padding: 'var(--space-4)', 
        borderRadius: 'var(--radius-md)',
        backgroundColor: 'rgba(62, 207, 142, 0.05)',
        border: '1px dashed rgba(62, 207, 142, 0.2)',
        textAlign: 'center'
      }}>
        <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: 'var(--text-xs)' }}>
          Mañana toca: <span style={{ color: 'var(--text-primary)', fontWeight: 'var(--weight-semibold)' }}>Plantilla C</span>
        </p>
      </footer>
    </div>
  )
}
