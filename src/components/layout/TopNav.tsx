import React from 'react'

/* ==========================================================================
   TopNav — Fixed command bar at the top of the app
   Dense horizontal layout. Active tab has module accent color + indicator.
   ========================================================================== */

export type AppTab = 'dashboard' | 'diet' | 'projects' | 'health'

interface TabConfig {
  id: AppTab
  label: string
  icon: string
  accentColor: string
}

const TABS: TabConfig[] = [
  { id: 'dashboard', label: 'Dashboard', icon: '◈',  accentColor: 'var(--color-cortana)' },
  { id: 'diet',      label: 'Dieta',     icon: '⬡',  accentColor: 'var(--color-diet)' },
  { id: 'projects',  label: 'Proyectos', icon: '◧',  accentColor: 'var(--color-projects)' },
  { id: 'health',    label: 'Salud',     icon: '◉',  accentColor: 'var(--color-mental)' },
]

interface TopNavProps {
  activeTab: AppTab
  onTabChange: (tab: AppTab) => void
  /** Blink meds badge when anticoagulant is pending */
  medsPending?: boolean
}

export function TopNav({ activeTab, onTabChange, medsPending = false }: TopNavProps) {
  return (
    <nav
      aria-label="Navegación principal"
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        height: 'var(--nav-height)',
        backgroundColor: 'var(--bg-surface)',
        borderBottom: '1px solid var(--border-subtle)',
        display: 'flex',
        alignItems: 'center',
        paddingInline: 'var(--space-4)',
        gap: 'var(--space-2)',
        zIndex: 'var(--z-nav)',
        backdropFilter: 'blur(8px)',
      }}
    >
      {/* Wordmark */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 'var(--space-2)',
          marginRight: 'var(--space-4)',
          flexShrink: 0,
        }}
      >
        {/* Cortana sigil */}
        <span
          aria-hidden="true"
          style={{
            width: 22,
            height: 22,
            borderRadius: '50%',
            border: '2px solid var(--color-cortana)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 0 8px rgba(0, 212, 255, 0.4)',
            flexShrink: 0,
          }}
        >
          <span
            style={{
              width: 8,
              height: 8,
              borderRadius: '50%',
              backgroundColor: 'var(--color-cortana)',
              boxShadow: '0 0 4px var(--color-cortana)',
            }}
          />
        </span>

        <span
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: 'var(--text-sm)',
            fontWeight: 'var(--weight-semibold)',
            letterSpacing: 'var(--tracking-wider)',
            textTransform: 'uppercase',
            color: 'var(--text-primary)',
          }}
        >
          CORTANA<span style={{ color: 'var(--color-cortana)' }}>_OS</span>
        </span>
      </div>

      {/* Divider */}
      <div
        aria-hidden="true"
        style={{
          width: 1,
          height: 20,
          backgroundColor: 'var(--border-subtle)',
          marginRight: 'var(--space-2)',
        }}
      />

      {/* Tab items */}
      <div role="tablist" style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-1)', flex: 1 }}>
        {TABS.map(tab => {
          const isActive = activeTab === tab.id
          const showMedsBadge = tab.id === 'health' && medsPending

          return (
            <button
              key={tab.id}
              role="tab"
              aria-selected={isActive}
              aria-controls={`panel-${tab.id}`}
              id={`tab-${tab.id}`}
              onClick={() => onTabChange(tab.id)}
              style={{
                position: 'relative',
                display: 'flex',
                alignItems: 'center',
                gap: 'var(--space-1-5)',
                paddingInline: 'var(--space-3)',
                height: 30,
                borderRadius: 'var(--radius-sm)',
                fontFamily: 'var(--font-body)',
                fontSize: 'var(--text-sm)',
                fontWeight: isActive ? 'var(--weight-medium)' : 'var(--weight-regular)',
                color: isActive ? tab.accentColor : 'var(--text-muted)',
                backgroundColor: isActive ? 'var(--bg-raised)' : 'transparent',
                border: isActive
                  ? `1px solid ${tab.accentColor}33`
                  : '1px solid transparent',
                transition:
                  'color var(--duration-fast) var(--ease-out), ' +
                  'background-color var(--duration-fast) var(--ease-out), ' +
                  'border-color var(--duration-fast) var(--ease-out)',
                cursor: 'pointer',
                whiteSpace: 'nowrap',
              }}
              onMouseEnter={e => {
                if (!isActive) {
                  const el = e.currentTarget
                  el.style.color = 'var(--text-secondary)'
                  el.style.backgroundColor = 'var(--bg-raised)'
                }
              }}
              onMouseLeave={e => {
                if (!isActive) {
                  const el = e.currentTarget
                  el.style.color = 'var(--text-muted)'
                  el.style.backgroundColor = 'transparent'
                }
              }}
            >
              {/* Tab icon */}
              <span
                aria-hidden="true"
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: 10,
                  lineHeight: 1,
                  color: isActive ? tab.accentColor : 'var(--text-muted)',
                }}
              >
                {tab.icon}
              </span>

              {tab.label}

              {/* Meds pending indicator */}
              {showMedsBadge && (
                <span
                  aria-label="Medicamento pendiente"
                  style={{
                    width: 6,
                    height: 6,
                    borderRadius: '50%',
                    backgroundColor: 'var(--color-meds)',
                    boxShadow: '0 0 6px var(--color-meds)',
                    animation: 'pulse-meds 2s ease-in-out infinite',
                    flexShrink: 0,
                  }}
                />
              )}

              {/* Active underline indicator */}
              {isActive && (
                <span
                  aria-hidden="true"
                  style={{
                    position: 'absolute',
                    bottom: -1,
                    left: '50%',
                    transform: 'translateX(-50%)',
                    width: '60%',
                    height: 2,
                    borderRadius: 'var(--radius-full)',
                    backgroundColor: tab.accentColor,
                    boxShadow: `0 0 6px ${tab.accentColor}`,
                  }}
                />
              )}
            </button>
          )
        })}
      </div>

      {/* Status bar — right side */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 'var(--space-3)',
          marginLeft: 'auto',
          flexShrink: 0,
        }}
      >
        {/* Live clock */}
        <LiveClock />

        {/* Cortana status dot */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 'var(--space-1)',
          }}
        >
          <span
            style={{
              width: 5,
              height: 5,
              borderRadius: '50%',
              backgroundColor: 'var(--color-cortana)',
              boxShadow: '0 0 4px var(--color-cortana)',
            }}
          />
          <span
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: 'var(--text-2xs)',
              color: 'var(--color-cortana)',
              letterSpacing: 'var(--tracking-wider)',
              textTransform: 'uppercase',
            }}
          >
            ONLINE
          </span>
        </div>
      </div>
    </nav>
  )
}

/* --------------------------------------------------------------------------
   LiveClock — Updates every minute, 12h AM/PM format
   -------------------------------------------------------------------------- */

function formatTime(date: Date): string {
  return date.toLocaleTimeString('es-MX', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  })
}

function LiveClock() {
  const [time, setTime] = React.useState(() => formatTime(new Date()))

  React.useEffect(() => {
    const tick = () => setTime(formatTime(new Date()))
    // Align to next full minute
    const msToNextMinute = (60 - new Date().getSeconds()) * 1000
    const initial = setTimeout(() => {
      tick()
      const interval = setInterval(tick, 60_000)
      return () => clearInterval(interval)
    }, msToNextMinute)

    return () => clearTimeout(initial)
  }, [])

  return (
    <time
      dateTime={new Date().toISOString()}
      style={{
        fontFamily: 'var(--font-display)',
        fontSize: 'var(--text-xs)',
        color: 'var(--text-muted)',
        letterSpacing: 'var(--tracking-wide)',
      }}
    >
      {time}
    </time>
  )
}
