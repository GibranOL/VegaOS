/* ==========================================================================
   CORTANA OS — Calendar Store (Zustand)
   Manages: selected date, view mode, open event modal
   ========================================================================== */

import { create } from 'zustand'
import type { CalendarView, CalendarEvent } from '../lib/types'
import { today } from '../lib/dates'

interface CalendarState {
  view: CalendarView
  selectedDate: string          // YYYY-MM-DD — pivot date for week/month
  focusedEvent: CalendarEvent | null  // event whose modal is open

  setView: (view: CalendarView) => void
  setSelectedDate: (date: string) => void
  openEvent: (event: CalendarEvent) => void
  closeEvent: () => void
  goToToday: () => void
  navigate: (direction: -1 | 1) => void  // prev/next depending on view
}

export const useCalendarStore = create<CalendarState>((set, get) => ({
  view: 'day',
  selectedDate: today(),
  focusedEvent: null,

  setView: (view) => set({ view }),
  setSelectedDate: (date) => set({ selectedDate: date }),
  openEvent: (event) => set({ focusedEvent: event }),
  closeEvent: () => set({ focusedEvent: null }),
  goToToday: () => set({ selectedDate: today() }),

  navigate: (direction) => {
    const { view, selectedDate } = get()
    const d = new Date(selectedDate + 'T12:00:00')
    if (view === 'day') {
      d.setDate(d.getDate() + direction)
    } else if (view === 'week') {
      d.setDate(d.getDate() + direction * 7)
    } else {
      d.setMonth(d.getMonth() + direction)
    }
    const y = d.getFullYear()
    const m = String(d.getMonth() + 1).padStart(2, '0')
    const day = String(d.getDate()).padStart(2, '0')
    set({ selectedDate: `${y}-${m}-${day}` })
  },
}))
