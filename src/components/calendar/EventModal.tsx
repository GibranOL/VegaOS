/* ==========================================================================
   CORTANA OS — EventModal
   Two-state modal: Detail view → Log/Action view
   Covers all 6 event types per spec.
   ========================================================================== */

import { useEffect, useRef, useState, type CSSProperties, type FormEvent } from 'react'
import { useCalendarStore } from '../../store/calendar.store'
import { useProjectsStore } from '../../store/projects.store'
import type { ProjectStatus, FeatureStatus, ProjectFeature } from '../../store/projects.store'
import { EVENT_CONFIG } from '../../lib/types'
import type {
  CalendarEvent,
  GymMeta,
  MealMeta,
  MedicationMeta,
  MeditationMeta,
  ProjectMeta,
  SleepMeta,
} from '../../lib/types'
import { to12h, timeRange, sleepDuration, pct } from '../../lib/format'
import { dayLabel } from '../../lib/dates'

export function EventModal() {
  const focusedEvent = useCalendarStore(s => s.focusedEvent)
  const closeEvent = useCalendarStore(s => s.closeEvent)
  const [mode, setMode] = useState<'detail' | 'log'>('detail')
  const overlayRef = useRef<HTMLDivElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)

  // Reset to detail tab when event changes
  useEffect(() => {
    if (focusedEvent) {
      setMode('detail')
      // Focus close button after open
      requestAnimationFrame(() => closeRef.current?.focus())
    }
  }, [focusedEvent?.id])

  // Close on Escape
  useEffect(() => {
    if (!focusedEvent) return
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') closeEvent()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [focusedEvent, closeEvent])

  if (!focusedEvent) return null

  const cfg = EVENT_CONFIG[focusedEvent.type]

  return (
    <div
      ref={overlayRef}
      className="modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-label={`Detalle: ${focusedEvent.title}`}
      onClick={(e) => { if (e.target === overlayRef.current) closeEvent() }}
    >
      <div className="modal" style={{ '--modal-color': cfg.color } as CSSProperties}>
        {/* Header */}
        <div className="modal__header">
          <span className="modal__icon" aria-hidden="true">{cfg.icon}</span>
          <div className="modal__title-block">
            <h2 className="modal__title">{focusedEvent.title}</h2>
            <p className="modal__subtitle">
              {dayLabel(focusedEvent.date)} · {to12h(focusedEvent.time)}
              {focusedEvent.duration ? ` – ${to12h(addDuration(focusedEvent.time, focusedEvent.duration))}` : ''}
            </p>
          </div>
          <button
            ref={closeRef}
            className="modal__close"
            onClick={closeEvent}
            aria-label="Cerrar modal"
          >
            ✕
          </button>
        </div>

        {/* Tab bar */}
        <div className="modal__tabs" role="tablist">
          <button
            role="tab"
            aria-selected={mode === 'detail'}
            className={`modal__tab${mode === 'detail' ? ' modal__tab--active' : ''}`}
            onClick={() => setMode('detail')}
          >
            Detalle
          </button>
          <button
            role="tab"
            aria-selected={mode === 'log'}
            className={`modal__tab${mode === 'log' ? ' modal__tab--active' : ''}`}
            onClick={() => setMode('log')}
          >
            {logTabLabel(focusedEvent)}
          </button>
        </div>

        {/* Body */}
        <div className="modal__body">
          {mode === 'detail'
            ? <DetailBody event={focusedEvent} />
            : <LogBody event={focusedEvent} onClose={closeEvent} />
          }
        </div>
      </div>
    </div>
  )
}

/* --------------------------------------------------------------------------
   Detail body — per type
   -------------------------------------------------------------------------- */

function DetailBody({ event }: { event: CalendarEvent }) {
  switch (event.metadata.kind) {
    case 'medication': return <MedicationDetail event={event} />
    case 'meal':       return <MealDetail event={event} />
    case 'gym':        return <GymDetail event={event} />
    case 'meditation': return <MeditationDetail event={event} />
    case 'project':    return <ProjectDetail event={event} />
    case 'sleep':      return <SleepDetail event={event} />
    default:           return null
  }
}

function MedicationDetail({ event }: { event: CalendarEvent }) {
  const m = event.metadata as MedicationMeta
  return (
    <div className="modal__detail-rows">
      <DetailRow label="Medicamento" value={m.name} />
      <DetailRow label="Hora" value={to12h(event.time)} />
      {m.notes && <DetailRow label="Notas" value={m.notes} />}
      {event.status === 'pending' && (
        <div className="modal__alert modal__alert--urgent">
          ⚠ Medicamento pendiente — recuerda tomarlo
        </div>
      )}
    </div>
  )
}

function MealDetail({ event }: { event: CalendarEvent }) {
  const m = event.metadata as MealMeta
  return (
    <div className="modal__detail-rows">
      <DetailRow label="Tipo" value={m.mealType} />
      <DetailRow label="Plantilla" value={`Plantilla ${m.templateLabel}`} />
      <DetailRow label="Hora" value={to12h(event.time)} />
      <div className="modal__dish-list">
        <span className="modal__label">Platillos</span>
        <ul>
          {m.dishes.map(d => <li key={d}>{d}</li>)}
        </ul>
      </div>
    </div>
  )
}

function GymDetail({ event }: { event: CalendarEvent }) {
  const m = event.metadata as GymMeta
  return (
    <div className="modal__gym">
      <div className="modal__detail-rows">
        <DetailRow label="Sesión" value={m.sessionName} />
        <DetailRow
          label="Horario"
          value={event.duration ? timeRange(event.time, event.duration) : to12h(event.time)}
        />
        {m.isOptional && <div className="modal__badge-optional">Sesión opcional</div>}
      </div>

      <div className="modal__section-label">FUERZA</div>
      <table className="modal__exercise-table">
        <thead>
          <tr><th>Ejercicio</th><th>Series</th><th>Reps</th></tr>
        </thead>
        <tbody>
          {m.exercises.map(ex => (
            <tr key={ex.name}>
              <td>{ex.name}</td>
              <td>{ex.sets ?? '—'}</td>
              <td>{ex.reps ?? '—'}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {m.cardioNote && (
        <>
          <div className="modal__section-label">CARDIO / ESCALERA</div>
          <p className="modal__cardio-note">{m.cardioNote}</p>
        </>
      )}
    </div>
  )
}

function MeditationDetail({ event }: { event: CalendarEvent }) {
  const m = event.metadata as MeditationMeta
  return (
    <div className="modal__detail-rows">
      <DetailRow label="Duración" value={`${m.durationMin} minutos`} />
      <DetailRow label="Hora" value={to12h(event.time)} />
    </div>
  )
}

function ProjectDetail({ event }: { event: CalendarEvent }) {
  const m = event.metadata as ProjectMeta
  return (
    <div className="modal__detail-rows">
      <DetailRow label="Estado" value="Activo" />
      <DetailRow label="Progreso" value={pct(m.progress)} />
      <div className="modal__progress-bar">
        <div
          className="modal__progress-fill"
          style={{ width: `${m.progress}%` }}
          role="progressbar"
          aria-valuenow={m.progress}
          aria-valuemin={0}
          aria-valuemax={100}
        />
      </div>
      {m.activeFeature && <DetailRow label="Feature activa" value={m.activeFeature} />}
      {m.lastSessionDaysAgo !== undefined && (
        <DetailRow
          label="Última sesión"
          value={m.lastSessionDaysAgo === 0 ? 'Hoy' : `hace ${m.lastSessionDaysAgo} días`}
        />
      )}
    </div>
  )
}

function SleepDetail({ event }: { event: CalendarEvent }) {
  const m = event.metadata as SleepMeta
  return (
    <div className="modal__detail-rows">
      <DetailRow label="Bedtime objetivo" value={to12h(m.bedtime)} />
      <DetailRow label="Despertar objetivo" value={to12h(m.wakeTime)} />
      <DetailRow label="Duración objetivo" value={sleepDuration(m.durationH)} />
    </div>
  )
}

/* --------------------------------------------------------------------------
   Log / Action body
   -------------------------------------------------------------------------- */

function LogBody({ event, onClose }: { event: CalendarEvent; onClose: () => void }) {
  if (event.type === 'project') return <ProjectLogBody event={event} onClose={onClose} />

  const [notes, setNotes] = useState('')

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    onClose()
  }

  return (
    <form className="modal__log-form" onSubmit={handleSubmit}>
      <label className="modal__log-label" htmlFor="modal-notes">
        {notesLabel(event)}
      </label>
      <textarea
        id="modal-notes"
        className="modal__log-textarea"
        value={notes}
        onChange={e => setNotes(e.target.value)}
        rows={4}
        placeholder="Escribe tus notas aquí…"
      />
      <button type="submit" className="modal__log-submit">
        {logActionLabel(event)}
      </button>
    </form>
  )
}

/* --------------------------------------------------------------------------
   Project edit panel — fetches real project from DB by name, allows editing
   features, status, and logging a session directly from the calendar.
   -------------------------------------------------------------------------- */

function ProjectLogBody({ event, onClose }: { event: CalendarEvent; onClose: () => void }) {
  const {
    projects, features, fetchProjects, fetchProjectDetails,
    updateProjectStatus, updateFeatureStatus, addFeature, logSession,
  } = useProjectsStore()

  const [notes, setNotes]       = useState('')
  const [newFeat, setNewFeat]   = useState('')
  const [saved, setSaved]       = useState(false)

  const project = projects.find(p => p.name === event.title)

  useEffect(() => { fetchProjects() }, [])
  useEffect(() => {
    if (project) fetchProjectDetails(project.id)
  }, [project?.id])

  const projectFeatures: ProjectFeature[] = project ? features : []

  async function handleToggle(f: ProjectFeature) {
    const next: FeatureStatus =
      f.status === 'done'        ? 'pending'     :
      f.status === 'pending'     ? 'in_progress' : 'done'
    await updateFeatureStatus(f.id, next)
  }

  async function handleAddFeature() {
    if (!project || !newFeat.trim()) return
    await addFeature({
      project_id: project.id,
      title: newFeat.trim(),
      status: 'pending',
      priority: 'medium',
      position: projectFeatures.length,
    })
    setNewFeat('')
  }

  async function handleSaveSession(e: FormEvent) {
    e.preventDefault()
    if (!project || !notes.trim()) return
    await logSession(project.id, notes, [])
    setSaved(true)
    setTimeout(onClose, 900)
  }

  if (!project) {
    return (
      <div className="modal__detail-rows">
        <p style={{ color: 'var(--text-muted)', fontSize: 'var(--text-sm)', lineHeight: 1.6 }}>
          <strong style={{ color: 'var(--text-secondary)' }}>"{event.title}"</strong> no existe
          en tu lista de proyectos todavía.
          Créalo en la sección <strong>Proyectos</strong> para editarlo desde aquí.
        </p>
      </div>
    )
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>

      {/* Status selector */}
      <div className="modal__row">
        <span className="modal__label">Estado</span>
        <select
          value={project.status}
          onChange={e => updateProjectStatus(project.id, e.target.value as ProjectStatus)}
          style={{
            background: 'var(--bg-raised)',
            border: '1px solid var(--border-default)',
            borderRadius: 'var(--radius-sm)',
            color: 'var(--text-primary)',
            fontSize: 'var(--text-sm)',
            padding: '2px var(--space-2)',
            cursor: 'pointer',
            outline: 'none',
          }}
        >
          <option value="active">Activo</option>
          <option value="paused">Pausado</option>
          <option value="archived">Archivado</option>
        </select>
      </div>

      {/* Features list */}
      <div>
        <div className="modal__section-label">FEATURES</div>

        {projectFeatures.length === 0 && (
          <p style={{ color: 'var(--text-muted)', fontSize: 'var(--text-xs)', marginBottom: 'var(--space-2)' }}>
            Sin features. Agrega la primera abajo.
          </p>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-1-5)' }}>
          {projectFeatures.map(f => (
            <button
              key={f.id}
              onClick={() => handleToggle(f)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 'var(--space-2)',
                padding: 'var(--space-2) var(--space-3)',
                borderRadius: 'var(--radius-sm)',
                background: 'var(--bg-raised)',
                border: `1px solid ${f.status === 'in_progress' ? 'rgba(var(--color-projects-raw, 255,165,0), 0.35)' : 'var(--border-subtle)'}`,
                cursor: 'pointer',
                textAlign: 'left',
                width: '100%',
              }}
              title={f.status === 'done' ? 'Marcar pendiente' : f.status === 'pending' ? 'Marcar en curso' : 'Marcar completada'}
            >
              {/* Status indicator */}
              <span style={{
                width: 16,
                height: 16,
                borderRadius: 4,
                border: `1.5px solid ${f.status === 'done' ? 'var(--color-projects)' : 'var(--border-default)'}`,
                background: f.status === 'done' ? 'var(--color-projects)' : 'transparent',
                flexShrink: 0,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 9,
                color: 'var(--bg-base)',
              }}>
                {f.status === 'done' ? '✓' : f.status === 'in_progress' ? '▷' : ''}
              </span>

              <span style={{
                fontSize: 'var(--text-sm)',
                color: f.status === 'done' ? 'var(--text-muted)' : 'var(--text-primary)',
                textDecoration: f.status === 'done' ? 'line-through' : 'none',
                flex: 1,
              }}>
                {f.title}
              </span>

              {f.status === 'in_progress' && (
                <span style={{
                  fontSize: 'var(--text-2xs)',
                  color: 'var(--color-projects)',
                  fontFamily: 'var(--font-display)',
                  letterSpacing: 'var(--tracking-wide)',
                  flexShrink: 0,
                }}>
                  EN CURSO
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Add feature */}
        <div style={{ display: 'flex', gap: 'var(--space-2)', marginTop: 'var(--space-2)' }}>
          <input
            value={newFeat}
            onChange={e => setNewFeat(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); handleAddFeature() } }}
            placeholder="Nueva feature…"
            style={{
              flex: 1,
              background: 'var(--bg-base)',
              border: '1px solid var(--border-default)',
              borderRadius: 'var(--radius-sm)',
              color: 'var(--text-primary)',
              fontSize: 'var(--text-sm)',
              padding: 'var(--space-1-5) var(--space-2)',
              outline: 'none',
            }}
          />
          <button
            onClick={handleAddFeature}
            disabled={!newFeat.trim()}
            style={{
              background: 'var(--bg-raised)',
              border: '1px solid var(--border-default)',
              borderRadius: 'var(--radius-sm)',
              color: 'var(--text-secondary)',
              fontSize: 'var(--text-sm)',
              padding: 'var(--space-1-5) var(--space-3)',
              cursor: newFeat.trim() ? 'pointer' : 'not-allowed',
              opacity: newFeat.trim() ? 1 : 0.4,
              whiteSpace: 'nowrap',
            }}
          >
            + Añadir
          </button>
        </div>
      </div>

      {/* Session log */}
      <form onSubmit={handleSaveSession} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
        <label className="modal__log-label" htmlFor="project-session-notes">
          Log de sesión:
        </label>
        <textarea
          id="project-session-notes"
          className="modal__log-textarea"
          value={notes}
          onChange={e => setNotes(e.target.value)}
          rows={3}
          placeholder="¿Qué trabajaste hoy?"
        />
        <button
          type="submit"
          className="modal__log-submit"
          disabled={!notes.trim() || saved}
        >
          {saved ? '✓ Sesión guardada' : 'Guardar sesión'}
        </button>
      </form>
    </div>
  )
}

/* --------------------------------------------------------------------------
   Helpers
   -------------------------------------------------------------------------- */

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="modal__row">
      <span className="modal__label">{label}</span>
      <span className="modal__value">{value}</span>
    </div>
  )
}

function logTabLabel(event: CalendarEvent): string {
  switch (event.type) {
    case 'medication': return 'Marcar'
    case 'gym':        return 'Log de sesión'
    case 'project':    return 'Editar'
    case 'sleep':      return 'Registrar sueño'
    default:           return 'Registrar'
  }
}

function logActionLabel(event: CalendarEvent): string {
  switch (event.type) {
    case 'medication': return '✓ Marcar como tomado'
    case 'gym':        return '✓ Marcar completado'
    case 'project':    return 'Guardar sesión'
    case 'sleep':      return 'Registrar sueño'
    default:           return '✓ Marcar completado'
  }
}

function notesLabel(event: CalendarEvent): string {
  switch (event.type) {
    case 'project': return 'Log de hoy:'
    case 'gym':     return 'Notas de la sesión:'
    default:        return 'Notas:'
  }
}

function addDuration(time: string, minutes: number): string {
  const [h, m] = time.split(':').map(Number)
  const total = h * 60 + m + minutes
  const endH = Math.floor(total / 60) % 24
  const endM = total % 60
  return `${String(endH).padStart(2, '0')}:${String(endM).padStart(2, '0')}`
}
