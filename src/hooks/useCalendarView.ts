/* ==========================================================================
   CORTANA OS — useCalendarView
   Derives calendar display data from the store + mock-data
   ========================================================================== */

import { useMemo, useEffect } from 'react'
import { useCalendarStore } from '../store/calendar.store'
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
  isLoading: boolean
}

export function useCalendarView(): CalendarViewData {
  const selectedDate = useCalendarStore(s => s.selectedDate)
  const events = useCalendarStore(s => s.events)
  const isLoading = useCalendarStore(s => s.isLoading)
  const fetchEvents = useCalendarStore(s => s.fetchEvents)
  const todayStr = today()

  useEffect(() => {
    fetchEvents()
  }, [])

  const dayEvents = useMemo(() => {
    return events.filter(e => e.date === selectedDate)
  }, [events, selectedDate])

  const weekDates = useMemo(() => weekDays(selectedDate), [selectedDate])
  
  const weekEvents = useMemo<Record<string, CalendarEvent[]>>(() => {
    const map: Record<string, CalendarEvent[]> = {}
    weekDates.forEach(d => {
      map[d] = events.filter(e => e.date === d)
    })
    return map
  }, [weekDates, events])

  const monthRows = useMemo(() => monthGrid(selectedDate), [selectedDate])
  
  const monthEvents = useMemo<Record<string, CalendarEvent[]>>(() => {
    const map: Record<string, CalendarEvent[]> = {}
    const allDates = monthRows.flat()
    allDates.forEach(d => {
      map[d] = events.filter(e => e.date === d)
    })
    return map
  }, [monthRows, events])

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
    isLoading
  }
}
