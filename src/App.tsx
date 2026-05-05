import { useState, useEffect } from 'react'
import { TopNav, AppTab } from './components/layout/TopNav'
import { CortanaFAB } from './components/layout/CortanaFAB'
import { Dashboard } from './views/Dashboard/Dashboard'
import { Diet } from './views/Diet/Diet'
import { Projects } from './views/Projects/Projects'
import { Health } from './views/Health/Health'
import { useCalendarView } from './hooks/useCalendarView'
import { CortanaPanel } from './components/cortana/CortanaPanel'
import { useCortanaStore } from './store/cortana.store'
import { useDietStore } from './store/diet.store'

/* ==========================================================================
   App — Root layout + tab router
   Phase 2 + 3 + 4 + 6 + 5 consolidated.
   ========================================================================== */

function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('dashboard')
  const [cortanaOpen, setCortanaOpen] = useState(false)

  // Load diet data on app start so the dashboard calendar shows meals immediately
  const fetchDiet = useDietStore(s => s.fetchAll)
  useEffect(() => { fetchDiet() }, [])

  // medsPending is derived from calendar store — hoisted here for TopNav badge
  const { medsPending } = useCalendarView()
  const { isThinking } = useCortanaStore()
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
          <CortanaPanel />
        </aside>
      )}

      <CortanaFAB
        isOpen={cortanaOpen}
        onToggle={() => setCortanaOpen(prev => !prev)}
        isThinking={isThinking}
        hasUnread={cortanaUnread}
      />
    </>
  )
}

/* --------------------------------------------------------------------------
   Tab router — maps activeTab to real view components
   -------------------------------------------------------------------------- */

function TabContent({ activeTab }: { activeTab: AppTab }) {
  switch (activeTab) {
    case 'dashboard': return <Dashboard />
    case 'diet':      return <Diet />
    case 'projects':  return <Projects />
    case 'health':    return <Health />
    default:          return <Dashboard />
  }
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
