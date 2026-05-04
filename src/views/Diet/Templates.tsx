import { useDietStore } from '../../store/diet.store'

const TEMPLATE_COLORS = [
  'var(--color-diet)',
  'var(--color-tasks)',
  'var(--color-health)',
  'var(--color-accent)',
]

export function Templates() {
  const { templates, toggleTemplate, isLoading } = useDietStore()

  if (isLoading) {
    return (
      <div style={{ color: 'var(--text-muted)', textAlign: 'center', marginTop: '40px' }}>
        Cargando plantillas...
      </div>
    )
  }

  if (templates.length === 0) {
    return (
      <div style={{
        display: 'flex', flexDirection: 'column', alignItems: 'center',
        justifyContent: 'center', height: '40vh', gap: 'var(--space-4)', textAlign: 'center'
      }}>
        <div style={{ fontSize: 'var(--text-4xl)' }}>📋</div>
        <p style={{ color: 'var(--text-secondary)', maxWidth: '300px' }}>
          No hay plantillas cargadas. Sube PDFs en la app Dieta para comenzar.
        </p>
      </div>
    )
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
      <header>
        <h2 style={{
          fontFamily: 'var(--font-display)', fontSize: 'var(--text-xl)',
          color: 'var(--text-primary)', margin: 0
        }}>
          Plantillas de Alimentación
        </h2>
        <p style={{ color: 'var(--text-muted)', fontSize: 'var(--text-sm)', marginTop: '4px' }}>
          {templates.length} plantilla{templates.length !== 1 ? 's' : ''} · gestiona desde la app Dieta
        </p>
      </header>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
        gap: 'var(--space-4)'
      }}>
        {templates.map((template, idx) => {
          const color = TEMPLATE_COLORS[idx % TEMPLATE_COLORS.length]
          return (
            <div
              key={template.id}
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderRadius: 'var(--radius-lg)',
                border: `1px solid ${template.is_active ? color : 'var(--border-subtle)'}`,
                padding: 'var(--space-5)',
                position: 'relative',
                overflow: 'hidden',
                boxShadow: template.is_active ? `0 0 20px ${color}1a` : 'none',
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

              <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)', marginBottom: 'var(--space-4)' }}>
                <div style={{
                  width: '44px', height: '44px',
                  borderRadius: 'var(--radius-md)',
                  backgroundColor: template.is_active ? color : 'var(--bg-raised)',
                  color: template.is_active ? 'var(--bg-base)' : 'var(--text-secondary)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontFamily: 'var(--font-display)', fontSize: 'var(--text-xl)',
                  fontWeight: 'var(--weight-bold)',
                  transition: 'all var(--duration-normal)',
                }}>
                  {template.label}
                </div>
                <div>
                  <h3 style={{ margin: 0, fontSize: 'var(--text-sm)', color: 'var(--text-primary)' }}>
                    {template.source_pdf_name.replace('.pdf', '')}
                  </h3>
                  <p style={{ margin: 0, fontSize: 'var(--text-2xs)', color: 'var(--text-muted)' }}>
                    Subido: {new Date(template.uploaded_at).toLocaleDateString('es-MX')}
                  </p>
                </div>
              </div>

              <p style={{
                margin: '0 0 var(--space-4)', fontSize: 'var(--text-xs)',
                color: 'var(--text-secondary)', lineHeight: 1.5
              }}>
                {template.meals_summary}
              </p>

              <div style={{
                paddingTop: 'var(--space-3)', borderTop: '1px solid var(--border-subtle)',
                display: 'flex', justifyContent: 'space-between', alignItems: 'center'
              }}>
                <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>
                  {template.meals_count} comidas
                  {template.confidence < 0.9 && (
                    <span style={{ marginLeft: '6px', color: 'var(--color-warning)' }}>
                      · {Math.round(template.confidence * 100)}% conf.
                    </span>
                  )}
                </span>
                <button
                  onClick={() => toggleTemplate(template.id, !template.is_active)}
                  style={{
                    background: 'none', border: `1px solid ${template.is_active ? 'var(--border-subtle)' : color}`,
                    borderRadius: 'var(--radius-sm)', padding: '3px 10px',
                    color: template.is_active ? 'var(--text-muted)' : color,
                    fontSize: 'var(--text-2xs)', fontFamily: 'var(--font-display)',
                    cursor: 'pointer', textTransform: 'uppercase', letterSpacing: '0.05em',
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
    </div>
  )
}
