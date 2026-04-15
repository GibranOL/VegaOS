import React, { useEffect } from 'react'
import { useHealthStore } from '../../store/health.store'
import { Badge } from '../../components/ui/Badge'

export function Medications() {
  const { medications, fetchMedications, logMedicationTaken } = useHealthStore()

  useEffect(() => {
    fetchMedications()
  }, [])

  const anticoagulante = medications.find(m => m.name.toLowerCase().includes('anticoagulante'))

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-8)' }}>
      <header>
        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-xl)', color: 'var(--text-primary)', margin: 0 }}>
          Medicamentos y Suplementos
        </h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: 'var(--text-sm)', marginTop: '4px' }}>
          No olvides tu salud. Especialmente el anticoagulante.
        </p>
      </header>

      {anticoagulante && (
        <div style={{ 
          backgroundColor: 'var(--bg-surface)', 
          padding: 'var(--space-8)', 
          borderRadius: 'var(--radius-xl)',
          border: `2px solid ${anticoagulante.is_taken_today ? 'var(--color-diet)' : 'var(--color-meds)'}`,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          boxShadow: anticoagulante.is_taken_today ? 'none' : '0 0 20px rgba(255, 71, 87, 0.15)'
        }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)' }}>
              <span style={{ fontSize: 'var(--text-4xl)' }}>💊</span>
              <div>
                <h3 style={{ margin: 0, fontFamily: 'var(--font-display)', color: 'var(--text-primary)' }}>
                  {anticoagulante.name}
                </h3>
                <p style={{ margin: 0, fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>
                  Horario: {anticoagulante.schedule} · Diario
                </p>
              </div>
            </div>
          </div>
          
          <button 
            onClick={() => logMedicationTaken(anticoagulante.id)}
            disabled={anticoagulante.is_taken_today}
            style={{
              backgroundColor: anticoagulante.is_taken_today ? 'var(--bg-raised)' : 'var(--color-meds)',
              color: anticoagulante.is_taken_today ? 'var(--color-diet)' : 'white',
              border: 'none',
              borderRadius: 'var(--radius-md)',
              padding: 'var(--space-3) var(--space-6)',
              fontFamily: 'var(--font-display)',
              fontWeight: 'var(--weight-bold)',
              cursor: anticoagulante.is_taken_today ? 'default' : 'pointer'
            }}
          >
            {anticoagulante.is_taken_today ? '✓ TOMADO' : 'MARCAR COMO TOMADO'}
          </button>
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
        <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-xs)', color: 'var(--text-muted)', textTransform: 'uppercase' }}>
          Otros medicamentos
        </h3>
        {medications.filter(m => m.id !== anticoagulante?.id).map(med => (
          <div key={med.id} style={{ 
            backgroundColor: 'var(--bg-surface)', 
            padding: 'var(--space-4)', 
            borderRadius: 'var(--radius-lg)', 
            border: '1px solid var(--border-subtle)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)' }}>
              <span style={{ fontSize: 'var(--text-xl)' }}>💊</span>
              <div>
                <p style={{ margin: 0, color: 'var(--text-primary)', fontWeight: 'var(--weight-medium)' }}>{med.name}</p>
                <p style={{ margin: 0, fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>{med.schedule} · {med.frequency}</p>
              </div>
            </div>
            <button 
              onClick={() => logMedicationTaken(med.id)}
              disabled={med.is_taken_today}
              style={{
                background: 'none',
                border: `1px solid ${med.is_taken_today ? 'var(--color-diet)' : 'var(--border-default)'}`,
                borderRadius: 'var(--radius-sm)',
                color: med.is_taken_today ? 'var(--color-diet)' : 'var(--text-secondary)',
                padding: '4px 12px',
                fontSize: 'var(--text-2xs)',
                fontFamily: 'var(--font-display)',
                cursor: med.is_taken_today ? 'default' : 'pointer'
              }}
            >
              {med.is_taken_today ? 'TOMADO' : 'MARCAR'}
            </button>
          </div>
        ))}
        
        <button style={{
          marginTop: 'var(--space-4)',
          background: 'none',
          border: '1px dashed var(--border-default)',
          color: 'var(--text-muted)',
          padding: 'var(--space-3)',
          borderRadius: 'var(--radius-md)',
          fontFamily: 'var(--font-display)',
          fontSize: 'var(--text-xs)',
          cursor: 'pointer'
        }}>
          + AGREGAR MEDICAMENTO
        </button>
      </div>
    </div>
  )
}
