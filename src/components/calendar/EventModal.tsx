/* ==========================================================================
   CORTANA OS — EventModal
   Two-state modal: Detail view → Log/Action view
   Covers all 6 event types per spec.
   ========================================================================== */

import { useEffect, useRef, useState, type CSSProperties, type FormEvent } from 'react'
import { useCalendarStore } from '../../store/calendar.store'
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
          ⚠ Anticoagulante pendiente — tómalo antes de continuar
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
  const [notes, setNotes] = useState('')

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    // Phase 5: invoke Tauri backend to persist
    console.log('LOG:', event.id, notes)
    onClose()
  }

  const actionLabel = logActionLabel(event)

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
        {actionLabel}
      </button>
    </form>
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
    case 'project':    return 'Guardar sesión'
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
