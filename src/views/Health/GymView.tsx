import React, { useEffect, useState } from 'react'
import { useGymStore } from '../../store/gym.store'
import { Badge } from '../../components/ui/Badge'

export function GymView() {
  const { activePlan, todaySession, fetchActivePlan, logGymSession } = useGymStore()
  const [notes, setNotes] = useState('')

  useEffect(() => {
    fetchActivePlan()
  }, [])

  const handleComplete = async () => {
    if (!todaySession) return
    await logGymSession(todaySession.id, notes)
    setNotes('')
    alert('Entrenamiento registrado')
  }

  if (!activePlan) {
    return (
      <div style={{ textAlign: 'center', padding: 'var(--space-20)', color: 'var(--text-muted)' }}>
        <p>No hay un plan de entrenamiento activo.</p>
      </div>
    )
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-8)' }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
        <div>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-xl)', color: 'var(--text-primary)', margin: 0 }}>
            {activePlan.name}
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: 'var(--text-sm)', marginTop: '4px' }}>
            Sesión de hoy: <span style={{ color: 'var(--color-gym)', fontWeight: 'var(--weight-semibold)' }}>{todaySession?.session_name || 'DESCANSO'}</span>
          </p>
        </div>
        <div style={{ textAlign: 'right' }}>
          <Badge variant="meds" size="sm">⚠️ MÁX 160 PPM</Badge>
          <p style={{ margin: '4px 0 0', fontSize: '10px', color: 'var(--text-muted)' }}>Restricción post-trombosis</p>
        </div>
      </header>

      {todaySession ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
          <div style={{ 
            backgroundColor: 'var(--bg-surface)', 
            borderRadius: 'var(--radius-xl)', 
            border: '1px solid var(--border-subtle)',
            overflow: 'hidden'
          }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border-subtle)', backgroundColor: 'var(--bg-raised)' }}>
                  <th style={thStyle}>Ejercicio</th>
                  <th style={thStyle}>Series</th>
                  <th style={thStyle}>Reps</th>
                </tr>
              </thead>
              <tbody>
                {todaySession.exercises.map(ex => (
                  <tr key={ex.id} style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                    <td style={tdStyle}>{ex.name}</td>
                    <td style={tdStyle}>
                      <Badge variant="default" size="sm">{ex.sets} SETS</Badge>
                    </td>
                    <td style={tdStyle}>
                      <span style={{ fontFamily: 'var(--font-display)', color: 'var(--text-primary)' }}>{ex.reps}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {todaySession.cardio_note && (
            <div style={{ 
              padding: 'var(--space-4)', 
              backgroundColor: 'rgba(255, 112, 67, 0.05)', 
              border: '1px dashed var(--color-gym)', 
              borderRadius: 'var(--radius-lg)',
              color: 'var(--color-gym)',
              fontSize: 'var(--text-sm)'
            }}>
              <strong>Cardio:</strong> {todaySession.cardio_note}
            </div>
          )}

          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
            <textarea 
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Notas de la sesión (pesos, sensaciones...)"
              style={{
                backgroundColor: 'var(--bg-surface)',
                border: '1px solid var(--border-default)',
                borderRadius: 'var(--radius-md)',
                color: 'var(--text-primary)',
                padding: 'var(--space-4)',
                minHeight: '80px',
                fontFamily: 'var(--font-body)'
              }}
            />
            <button 
              onClick={handleComplete}
              style={{
                backgroundColor: 'var(--color-gym)',
                color: 'var(--bg-base)',
                border: 'none',
                borderRadius: 'var(--radius-md)',
                padding: 'var(--space-4)',
                fontFamily: 'var(--font-display)',
                fontWeight: 'var(--weight-bold)',
                cursor: 'pointer',
                textTransform: 'uppercase'
              }}
            >
              Completar Entrenamiento
            </button>
          </div>
        </div>
      ) : (
        <div style={{ 
          height: '200px', 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center', 
          backgroundColor: 'var(--bg-surface)',
          borderRadius: 'var(--radius-xl)',
          border: '1px dashed var(--border-subtle)',
          color: 'var(--text-muted)'
        }}>
          Hoy toca recuperar. ¡Disfruta el descanso!
        </div>
      )}
    </div>
  )
}

const thStyle: React.CSSProperties = {
  padding: 'var(--space-4)',
  fontSize: 'var(--text-2xs)',
  color: 'var(--text-muted)',
  fontFamily: 'var(--font-display)',
  textTransform: 'uppercase',
  fontWeight: 'var(--weight-semibold)',
}

const tdStyle: React.CSSProperties = {
  padding: 'var(--space-4)',
  fontSize: 'var(--text-sm)',
}
