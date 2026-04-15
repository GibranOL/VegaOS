import React, { useState } from 'react'
import { useHealthStore } from '../../store/health.store'
import { Slider } from '../../components/ui/Slider'

export function MoodTracker() {
  const { logMood } = useHealthStore()
  const [energy, setEnergy] = useState(5)
  const [stress, setStress] = useState(5)
  const [note, setNote] = useState('')
  const [noteType, setNoteType] = useState<'reflection' | 'idea'>('reflection')

  const handleSave = async () => {
    await logMood({ energy, stress, note, note_type: noteType })
    setNote('')
    alert('Registro guardado')
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-8)' }}>
      <header>
        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-xl)', color: 'var(--text-primary)', margin: 0 }}>
          ¿Cómo estás hoy?
        </h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: 'var(--text-sm)', marginTop: '4px' }}>
          Monitorea tu energía y estrés para ajustar tu carga de trabajo.
        </p>
      </header>

      <div style={{ 
        backgroundColor: 'var(--bg-surface)', 
        padding: 'var(--space-8)', 
        borderRadius: 'var(--radius-xl)',
        border: '1px solid var(--border-subtle)',
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--space-10)'
      }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-8)' }}>
          <Slider 
            label="Energía" 
            value={energy} 
            onChange={setEnergy} 
            variant="mental" 
            startIcon="😴" 
            endIcon="🔥" 
          />
          <Slider 
            label="Estrés" 
            value={stress} 
            onChange={setStress} 
            variant="meds" 
            startIcon="😌" 
            endIcon="😤" 
          />
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
          <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
            <button 
              onClick={() => setNoteType('reflection')}
              style={{
                flex: 1,
                padding: 'var(--space-2)',
                backgroundColor: noteType === 'reflection' ? 'var(--bg-raised)' : 'transparent',
                border: `1px solid ${noteType === 'reflection' ? 'var(--color-mental)' : 'var(--border-subtle)'}`,
                borderRadius: 'var(--radius-md)',
                color: noteType === 'reflection' ? 'var(--text-primary)' : 'var(--text-muted)',
                fontFamily: 'var(--font-display)',
                fontSize: 'var(--text-xs)',
                cursor: 'pointer'
              }}
            >
              💭 INTROSPECCIÓN
            </button>
            <button 
              onClick={() => setNoteType('idea')}
              style={{
                flex: 1,
                padding: 'var(--space-2)',
                backgroundColor: noteType === 'idea' ? 'var(--bg-raised)' : 'transparent',
                border: `1px solid ${noteType === 'idea' ? 'var(--color-cortana)' : 'var(--border-subtle)'}`,
                borderRadius: 'var(--radius-md)',
                color: noteType === 'idea' ? 'var(--text-primary)' : 'var(--text-muted)',
                fontFamily: 'var(--font-display)',
                fontSize: 'var(--text-xs)',
                cursor: 'pointer'
              }}
            >
              💡 IDEA
            </button>
          </div>
          
          <textarea 
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder={noteType === 'reflection' ? "Escribe una reflexión corta..." : "Anota esa idea brillante..."}
            style={{
              backgroundColor: 'var(--bg-raised)',
              border: '1px solid var(--border-default)',
              borderRadius: 'var(--radius-md)',
              color: 'var(--text-primary)',
              padding: 'var(--space-4)',
              minHeight: '100px',
              fontFamily: 'var(--font-body)',
              resize: 'none'
            }}
          />
        </div>

        <button 
          onClick={handleSave}
          style={{
            backgroundColor: 'var(--color-mental)',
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
          Guardar Registro
        </button>
      </div>
    </div>
  )
}
