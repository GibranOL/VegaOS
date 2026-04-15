import React, { useState, useEffect } from 'react'
import { useDietStore } from '../../store/diet.store'
import { TodayMeals } from './TodayMeals'
import { Templates } from './Templates'
import { Inventory } from './Inventory'
import { UploadPDF } from './UploadPDF'

type DietSubView = 'today' | 'templates' | 'inventory' | 'upload'

export function Diet() {
  const [activeSubView, setActiveSubView] = useState<DietSubView>('today')
  const { fetchTemplates, fetchInventory } = useDietStore()

  useEffect(() => {
    fetchTemplates()
    fetchInventory()
  }, [])

  const subNavItems: { id: DietSubView; label: string }[] = [
    { id: 'today', label: 'Hoy' },
    { id: 'templates', label: 'Plantillas' },
    { id: 'inventory', label: 'Inventario' },
    { id: 'upload', label: 'Subir PDF' },
  ]

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        padding: 'var(--space-6)',
        maxWidth: '1200px',
        margin: '0 auto',
        width: '100%',
      }}
    >
      {/* Sub-nav */}
      <nav
        style={{
          display: 'flex',
          gap: 'var(--space-4)',
          marginBottom: 'var(--space-8)',
          borderBottom: '1px solid var(--border-subtle)',
          paddingBottom: 'var(--space-2)',
        }}
      >
        {subNavItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveSubView(item.id)}
            style={{
              background: 'none',
              border: 'none',
              padding: 'var(--space-2) var(--space-4)',
              color: activeSubView === item.id ? 'var(--color-diet)' : 'var(--text-secondary)',
              fontFamily: 'var(--font-display)',
              fontSize: 'var(--text-sm)',
              fontWeight: activeSubView === item.id ? 'var(--weight-semibold)' : 'var(--weight-medium)',
              cursor: 'pointer',
              position: 'relative',
              transition: 'color var(--duration-fast)',
              letterSpacing: 'var(--tracking-wider)',
              textTransform: 'uppercase',
            }}
          >
            {item.label}
            {activeSubView === item.id && (
              <div
                style={{
                  position: 'absolute',
                  bottom: '-2px',
                  left: 0,
                  right: 0,
                  height: '2px',
                  backgroundColor: 'var(--color-diet)',
                  borderRadius: '1px',
                }}
              />
            )}
          </button>
        ))}
      </nav>

      {/* View Content */}
      <div style={{ flex: 1, minHeight: 0 }}>
        {activeSubView === 'today' && <TodayMeals />}
        {activeSubView === 'templates' && <Templates />}
        {activeSubView === 'inventory' && <Inventory />}
        {activeSubView === 'upload' && <UploadPDF />}
      </div>
    </div>
  )
}
