/* ==========================================================================
   CORTANA OS — useCalendarView
   Derives calendar display data from the store + mock-data
   ========================================================================== */

import { useMemo } from 'react'
import { useCalendarStore } from '../store/calendar.store'
import { eventsForDate, eventsForRange } from '../lib/mock-data'
import { weekDays, monthGrid, today } from '../lib/dates'
import type { CalendarEvent } from '../lib/types'

export interface CalendarViewData {
  // Day view
  dayEvents: CalendarEvent[]

  // Week view — map from date string to events
  weekEvents: Record<string, CalendarEvent[]>
  weekDates: string[]

  // Month view — rows of date strings
  monthRows: string[][]
  monthEvents: Record<string, CalendarEvent[]>

  // Shared
  selectedDate: string
  todayStr: string
  medsPending: boolean
}

export function useCalendarView(): CalendarViewData {
  const selectedDate = useCalendarStore(s => s.selectedDate)
  const todayStr = today()

  const dayEvents = useMemo(() => eventsForDate(selectedDate), [selectedDate])

  const weekDates = useMemo(() => weekDays(selectedDate), [selectedDate])
  const weekEvents = useMemo<Record<string, CalendarEvent[]>>(() => {
    return Object.fromEntries(weekDates.map(d => [d, eventsForDate(d)]))
  }, [weekDates])

  const monthRows = useMemo(() => monthGrid(selectedDate), [selectedDate])
  const monthEvents = useMemo<Record<string, CalendarEvent[]>>(() => {
    const allDates = monthRows.flat()
    const start = allDates[0]
    const end = allDates[allDates.length - 1]
    const all = eventsForRange(start, end)
    const map: Record<string, CalendarEvent[]> = {}
    for (const ev of all) {
      if (!map[ev.date]) map[ev.date] = []
      map[ev.date].push(ev)
    }
    return map
  }, [monthRows])

  const medsPending = useMemo(() => {
    return dayEvents.some(e => e.type === 'medication' && e.status === 'pending')
  }, [dayEvents])

  return {
    dayEvents,
    weekEvents,
    weekDates,
    monthRows,
    monthEvents,
    selectedDate,
    todayStr,
    medsPending,
  }
}
