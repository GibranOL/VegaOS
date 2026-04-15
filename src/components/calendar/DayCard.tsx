/* ==========================================================================
   CORTANA OS — DayCard
   Event card used in Day and Week calendar views.
   Each type has its own color, icon, and compact info row.
   ========================================================================== */

import type { CSSProperties, KeyboardEvent } from 'react'
import { EVENT_CONFIG } from '../../lib/types'
import type { CalendarEvent, MealMeta, ProjectMeta, SleepMeta, MedicationMeta } from '../../lib/types'
import { to12h, timeRange, sleepDuration, pct, truncate } from '../../lib/format'

interface DayCardProps {
  event: CalendarEvent
  compact?: boolean  // week view uses compact
  onClick: (event: CalendarEvent) => void
}

export function DayCard({ event, compact = false, onClick }: DayCardProps) {
  const cfg = EVENT_CONFIG[event.type]
  const isPending = event.status === 'pending'
  const isMedsPending = event.type === 'medication' && isPending
  const isOptional = event.status === 'optional'

  function handleKey(e: KeyboardEvent) {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      onClick(event)
    }
  }

  return (
    <div
      role="button"
      tabIndex={0}
      aria-label={`${cfg.icon} ${event.title} ${to12h(event.time)}`}
      onClick={() => onClick(event)}
      onKeyDown={handleKey}
      className={`day-card day-card--${event.type}${isMedsPending ? ' day-card--urgent' : ''}${isOptional ? ' day-card--optional' : ''}`}
      style={{
        '--card-color': cfg.color,
        '--card-fill': cfg.fill,
        '--card-glow': cfg.glow,
      } as CSSProperties}
    >
      <div className="day-card__left">
        <span className="day-card__icon" aria-hidden="true">{cfg.icon}</span>
        {isMedsPending && <span className="day-card__pulse" aria-hidden="true" />}
      </div>

      <div className="day-card__body">
        <div className="day-card__title">
          {truncate(event.title, compact ? 18 : 32)}
          {isOptional && <span className="day-card__optional-badge">Opcional</span>}
        </div>
        {!compact && <SubInfo event={event} />}
      </div>

      <div className="day-card__time">
        {to12h(event.time)}
      </div>
    </div>
  )
}

/* --------------------------------------------------------------------------
   Sub-info row — type-specific secondary text
   -------------------------------------------------------------------------- */

function SubInfo({ event }: { event: CalendarEvent }) {
  const { metadata, duration } = event

  switch (metadata.kind) {
    case 'medication': {
      const m = metadata as MedicationMeta
      return <div className="day-card__sub">{m.notes ?? 'Medicamento diario'}</div>
    }
    case 'meal': {
      const m = metadata as MealMeta
      return <div className="day-card__sub">{m.dishes.join(' · ')}</div>
    }
    case 'gym': {
      return (
        <div className="day-card__sub">
          {duration ? timeRange(event.time, duration) : to12h(event.time)}
        </div>
      )
    }
    case 'meditation': {
      return <div className="day-card__sub">{duration} min</div>
    }
    case 'project': {
      const m = metadata as ProjectMeta
      return (
        <div className="day-card__sub">
          {pct(m.progress)} completado
          {m.activeFeature ? ` · ${truncate(m.activeFeature, 24)}` : ''}
        </div>
      )
    }
    case 'sleep': {
      const m = metadata as SleepMeta
      return <div className="day-card__sub">{sleepDuration(m.durationH)} objetivo</div>
    }
    default:
      return null
  }
}
