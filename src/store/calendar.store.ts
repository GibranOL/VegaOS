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

      // Asegurar tablas existen (no depender del rebuild de Tauri)
      await db.execute(`CREATE TABLE IF NOT EXISTS calendar_events (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        date DATE NOT NULL,
        time TEXT NOT NULL,
        title TEXT NOT NULL,
        type TEXT NOT NULL DEFAULT 'meditation',
        duration INTEGER,
        status TEXT NOT NULL DEFAULT 'pending',
        created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
      )`)
      await db.execute(`CREATE TABLE IF NOT EXISTS event_overrides (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        date DATE NOT NULL,
        event_title TEXT NOT NULL,
        new_time TEXT,
        new_status TEXT,
        is_deleted BOOLEAN NOT NULL DEFAULT 0,
        created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
      )`)

      // 1. Base: datos mock para la fecha seleccionada
      let events: CalendarEvent[] = eventsForDate(date)

      // 2. Aplicar event_overrides: modificar hora/estado o eliminar eventos mock
      const overrides = await db.select<{
        event_title: string
        new_time: string | null
        new_status: string | null
        is_deleted: number
      }[]>(
        "SELECT event_title, new_time, new_status, is_deleted FROM event_overrides WHERE date = ? ORDER BY id DESC",
        [date]
      )

      if (overrides.length > 0) {
        // Para cada evento, aplicar el override más reciente que coincida por título
        const seen = new Set<string>()
        const overrideMap = new Map<string, typeof overrides[0]>()
        for (const ov of overrides) {
          const key = ov.event_title.toLowerCase()
          if (!seen.has(key)) {
            seen.add(key)
            overrideMap.set(key, ov)
          }
        }

        events = events
          .filter(ev => {
            const ov = overrideMap.get(ev.title.toLowerCase())
            return !ov || !ov.is_deleted
          })
          .map(ev => {
            const ov = overrideMap.get(ev.title.toLowerCase())
            if (!ov) return ev
            return {
              ...ev,
              time: ov.new_time ?? ev.time,
              status: (ov.new_status as CalendarEvent['status']) ?? ev.status,
            }
          })
      }

      // 3. Agregar TODOS los eventos creados por Cortana (sin filtro de fecha)
      //    para que las vistas semanal y mensual también los muestren.
      const dbEvents = await db.select<{
        id: number
        date: string
        time: string
        title: string
        type: string
        duration: number | null
        status: string
      }[]>(
        "SELECT id, date, time, title, type, duration, status FROM calendar_events ORDER BY date, time"
      )

      const cortanaEvents: CalendarEvent[] = dbEvents.map(ev => ({
        id: `cortana-${ev.id}`,
        type: ev.type as CalendarEvent['type'],
        title: ev.title,
        time: ev.time,
        duration: ev.duration ?? undefined,
        status: ev.status as CalendarEvent['status'],
        date: ev.date,
        metadata: { kind: 'meditation', durationMin: ev.duration ?? 30 },
      }))

      // 4. Agregar recordatorios (comportamiento existente)
      const dbReminders = await db.select<{ id: number; title: string; remind_at: string }[]>(
        "SELECT id, title, remind_at FROM reminders WHERE is_active = 1"
      )
      const reminderEvents: CalendarEvent[] = dbReminders.map(r => ({
        id: `rem-${r.id}`,
        type: 'meditation',
        title: r.title,
        time: r.remind_at,
        status: 'pending',
        date,
        metadata: { kind: 'meditation', durationMin: 15 },
      }))

      // 5. Merge y ordenar por hora
      const merged = [...events, ...cortanaEvents, ...reminderEvents]
        .sort((a, b) => a.time.localeCompare(b.time))

      set({ events: merged, isLoading: false })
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
