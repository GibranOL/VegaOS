import React, { useState } from 'react'
import { useHealthStore } from '../../store/health.store'
import { TimeInput } from '../../components/ui/TimeInput'

export function SleepTracker() {
  const { logSleep } = useHealthStore()
  const [bedtime, setBedtime] = useState('22:30')
  const [wakeTime, setWakeTime] = useState('07:00')

  const handleSave = async () => {
    // Correctly handle date for bedtime (yesterday) vs wake_time (today)
    const today = new Date().toISOString().split('T')[0]
    const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0]
    
    await logSleep({ 
      bedtime: `${yesterday}T${bedtime}:00`, 
      wake_time: `${today}T${wakeTime}:00` 
    })
    alert('Registro de sueño guardado')
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-8)' }}>
      <header>
        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-xl)', color: 'var(--text-primary)', margin: 0 }}>
          ¿Cómo dormiste?
        </h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: 'var(--text-sm)', marginTop: '4px' }}>
          El descanso es el combustible de tu productividad.
        </p>
      </header>

      <div style={{ 
        backgroundColor: 'var(--bg-surface)', 
        padding: 'var(--space-8)', 
        borderRadius: 'var(--radius-xl)',
        border: '1px solid var(--border-subtle)',
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--space-10)',
        alignItems: 'center'
      }}>
        <div style={{ display: 'flex', gap: 'var(--space-10)', width: '100%', justifyContent: 'center' }}>
          <TimeInput label="Me fui a dormir" value={bedtime} onChange={setBedtime} />
          <TimeInput label="Me desperté" value={wakeTime} onChange={setWakeTime} />
        </div>

        <div style={{ 
          padding: 'var(--space-6)', 
          backgroundColor: 'var(--bg-raised)', 
          borderRadius: 'var(--radius-lg)', 
          border: '1px dashed var(--border-default)',
          textAlign: 'center',
          width: '100%'
        }}>
          <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: 'var(--text-xs)', textTransform: 'uppercase', letterSpacing: 'var(--tracking-widest)' }}>
            Duración estimada
          </p>
          <span style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-4xl)', color: 'var(--color-sleep)', fontWeight: 'var(--weight-bold)' }}>
            8h 30m
          </span>
        </div>

        <button 
          onClick={handleSave}
          style={{
            width: '100%',
            backgroundColor: 'var(--color-sleep)',
            color: 'var(--bg-base)',
            border: 'none',
            borderRadius: 'var(--radius-md)',
            padding: 'var(--space-4)',
            fontFamily: 'var(--font-display)',
            fontWeight: 'var(--weight-bold)',
            cursor: 'pointer',
            letterSpacing: 'var(--tracking-wider)',
            textTransform: 'uppercase'
          }}
        >
          Guardar Sueño
        </button>
      </div>
    </div>
  )
}
