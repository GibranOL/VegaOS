/* ==========================================================================
   CORTANA OS — CalendarWeek
   7-column grid (Mon–Sun). Today column highlighted with --color-cortana border.
   Compact DayCards stacked by time in each cell.
   ========================================================================== */

import { DayCard } from '../../components/calendar/DayCard'
import { useCalendarStore } from '../../store/calendar.store'
import { useDietStore } from '../../store/diet.store'
import type { CalendarEvent, MealMeta } from '../../lib/types'
import { dayShort, dayNumber } from '../../lib/dates'

interface CalendarWeekProps {
  weekDates: string[]
  weekEvents: Record<string, CalendarEvent[]>
  todayStr: string
}

export function CalendarWeek({ weekDates, weekEvents, todayStr }: CalendarWeekProps) {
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
  const setSelectedDate = useCalendarStore(s => s.setSelectedDate)
  const setView = useCalendarStore(s => s.setView)

  function drillToDay(date: string) {
    setSelectedDate(date)
    setView('day')
  }

  return (
    <div className="cal-week" role="grid" aria-label="Vista de semana">
      {/* Column headers */}
      <div className="cal-week__headers" role="row">
        {weekDates.map(date => {
          const isToday = date === todayStr
          return (
            <div
              key={date}
              role="columnheader"
              className={`cal-week__col-header${isToday ? ' cal-week__col-header--today' : ''}`}
              aria-current={isToday ? 'date' : undefined}
            >
              <button
                className="cal-week__day-btn"
                onClick={() => drillToDay(date)}
                aria-label={`Ver día ${date}`}
              >
                <span className="cal-week__day-short">{dayShort(date)}</span>
                <span className="cal-week__day-num">{dayNumber(date)}</span>
              </button>
            </div>
          )
        })}
      </div>

      {/* Event columns */}
      <div className="cal-week__body" role="row">
        {weekDates.map(date => {
          const events = weekEvents[date] ?? []
          const isToday = date === todayStr
          return (
            <div
              key={date}
              role="gridcell"
              className={`cal-week__col${isToday ? ' cal-week__col--today' : ''}`}
              aria-label={date}
            >
              {events.map(ev => (
                <DayCard
                  key={ev.id}
                  event={ev}
                  compact
                  onClick={handleEventClick}
                />
              ))}
            </div>
          )
        })}
      </div>
    </div>
  )
}
