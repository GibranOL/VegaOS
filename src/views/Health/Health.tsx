import React, { useState } from 'react'
import { MoodTracker } from './MoodTracker'
import { SleepTracker } from './SleepTracker'
import { Medications } from './Medications'
import { GymView } from './GymView'

type HealthSubView = 'mental' | 'sleep' | 'meds' | 'gym'

export function Health() {
  const [activeSubView, setActiveSubView] = useState<HealthSubView>('mental')

  const tabs: { id: HealthSubView; label: string; icon: string }[] = [
    { id: 'mental', label: 'Mental', icon: '💭' },
    { id: 'sleep', label: 'Sueño', icon: '🌙' },
    { id: 'meds', label: 'Meds', icon: '💊' },
    { id: 'gym', label: 'Gym', icon: '💪' },
  ]

  return (
    <div style={{
      padding: 'var(--space-8)',
      maxWidth: '1000px',
      margin: '0 auto',
      width: '100%',
      display: 'flex',
      flexDirection: 'column',
      gap: 'var(--space-8)'
    }}>
      <header style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--space-6)'
      }}>
        <h1 style={{
          fontFamily: 'var(--font-display)',
          fontSize: 'var(--text-3xl)',
          color: 'var(--text-primary)',
          margin: 0
        }}>
          Salud y Bienestar
        </h1>

        <nav style={{
          display: 'flex',
          gap: 'var(--space-2)',
          backgroundColor: 'var(--bg-surface)',
          padding: 'var(--space-1)',
          borderRadius: 'var(--radius-lg)',
          border: '1px solid var(--border-subtle)',
          width: 'fit-content'
        }}>
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveSubView(tab.id)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 'var(--space-2)',
                background: activeSubView === tab.id ? 'var(--bg-raised)' : 'transparent',
                border: activeSubView === tab.id ? '1px solid var(--border-default)' : '1px solid transparent',
                padding: 'var(--space-2) var(--space-4)',
                borderRadius: 'var(--radius-md)',
                color: activeSubView === tab.id ? 'var(--text-primary)' : 'var(--text-muted)',
                fontFamily: 'var(--font-display)',
                fontSize: 'var(--text-xs)',
                fontWeight: 'var(--weight-semibold)',
                cursor: 'pointer',
                transition: 'all var(--duration-fast)',
                textTransform: 'uppercase',
                letterSpacing: 'var(--tracking-wider)'
              }}
            >
              <span>{tab.icon}</span>
              {tab.label}
            </button>
          ))}
        </nav>
      </header>

      <main style={{ minHeight: '500px' }}>
        {activeSubView === 'mental' && <MoodTracker />}
        {activeSubView === 'sleep' && <SleepTracker />}
        {activeSubView === 'meds' && <Medications />}
        {activeSubView === 'gym' && <GymView />}
      </main>
    </div>
  )
}
