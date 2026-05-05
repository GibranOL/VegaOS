/* ==========================================================================
   CORTANA OS — CalendarDay
   Timeline view from 6 AM to 11 PM with event cards slotted by hour.
   ========================================================================== */

import { DayCard } from '../../components/calendar/DayCard'
import { useCalendarStore } from '../../store/calendar.store'
import { useDietStore } from '../../store/diet.store'
import type { CalendarEvent, MealMeta } from '../../lib/types'
import { timeToMinutes } from '../../lib/dates'

const DAY_START = 6   // 6 AM
const DAY_END   = 23  // 11 PM
const HOURS = Array.from({ length: DAY_END - DAY_START + 1 }, (_, i) => DAY_START + i)

interface CalendarDayProps {
  events: CalendarEvent[]
}

export function CalendarDay({ events }: CalendarDayProps) {
  const openEvent = useCalendarStore(s => s.openEvent)
  const toggleMealCheck = useDietStore(s => s.toggleMealCheck)

  function handleEventClick(ev: CalendarEvent) {
    if (ev.type === 'meal') {
      const meta = ev.metadata as MealMeta
      toggleMealCheck(ev.date, meta.mealType)
    } else {
      openEvent(ev)
    }
  }

  // Group events by hour slot
  const byHour: Record<number, CalendarEvent[]> = {}
  for (const ev of events) {
    const h = Math.floor(timeToMinutes(ev.time) / 60)
    const slot = Math.max(DAY_START, Math.min(DAY_END, h))
    if (!byHour[slot]) byHour[slot] = []
    byHour[slot].push(ev)
  }

  return (
    <div className="cal-day" role="list" aria-label="Vista de día">
      {HOURS.map(h => {
        const slotEvents = byHour[h] ?? []
        const label = formatHour(h)
        return (
          <div
            key={h}
            className={`cal-day__row${slotEvents.length > 0 ? ' cal-day__row--active' : ''}`}
            role="listitem"
          >
            <div className="cal-day__hour" aria-label={label}>
              {label}
            </div>
            <div className="cal-day__events">
              {slotEvents.map(ev => (
                <DayCard
                  key={ev.id}
                  event={ev}
                  compact={false}
                  onClick={handleEventClick}
                />
              ))}
            </div>
          </div>
        )
      })}
    </div>
  )
}

function formatHour(h: number): string {
  const period = h >= 12 ? 'PM' : 'AM'
  const h12 = h % 12 || 12
  return `${h12} ${period}`
}
