import { useState, useEffect } from 'react'
import { useDietStore } from '../../store/diet.store'
import { TodayMeals } from './TodayMeals'
import { Templates } from './Templates'
import { Rotation } from './Rotation'
import { UploadPDF } from './UploadPDF'

type DietSubView = 'today' | 'templates' | 'rotation' | 'upload'

const SUB_NAV: { id: DietSubView; label: string }[] = [
  { id: 'today', label: 'Hoy' },
  { id: 'templates', label: 'Plantillas' },
  { id: 'rotation', label: 'Rotación' },
  { id: 'upload', label: 'Subir PDF' },
]

export function Diet() {
  const [activeSubView, setActiveSubView] = useState<DietSubView>('today')
  const { fetchAll } = useDietStore()

  useEffect(() => { fetchAll() }, [])

  return (
    <div style={{
      display: 'flex', flexDirection: 'column', height: '100%',
      padding: 'var(--space-6)', maxWidth: '1200px', margin: '0 auto', width: '100%',
    }}>
      <nav style={{
        display: 'flex', gap: 'var(--space-4)', marginBottom: 'var(--space-8)',
        borderBottom: '1px solid var(--border-subtle)', paddingBottom: 'var(--space-2)',
      }}>
        {SUB_NAV.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveSubView(item.id)}
            style={{
              background: 'none', border: 'none',
              padding: 'var(--space-2) var(--space-4)',
              color: activeSubView === item.id ? 'var(--color-diet)' : 'var(--text-secondary)',
              fontFamily: 'var(--font-display)', fontSize: 'var(--text-sm)',
              fontWeight: activeSubView === item.id ? 'var(--weight-semibold)' : 'var(--weight-medium)',
              cursor: 'pointer', position: 'relative',
              transition: 'color var(--duration-fast)',
              letterSpacing: 'var(--tracking-wider)', textTransform: 'uppercase',
            }}
          >
            {item.label}
            {activeSubView === item.id && (
              <div style={{
                position: 'absolute', bottom: '-2px', left: 0, right: 0,
                height: '2px', backgroundColor: 'var(--color-diet)', borderRadius: '1px',
              }} />
            )}
          </button>
        ))}
      </nav>

      <div style={{ flex: 1, minHeight: 0, overflowY: 'auto' }}>
        {activeSubView === 'today' && <TodayMeals />}
        {activeSubView === 'templates' && <Templates />}
        {activeSubView === 'rotation' && <Rotation />}
        {activeSubView === 'upload' && <UploadPDF />}
      </div>
    </div>
  )
}
