/* ==========================================================================
   CORTANA OS — Calendar Store (Zustand)
   Manages: selected date, view mode, open event modal
   ========================================================================== */

import { create } from 'zustand'
import Database from '@tauri-apps/plugin-sql'
import type { CalendarView, CalendarEvent } from '../lib/types'
import { today } from '../lib/dates'
import { eventsForDate } from '../lib/mock-data'

interface CalendarState {
  view: CalendarView
  selectedDate: string
  focusedEvent: CalendarEvent | null
  events: CalendarEvent[]
  isLoading: boolean

  setView: (view: CalendarView) => void
  setSelectedDate: (date: string) => void
  openEvent: (event: CalendarEvent) => void
  closeEvent: () => void
  goToToday: () => void
  navigate: (direction: -1 | 1) => void
  fetchEvents: () => Promise<void>
}

export const useCalendarStore = create<CalendarState>((set, get) => ({
  view: 'day',
  selectedDate: today(),
  focusedEvent: null,
  events: [],
  isLoading: false,

  setView: (view) => set({ view }),
  setSelectedDate: (date) => {
    set({ selectedDate: date })
    get().fetchEvents()
  },
  openEvent: (event) => set({ focusedEvent: event }),
  closeEvent: () => set({ focusedEvent: null }),
  goToToday: () => {
    set({ selectedDate: today() })
    get().fetchEvents()
  },

  fetchEvents: async () => {
    const date = get().selectedDate
    set({ isLoading: true })
    
    try {
      const db = await Database.load('sqlite:cortana.db')
      // Fetch reminders from DB
      const dbReminders = await db.select<any[]>(
        "SELECT * FROM reminders WHERE is_active = 1"
      )

      const reminderEvents: CalendarEvent[] = dbReminders.map(r => ({
        id: `rem-${r.id}`,
        type: 'meditation', // Fallback type for visual styling
        title: r.title,
        time: r.remind_at,
        status: 'pending',
        date: date, // For now assuming reminders apply to selected date
        metadata: { kind: 'meditation', durationMin: 15 } // Placeholder
      }))

      // Combine with mock data for now
      const mockEvents = eventsForDate(date)
      set({ events: [...mockEvents, ...reminderEvents], isLoading: false })
    } catch (error) {
      console.error('Error fetching calendar events:', error)
      set({ events: eventsForDate(date), isLoading: false })
    }
  },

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
    const newDate = `${y}-${m}-${day}`
    set({ selectedDate: newDate })
    get().fetchEvents()
  },
}))
