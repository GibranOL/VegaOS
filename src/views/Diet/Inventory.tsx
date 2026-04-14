import React from 'react'
import { useDietStore, InventoryItem } from '../../store/diet.store'
import { Badge } from '../../components/ui/Badge'

export function Inventory() {
  const { inventory } = useDietStore()

  const categories = Array.from(new Set(inventory.map(i => i.category || 'Otros')))

  const getExpirationBadge = (expires_at: string) => {
    const today = new Date()
    const expiry = new Date(expires_at)
    const diffDays = Math.ceil((expiry.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))

    if (diffDays < 0) return <Badge variant="error" size="sm">VENCIDO</Badge>
    if (diffDays === 0) return <Badge variant="meds" size="sm" pulse>VENCE HOY</Badge>
    if (diffDays <= 3) return <Badge variant="warning" size="sm">POR VENCER</Badge>
    return <Badge variant="success" size="sm">OK</Badge>
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h2 style={{ 
            fontFamily: 'var(--font-display)', 
            fontSize: 'var(--text-xl)', 
            color: 'var(--text-primary)',
            margin: 0
          }}>
            Inventario de Alimentos
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: 'var(--text-sm)', marginTop: '4px' }}>
            Control de insumos, caducidad y stock.
          </p>
        </div>
        <button style={{
          backgroundColor: 'var(--bg-raised)',
          border: '1px solid var(--border-default)',
          borderRadius: 'var(--radius-md)',
          color: 'var(--text-primary)',
          padding: 'var(--space-2) var(--space-4)',
          fontFamily: 'var(--font-display)',
          fontSize: 'var(--text-xs)',
          cursor: 'pointer',
          transition: 'all var(--duration-fast)',
        }}
        onMouseOver={(e) => (e.currentTarget.style.borderColor = 'var(--color-diet)')}
        onMouseOut={(e) => (e.currentTarget.style.borderColor = 'var(--border-default)')}
        >
          + AGREGAR ITEM
        </button>
      </header>

      {inventory.length === 0 ? (
        <div style={{ 
          display: 'flex', 
          flexDirection: 'column', 
          alignItems: 'center', 
          justifyContent: 'center', 
          height: '30vh',
          color: 'var(--text-muted)'
        }}>
          <p>Tu inventario está vacío. Comienza agregando algunos alimentos.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-8)' }}>
          {categories.map(cat => (
            <section key={cat}>
              <h3 style={{ 
                fontFamily: 'var(--font-display)', 
                fontSize: 'var(--text-xs)', 
                color: 'var(--text-muted)',
                textTransform: 'uppercase',
                letterSpacing: 'var(--tracking-widest)',
                marginBottom: 'var(--space-3)',
                paddingLeft: 'var(--space-1)'
              }}>
                {cat}
              </h3>
              <div style={{ 
                backgroundColor: 'var(--bg-surface)', 
                borderRadius: 'var(--radius-lg)', 
                border: '1px solid var(--border-subtle)',
                overflow: 'hidden'
              }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                      <th style={thStyle}>Nombre</th>
                      <th style={thStyle}>Cantidad</th>
                      <th style={thStyle}>Estado / Vence</th>
                      <th style={{ ...thStyle, textAlign: 'right' }}>Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {inventory.filter(i => (i.category || 'Otros') === cat).map(item => (
                      <tr key={item.id} style={{ borderBottom: '1px solid var(--border-subtle)', opacity: item.is_depleted ? 0.4 : 1 }}>
                        <td style={tdStyle}>
                          <div style={{ color: 'var(--text-primary)', fontWeight: 'var(--weight-medium)' }}>{item.name}</div>
                          <div style={{ color: 'var(--text-muted)', fontSize: '10px' }}>ID: {item.id}</div>
                        </td>
                        <td style={tdStyle}>
                          <span style={{ fontFamily: 'var(--font-display)', color: 'var(--text-primary)' }}>
                            {item.quantity} {item.unit}
                          </span>
                        </td>
                        <td style={tdStyle}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
                            {getExpirationBadge(item.expires_at)}
                            <span style={{ fontSize: 'var(--text-2xs)', color: 'var(--text-muted)', fontFamily: 'var(--font-display)' }}>
                              {new Date(item.expires_at).toLocaleDateString()}
                            </span>
                          </div>
                        </td>
                        <td style={{ ...tdStyle, textAlign: 'right' }}>
                          <button style={actionBtnStyle}>− 1</button>
                          <button style={actionBtnStyle}>+ 1</button>
                          <button style={{ ...actionBtnStyle, color: 'var(--color-error)' }}>×</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  )
}

const thStyle: React.CSSProperties = {
  padding: 'var(--space-3) var(--space-4)',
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

const actionBtnStyle: React.CSSProperties = {
  background: 'none',
  border: '1px solid var(--border-subtle)',
  borderRadius: 'var(--radius-sm)',
  color: 'var(--text-secondary)',
  padding: '2px 8px',
  fontSize: '10px',
  fontFamily: 'var(--font-display)',
  cursor: 'pointer',
  marginLeft: 'var(--space-2)',
}
