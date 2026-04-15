/* ==========================================================================
   CORTANA OS — DailyBriefing
   Cortana's 2-3 line header text at the top of the Dashboard.
   Per spec: if meds pending → always first line.
   Phase 5: replace generateLines() with real Ollama streaming.
   ========================================================================== */

import type { CalendarEvent } from '../../lib/types'
import { to12h } from '../../lib/format'

interface DailyBriefingProps {
  events: CalendarEvent[]
  medsPending: boolean
}

export function DailyBriefing({ events, medsPending }: DailyBriefingProps) {
  const lines = generateLines(events, medsPending)

  return (
    <div className="daily-briefing" aria-live="polite" aria-label="Daily Briefing de Cortana">
      <span className="daily-briefing__sigil" aria-hidden="true">◉</span>
      <div className="daily-briefing__text">
        {lines.map((line, i) => (
          <p
            key={i}
            className={`daily-briefing__line${i === 0 && medsPending ? ' daily-briefing__line--urgent' : ''}`}
          >
            {line}
          </p>
        ))}
      </div>
    </div>
  )
}

/* --------------------------------------------------------------------------
   Line generation — deterministic from event data
   Replace body of this function with Ollama call in Phase 5.
   -------------------------------------------------------------------------- */

function generateLines(events: CalendarEvent[], medsPending: boolean): string[] {
  const lines: string[] = []
  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Buenos días' : hour < 19 ? 'Buenas tardes' : 'Buenas noches'

  // Meds line — always first if pending
  if (medsPending) {
    lines.push(`${greeting}, Gibran. Tu anticoagulante está pendiente — tómalo antes de continuar.`)
  } else {
    lines.push(`${greeting}, Gibran. Tu anticoagulante del día ya está registrado.`)
  }

  // Sleep line
  const sleepEvent = events.find(e => e.type === 'sleep')
  if (sleepEvent && sleepEvent.metadata.kind === 'sleep') {
    const h = sleepEvent.metadata.durationH
    const label = h >= 7.5 ? 'bien' : h >= 6 ? 'aceptable' : 'corto'
    lines.push(`Dormiste ${sleepDuration(h)}, ${label}.`)
  }

  // Gym line
  const gymEvent = events.find(e => e.type === 'gym')
  if (gymEvent && gymEvent.metadata.kind === 'gym') {
    const session = gymEvent.metadata.sessionName
    const time = to12h(gymEvent.time)
    lines.push(`Hoy toca ${session} a las ${time}.`)
  }

  // Project line
  const projectEvent = events.find(e => e.type === 'project')
  if (projectEvent && projectEvent.metadata.kind === 'project') {
    const feature = projectEvent.metadata.activeFeature
    if (feature) {
      lines.push(`${projectEvent.title} tiene una feature en progreso: ${feature} — no la dejes enfriar.`)
    }
  }

  // Keep max 3 lines after the first
  return lines.slice(0, 3)
}

function sleepDuration(hours: number): string {
  const h = Math.floor(hours)
  const m = Math.round((hours - h) * 60)
  if (m === 0) return `${h}h`
  return `${h}h ${m}min`
}
