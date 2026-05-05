/* ==========================================================================
   CORTANA OS — useCalendarView
   Derives calendar display data from the store + mock-data
   ========================================================================== */

import { useMemo, useEffect } from 'react'
import { useCalendarStore } from '../store/calendar.store'
import { useDietStore } from '../store/diet.store'
import { weekDays, monthGrid, today } from '../lib/dates'
import type { CalendarEvent } from '../lib/types'

export interface CalendarViewData {
  dayEvents: CalendarEvent[]
  weekEvents: Record<string, CalendarEvent[]>
  weekDates: string[]
  monthRows: string[][]
  monthEvents: Record<string, CalendarEvent[]>
  selectedDate: string
  todayStr: string
  medsPending: boolean
  isLoading: boolean
}

export function useCalendarView(): CalendarViewData {
  const selectedDate = useCalendarStore(s => s.selectedDate)
  const events = useCalendarStore(s => s.events)
  const isLoading = useCalendarStore(s => s.isLoading)
  const fetchEvents = useCalendarStore(s => s.fetchEvents)
  const todayStr = today()

  const getDietEventsForDates = useDietStore(s => s.getDietEventsForDates)
  // Re-render when checked meals change so the calendar reflects toggles immediately
  const checkedMeals = useDietStore(s => s.checkedMeals)

  useEffect(() => { fetchEvents() }, [])

  const weekDates = useMemo(() => weekDays(selectedDate), [selectedDate])
  const monthRows = useMemo(() => monthGrid(selectedDate), [selectedDate])

  // All dates visible across day / week / month views
  const allVisibleDates = useMemo(() => {
    const set = new Set<string>([selectedDate, ...weekDates, ...monthRows.flat()])
    return [...set]
  }, [selectedDate, weekDates, monthRows])

  // Diet events for visible dates — recomputed when checkedMeals changes
  const dietEvents = useMemo(
    () => getDietEventsForDates(allVisibleDates),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [allVisibleDates, checkedMeals]
  )

  // Merge calendar events with diet events (diet events replace any existing meal events)
  const allEvents = useMemo(() => {
    const nonMeal = events.filter(e => e.type !== 'meal')
    return [...nonMeal, ...dietEvents].sort((a, b) => a.time.localeCompare(b.time))
  }, [events, dietEvents])

  const dayEvents = useMemo(
    () => allEvents.filter(e => e.date === selectedDate),
    [allEvents, selectedDate]
  )

  const weekEvents = useMemo<Record<string, CalendarEvent[]>>(() => {
    const map: Record<string, CalendarEvent[]> = {}
    weekDates.forEach(d => { map[d] = allEvents.filter(e => e.date === d) })
    return map
  }, [weekDates, allEvents])

  const monthEvents = useMemo<Record<string, CalendarEvent[]>>(() => {
    const map: Record<string, CalendarEvent[]> = {}
    monthRows.flat().forEach(d => { map[d] = allEvents.filter(e => e.date === d) })
    return map
  }, [monthRows, allEvents])

  const medsPending = useMemo(
    () => dayEvents.some(e => e.type === 'medication' && e.status === 'pending'),
    [dayEvents]
  )

  return { dayEvents, weekEvents, weekDates, monthRows, monthEvents, selectedDate, todayStr, medsPending, isLoading }
}
