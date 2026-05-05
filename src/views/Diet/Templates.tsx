import { useState } from 'react'
import { useDietStore } from '../../store/diet.store'
import type { FullTemplate } from '../../store/diet.store'

const TEMPLATE_COLORS = [
  'var(--color-diet)',
  'var(--color-tasks)',
  'var(--color-health)',
  'var(--color-accent)',
]

function colorForIdx(i: number) {
  return TEMPLATE_COLORS[i % TEMPLATE_COLORS.length]
}

export function Templates() {
  const { templates, fullTemplates, toggleTemplate, isLoading } = useDietStore()
  const [selectedId, setSelectedId] = useState<string | null>(null)

  const selectedFull: FullTemplate | null =
    fullTemplates.find(t => t.id === selectedId) ?? null

  if (isLoading) {
    return <div style={{ color: 'var(--text-muted)', textAlign: 'center', marginTop: '40px' }}>Cargando plantillas...</div>
  }

  if (templates.length === 0) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '40vh', gap: 'var(--space-4)', textAlign: 'center' }}>
        <div style={{ fontSize: 'var(--text-4xl)' }}>📋</div>
        <p style={{ color: 'var(--text-secondary)', maxWidth: '300px' }}>No hay plantillas. Sube PDFs en la tab "Subir PDF".</p>
      </div>
    )
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
      <header>
        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-xl)', color: 'var(--text-primary)', margin: 0 }}>
          Plantillas de Alimentación
        </h2>
        <p style={{ color: 'var(--text-muted)', fontSize: 'var(--text-sm)', marginTop: '4px' }}>
          {templates.length} plantilla{templates.length !== 1 ? 's' : ''} · haz clic para ver el detalle
        </p>
      </header>

      {/* Grid de plantillas */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 'var(--space-4)' }}>
        {templates.map((template, idx) => {
          const color = colorForIdx(idx)
          const isSelected = selectedId === template.id
          return (
            <div
              key={template.id}
              onClick={() => setSelectedId(isSelected ? null : template.id)}
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderRadius: 'var(--radius-lg)',
                border: `1px solid ${isSelected ? color : template.is_active ? `${color}66` : 'var(--border-subtle)'}`,
                padding: 'var(--space-5)',
                cursor: 'pointer',
                position: 'relative', overflow: 'hidden',
                boxShadow: isSelected ? `0 0 0 2px ${color}` : template.is_active ? `0 0 16px ${color}1a` : 'none',
                transition: 'all var(--duration-normal)',
              }}
            >
              {template.is_active && (
                <div style={{
                  position: 'absolute', top: 0, right: 0,
                  backgroundColor: color, color: 'var(--bg-base)',
                  fontSize: '10px', fontFamily: 'var(--font-display)',
                  fontWeight: 'var(--weight-bold)', padding: '2px 8px',
                  borderRadius: '0 0 0 var(--radius-sm)', textTransform: 'uppercase'
                }}>
                  Activo
                </div>
              )}

              <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)', marginBottom: 'var(--space-3)' }}>
                <div style={{
                  width: '44px', height: '44px', borderRadius: 'var(--radius-md)', flexShrink: 0,
                  backgroundColor: template.is_active ? color : 'var(--bg-raised)',
                  color: template.is_active ? 'var(--bg-base)' : 'var(--text-secondary)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontFamily: 'var(--font-display)', fontSize: 'var(--text-xl)', fontWeight: 'var(--weight-bold)',
                }}>
                  {template.label}
                </div>
                <div>
                  <h3 style={{ margin: 0, fontSize: 'var(--text-sm)', color: 'var(--text-primary)' }}>
                    {template.source_pdf_name.replace('.pdf', '')}
                  </h3>
                  <p style={{ margin: 0, fontSize: 'var(--text-2xs)', color: 'var(--text-muted)' }}>
                    {new Date(template.uploaded_at).toLocaleDateString('es-MX')}
                  </p>
                </div>
              </div>

              <p style={{ margin: '0 0 var(--space-3)', fontSize: 'var(--text-xs)', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                {template.meals_summary}
              </p>

              <div style={{ paddingTop: 'var(--space-3)', borderTop: '1px solid var(--border-subtle)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>
                  {template.meals_count} comidas
                </span>
                <button
                  onClick={(e) => { e.stopPropagation(); toggleTemplate(template.id, !template.is_active) }}
                  style={{
                    background: 'none',
                    border: `1px solid ${template.is_active ? 'var(--border-subtle)' : color}`,
                    borderRadius: 'var(--radius-sm)', padding: '3px 10px',
                    color: template.is_active ? 'var(--text-muted)' : color,
                    fontSize: 'var(--text-2xs)', fontFamily: 'var(--font-display)',
                    cursor: 'pointer', textTransform: 'uppercase',
                    transition: 'all var(--duration-fast)',
                  }}
                >
                  {template.is_active ? 'Desactivar' : 'Activar'}
                </button>
              </div>
            </div>
          )
        })}
      </div>

      {/* Panel de detalle */}
      {selectedFull && (
        <TemplateDetail
          template={selectedFull}
          color={colorForIdx(templates.findIndex(t => t.id === selectedFull.id))}
          onClose={() => setSelectedId(null)}
        />
      )}
    </div>
  )
}

function TemplateDetail({ template, color, onClose }: { template: FullTemplate; color: string; onClose: () => void }) {
  const [openMealIdx, setOpenMealIdx] = useState<number | null>(0)

  return (
    <div style={{
      backgroundColor: 'var(--bg-surface)',
      borderRadius: 'var(--radius-xl)',
      border: `1px solid ${color}44`,
      padding: 'var(--space-6)',
      boxShadow: `0 0 24px ${color}18`,
    }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 'var(--space-6)' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
            <div style={{
              width: '36px', height: '36px', borderRadius: 'var(--radius-md)',
              backgroundColor: color, color: 'var(--bg-base)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontFamily: 'var(--font-display)', fontSize: 'var(--text-lg)', fontWeight: 'var(--weight-bold)',
            }}>
              {template.label}
            </div>
            <h3 style={{ margin: 0, fontFamily: 'var(--font-display)', fontSize: 'var(--text-lg)', color: 'var(--text-primary)' }}>
              {template.source_pdf_name.replace('.pdf', '')}
            </h3>
          </div>
          <p style={{ margin: '6px 0 0', fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>
            {template.meals.length} comidas · confianza {Math.round(template.confidence * 100)}%
          </p>
        </div>
        <button
          onClick={onClose}
          style={{ background: 'none', border: 'none', color: 'var(--text-muted)', fontSize: 'var(--text-lg)', cursor: 'pointer', padding: '4px 8px' }}
        >
          ✕
        </button>
      </div>

      {/* Meals accordion */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
        {template.meals.map((meal, mi) => {
          const isOpen = openMealIdx === mi
          return (
            <div key={mi} style={{
              borderRadius: 'var(--radius-md)',
              border: `1px solid ${isOpen ? color + '44' : 'var(--border-subtle)'}`,
              overflow: 'hidden',
              transition: 'border-color var(--duration-fast)',
            }}>
              {/* Meal header */}
              <button
                onClick={() => setOpenMealIdx(isOpen ? null : mi)}
                style={{
                  width: '100%', background: isOpen ? `${color}0d` : 'transparent',
                  border: 'none', padding: 'var(--space-3) var(--space-4)',
                  display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                  cursor: 'pointer', transition: 'background var(--duration-fast)',
                }}
              >
                <span style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-sm)', color: isOpen ? color : 'var(--text-primary)', fontWeight: 'var(--weight-semibold)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  {meal.mealType}
                </span>
                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
                  <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>
                    {meal.dishes.length} platillo{meal.dishes.length !== 1 ? 's' : ''}
                  </span>
                  <span style={{ color: 'var(--text-muted)', fontSize: 'var(--text-sm)' }}>{isOpen ? '▲' : '▼'}</span>
                </div>
              </button>

              {/* Dishes */}
              {isOpen && (
                <div style={{ padding: 'var(--space-4)', borderTop: `1px solid ${color}22`, display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
                  {meal.dishes.map((dish, di) => (
                    <div key={di}>
                      <p style={{ margin: '0 0 var(--space-2)', fontWeight: 'var(--weight-semibold)', fontSize: 'var(--text-sm)', color: 'var(--text-primary)' }}>
                        {dish.name}
                      </p>
                      {dish.ingredients.length > 0 && (
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-2)' }}>
                          {dish.ingredients.map((ing, ii) => (
                            <span key={ii} style={{
                              fontSize: 'var(--text-2xs)', padding: '2px 8px',
                              borderRadius: '100px',
                              backgroundColor: 'var(--bg-raised)', color: 'var(--text-secondary)',
                            }}>
                              {ing.name}{ing.quantity ? ` · ${ing.quantity}${ing.unit}` : ''}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
