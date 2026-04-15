/* ==========================================================================
   CORTANA OS — CalendarMonth
   4-5 week grid. Each cell shows colored dot badges per module type.
   Click a cell → drills into Day view.
   ========================================================================== */

import { useCalendarStore } from '../../store/calendar.store'
import { EVENT_CONFIG } from '../../lib/types'
import type { CalendarEvent, EventType } from '../../lib/types'
import { dayNumber, isCurrentMonth, weekDayHeaders } from '../../lib/dates'

interface CalendarMonthProps {
  monthRows: string[][]
  monthEvents: Record<string, CalendarEvent[]>
  selectedDate: string
  todayStr: string
}

// Which module types get a badge dot in month view
const BADGE_TYPES: EventType[] = ['medication', 'gym', 'meal', 'project', 'sleep']

export function CalendarMonth({ monthRows, monthEvents, selectedDate, todayStr }: CalendarMonthProps) {
  const setSelectedDate = useCalendarStore(s => s.setSelectedDate)
  const setView = useCalendarStore(s => s.setView)

  function drillToDay(date: string) {
    setSelectedDate(date)
    setView('day')
  }

  const headers = weekDayHeaders()

  return (
    <div className="cal-month" role="grid" aria-label="Vista de mes">
      {/* Day headers: Lun Mar Mié Jue Vie Sáb Dom */}
      <div className="cal-month__headers" role="row">
        {headers.map(h => (
          <div key={h} role="columnheader" className="cal-month__col-header">
            {h}
          </div>
        ))}
      </div>

      {/* Weeks */}
      {monthRows.map((week, wi) => (
        <div key={wi} className="cal-month__week" role="row">
          {week.map(date => {
            const inMonth = isCurrentMonth(date, selectedDate)
            const isToday = date === todayStr
            const events = monthEvents[date] ?? []
            const typesPresent = [...new Set(events.map(e => e.type))]
              .filter(t => BADGE_TYPES.includes(t))

            return (
              <div
                key={date}
                role="gridcell"
                className={[
                  'cal-month__cell',
                  inMonth ? '' : 'cal-month__cell--faded',
                  isToday ? 'cal-month__cell--today' : '',
                ].filter(Boolean).join(' ')}
                aria-current={isToday ? 'date' : undefined}
                aria-label={`${date}${isToday ? ', hoy' : ''}`}
              >
                <button
                  className="cal-month__day-btn"
                  onClick={() => drillToDay(date)}
                  tabIndex={inMonth ? 0 : -1}
                >
                  <span className="cal-month__day-num">{dayNumber(date)}</span>
                  {typesPresent.length > 0 && (
                    <div className="cal-month__badges" aria-hidden="true">
                      {typesPresent.map(type => (
                        <span
                          key={type}
                          className="cal-month__badge"
                          style={{ backgroundColor: EVENT_CONFIG[type].color }}
                          title={EVENT_CONFIG[type].label}
                        />
                      ))}
                    </div>
                  )}
                </button>
              </div>
            )
          })}
        </div>
      ))}
    </div>
  )
}
