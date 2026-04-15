import { useState } from 'react'
import { TopNav, AppTab } from './components/layout/TopNav'
import { CortanaFAB } from './components/layout/CortanaFAB'
import { Dashboard } from './views/Dashboard/Dashboard'
import { Diet } from './views/Diet/Diet'
import { Projects } from './views/Projects/Projects'
import { Health } from './views/Health/Health'
import { useCalendarView } from './hooks/useCalendarView'

/* ==========================================================================
   App — Root layout + tab router
   Phase 2: Dashboard live. Other tabs still stubs.
   ========================================================================== */

function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('dashboard')
  const [cortanaOpen, setCortanaOpen] = useState(false)

  // medsPending is derived from calendar store — hoisted here for TopNav badge
  const { medsPending } = useCalendarView()
  const cortanaThinking = false
  const cortanaUnread = false

  return (
    <>
      <TopNav
        activeTab={activeTab}
        onTabChange={setActiveTab}
        medsPending={medsPending}
      />

      {/* Main content — offset by nav height */}
      <main
        id={`panel-${activeTab}`}
        role="tabpanel"
        aria-labelledby={`tab-${activeTab}`}
        style={{
          marginTop: 'var(--nav-height)',
          height: 'calc(100vh - var(--nav-height))',
          overflow: 'auto',
          position: 'relative',
        }}
      >
        <TabContent activeTab={activeTab} />
      </main>

      {/* Cortana side panel — Phase 5 */}
      {cortanaOpen && (
        <aside
          aria-label="Panel de Cortana"
          style={{
            position: 'fixed',
            top: 'var(--nav-height)',
            right: 0,
            bottom: 0,
            width: 'var(--panel-width)',
            backgroundColor: 'var(--bg-surface)',
            borderLeft: '1px solid var(--border-default)',
            zIndex: 'var(--z-modal)',
            animation: 'slide-in-right var(--duration-normal) var(--ease-out-expo) both',
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <CortanaPanelStub />
        </aside>
      )}

      <CortanaFAB
        isOpen={cortanaOpen}
        onToggle={() => setCortanaOpen(prev => !prev)}
        isThinking={cortanaThinking}
        hasUnread={cortanaUnread}
      />
    </>
  )
}

/* --------------------------------------------------------------------------
   Tab stubs — replaced by real views in later phases
   -------------------------------------------------------------------------- */

function TabContent({ activeTab }: { activeTab: AppTab }) {
  if (activeTab === 'dashboard') return <Dashboard />
  if (activeTab === 'diet') return <Diet />
  if (activeTab === 'projects') return <Projects />
  if (activeTab === 'health') return <Health />

  const stubs: Record<AppTab, { label: string; color: string; phase: string }> = {
    dashboard: { label: 'DASHBOARD',  color: 'var(--color-cortana)',  phase: 'FASE 2' },
    diet:      { label: 'DIETA',      color: 'var(--color-diet)',     phase: 'FASE 3' },
    projects:  { label: 'PROYECTOS',  color: 'var(--color-projects)', phase: 'FASE 4' },
    health:    { label: 'SALUD',      color: 'var(--color-mental)',   phase: 'FASE 6' },
  }

  const stub = stubs[activeTab]!

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        height: '100%',
        gap: 'var(--space-3)',
        opacity: 0.35,
      }}
    >
      <span
        style={{
          fontFamily: 'var(--font-display)',
          fontSize: 'var(--text-3xl)',
          fontWeight: 'var(--weight-semibold)',
          color: stub.color,
          letterSpacing: 'var(--tracking-wide)',
        }}
      >
        {stub.label}
      </span>
      <span
        style={{
          fontFamily: 'var(--font-display)',
          fontSize: 'var(--text-xs)',
          color: 'var(--text-muted)',
          letterSpacing: 'var(--tracking-widest)',
          textTransform: 'uppercase',
          border: '1px solid var(--border-subtle)',
          borderRadius: 'var(--radius-xs)',
          padding: '2px 8px',
        }}
      >
        {stub.phase} — EN CONSTRUCCIÓN
      </span>
    </div>
  )
}

function CortanaPanelStub() {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        height: '100%',
        gap: 'var(--space-3)',
        opacity: 0.35,
      }}
    >
      <span
        style={{
          fontFamily: 'var(--font-display)',
          fontSize: 'var(--text-xl)',
          color: 'var(--color-cortana)',
          letterSpacing: 'var(--tracking-wide)',
        }}
      >
        CORTANA
      </span>
      <span
        style={{
          fontFamily: 'var(--font-display)',
          fontSize: 'var(--text-xs)',
          color: 'var(--text-muted)',
          letterSpacing: 'var(--tracking-widest)',
          textTransform: 'uppercase',
        }}
      >
        FASE 5
      </span>
    </div>
  )
}

export default App
