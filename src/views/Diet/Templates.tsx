import React from 'react'
import { useDietStore } from '../../store/diet.store'
import { Badge } from '../../components/ui/Badge'

export function Templates() {
  const { templates, toggleActiveTemplate } = useDietStore()

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
      <header>
        <h2 style={{ 
          fontFamily: 'var(--font-display)', 
          fontSize: 'var(--text-xl)', 
          color: 'var(--text-primary)',
          margin: 0
        }}>
          Plantillas de Alimentación
        </h2>
        <p style={{ color: 'var(--text-muted)', fontSize: 'var(--text-sm)', marginTop: '4px' }}>
          Gestiona tus planes nutricionales parseados desde PDFs.
        </p>
      </header>

      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', 
        gap: 'var(--space-4)' 
      }}>
        {templates.map((template) => (
          <div
            key={template.id}
            onClick={() => toggleActiveTemplate(template.id)}
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderRadius: 'var(--radius-lg)',
              border: `1px solid ${template.is_active ? 'var(--color-diet)' : 'var(--border-subtle)'}`,
              padding: 'var(--space-5)',
              cursor: 'pointer',
              transition: 'all var(--duration-normal)',
              position: 'relative',
              overflow: 'hidden',
              boxShadow: template.is_active ? '0 0 20px rgba(62, 207, 142, 0.1)' : 'none',
            }}
          >
            {template.is_active && (
              <div style={{
                position: 'absolute',
                top: 0,
                right: 0,
                backgroundColor: 'var(--color-diet)',
                color: 'var(--bg-base)',
                fontSize: '10px',
                fontFamily: 'var(--font-display)',
                fontWeight: 'var(--weight-bold)',
                padding: '2px 8px',
                borderRadius: '0 0 0 var(--radius-sm)',
                textTransform: 'uppercase'
              }}>
                Activo
              </div>
            )}

            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)', marginBottom: 'var(--space-4)' }}>
              <div style={{
                width: '40px',
                height: '40px',
                borderRadius: 'var(--radius-md)',
                backgroundColor: template.is_active ? 'var(--color-diet)' : 'var(--bg-raised)',
                color: template.is_active ? 'var(--bg-base)' : 'var(--text-secondary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontFamily: 'var(--font-display)',
                fontSize: 'var(--text-xl)',
                fontWeight: 'var(--weight-bold)'
              }}>
                {template.label}
              </div>
              <div>
                <h3 style={{ margin: 0, fontSize: 'var(--text-md)', color: 'var(--text-primary)' }}>
                  {template.name}
                </h3>
                <p style={{ margin: 0, fontSize: 'var(--text-2xs)', color: 'var(--text-muted)' }}>
                  Subido: {new Date(template.created_at).toLocaleDateString()}
                </p>
              </div>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-2)' }}>
              {template.meals.map(m => (
                <Badge key={m.id} size="sm" variant="default">
                  {m.meal_type.split(' ')[0]}
                </Badge>
              ))}
            </div>

            <div style={{ 
              marginTop: 'var(--space-5)', 
              paddingTop: 'var(--space-4)', 
              borderTop: '1px solid var(--border-subtle)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>
                {template.meals.length} comidas
              </span>
              <button style={{
                background: 'none',
                border: 'none',
                color: 'var(--color-error)',
                fontSize: 'var(--text-2xs)',
                fontFamily: 'var(--font-display)',
                cursor: 'pointer',
                opacity: 0.5,
                padding: '4px'
              }}>
                ELIMINAR
              </button>
            </div>
          </div>
        ))}

        {/* Placeholder para agregar */}
        <div style={{
          borderRadius: 'var(--radius-lg)',
          border: '2px dashed var(--border-subtle)',
          padding: 'var(--space-5)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 'var(--space-2)',
          color: 'var(--text-muted)',
          cursor: 'pointer',
          minHeight: '180px',
          transition: 'all var(--duration-normal)',
        }}
        onMouseOver={(e) => {
          e.currentTarget.style.borderColor = 'var(--text-muted)'
          e.currentTarget.style.color = 'var(--text-secondary)'
        }}
        onMouseOut={(e) => {
          e.currentTarget.style.borderColor = 'var(--border-subtle)'
          e.currentTarget.style.color = 'var(--text-muted)'
        }}
        >
          <span style={{ fontSize: 'var(--text-3xl)' }}>+</span>
          <span style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-xs)', textTransform: 'uppercase' }}>
            Nueva Plantilla
          </span>
        </div>
      </div>
    </div>
  )
}
