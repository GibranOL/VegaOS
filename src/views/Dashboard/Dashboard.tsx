/* ==========================================================================
   CORTANA OS — Dashboard View (Phase 2)
   Orchestrates: DailyBriefing + view selector + 3 calendar views + EventModal
   ========================================================================== */

import { useCalendarStore } from '../../store/calendar.store'
import { useCalendarView } from '../../hooks/useCalendarView'
import { DailyBriefing } from '../../components/dashboard/DailyBriefing'
import { EventModal } from '../../components/calendar/EventModal'
import { CalendarDay } from './CalendarDay'
import { CalendarWeek } from './CalendarWeek'
import { CalendarMonth } from './CalendarMonth'
import { dayLabel, monthLabel } from '../../lib/dates'
import type { CalendarView } from '../../lib/types'

export function Dashboard() {
  const view = useCalendarStore(s => s.view)
  const setView = useCalendarStore(s => s.setView)
  const navigate = useCalendarStore(s => s.navigate)
  const goToToday = useCalendarStore(s => s.goToToday)
  const {
    dayEvents,
    weekEvents,
    weekDates,
    monthRows,
    monthEvents,
    selectedDate,
    todayStr,
    medsPending,
  } = useCalendarView()

  const navLabel = viewNavLabel(view, selectedDate)

  return (
    <div className="dashboard">
      {/* Daily Briefing */}
      <DailyBriefing events={dayEvents} medsPending={medsPending} />

      {/* Calendar toolbar */}
      <div className="cal-toolbar" role="toolbar" aria-label="Controles de calendario">
        {/* View selector */}
        <div className="cal-toolbar__views" role="group" aria-label="Vista">
          {(['day', 'week', 'month'] as CalendarView[]).map(v => (
            <button
              key={v}
              className={`cal-toolbar__view-btn${view === v ? ' cal-toolbar__view-btn--active' : ''}`}
              onClick={() => setView(v)}
              aria-pressed={view === v}
            >
              {VIEW_LABELS[v]}
            </button>
          ))}
        </div>

        {/* Navigation */}
        <div className="cal-toolbar__nav">
          <button
            className="cal-toolbar__nav-btn"
            onClick={() => navigate(-1)}
            aria-label="Anterior"
          >
            ‹
          </button>
          <span className="cal-toolbar__nav-label">{navLabel}</span>
          <button
            className="cal-toolbar__nav-btn"
            onClick={() => navigate(1)}
            aria-label="Siguiente"
          >
            ›
          </button>
        </div>

        {/* Today shortcut */}
        <button
          className="cal-toolbar__today-btn"
          onClick={goToToday}
          aria-label="Ir a hoy"
        >
          Hoy
        </button>
      </div>

      {/* Calendar views */}
      <div className="cal-content">
        {view === 'day' && (
          <CalendarDay events={dayEvents} />
        )}
        {view === 'week' && (
          <CalendarWeek
            weekDates={weekDates}
            weekEvents={weekEvents}
            todayStr={todayStr}
          />
        )}
        {view === 'month' && (
          <CalendarMonth
            monthRows={monthRows}
            monthEvents={monthEvents}
            selectedDate={selectedDate}
            todayStr={todayStr}
          />
        )}
      </div>

      {/* Event detail modal — portal-less, z-index stacking */}
      <EventModal />
    </div>
  )
}

const VIEW_LABELS: Record<CalendarView, string> = {
  day:   'Día',
  week:  'Semana',
  month: 'Mes',
}

function viewNavLabel(view: CalendarView, selectedDate: string): string {
  if (view === 'day')   return dayLabel(selectedDate)
  if (view === 'month') return monthLabel(selectedDate)
  // week: show month name
  return monthLabel(selectedDate)
}
