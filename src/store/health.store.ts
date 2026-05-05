import { create } from 'zustand'
import Database from '@tauri-apps/plugin-sql'
import { invoke } from '@tauri-apps/api/core'

function todayStr(): string {
  return new Date().toISOString().split('T')[0]
}

export interface MoodLog {
  id: number
  energy: number
  stress: number
  note?: string
  note_type: 'reflection' | 'idea'
  logged_at: string
}

export interface SleepLog {
  id: number
  bedtime: string
  wake_time: string
  duration_h: number
  logged_date: string
}

export interface Medication {
  id: number
  name: string
  schedule: string
  frequency: string
  end_date?: string
  is_active: boolean
  use_voice: boolean
  notes?: string
  is_taken_today?: boolean
}

interface HealthStore {
  moodLogs: MoodLog[]
  sleepLogs: SleepLog[]
  medications: Medication[]
  isLoading: boolean

  fetchMoodLogs: () => Promise<void>
  fetchSleepLogs: () => Promise<void>
  fetchMedications: () => Promise<void>
  
  logMood: (mood: Omit<MoodLog, 'id' | 'logged_at'>) => Promise<void>
  logSleep: (sleep: { bedtime: string; wake_time: string }) => Promise<void>
  logMedicationTaken: (medId: number) => Promise<void>
  
  checkMedicationAlerts: () => Promise<void>
}

export const useHealthStore = create<HealthStore>((set, get) => ({
  moodLogs: [],
  sleepLogs: [],
  medications: [],
  isLoading: false,

  fetchMoodLogs: async () => {
    try {
      const db = await Database.load('sqlite:cortana.db')
      const moodLogs = await db.select<MoodLog[]>(
        'SELECT * FROM mood_logs ORDER BY logged_at DESC LIMIT 30'
      )
      set({ moodLogs })
    } catch (error) {
      console.error('Error fetching mood logs:', error)
    }
  },

  fetchSleepLogs: async () => {
    try {
      const db = await Database.load('sqlite:cortana.db')
      const sleepLogs = await db.select<SleepLog[]>(
        'SELECT * FROM sleep_logs ORDER BY logged_date DESC LIMIT 14'
      )
      set({ sleepLogs })
    } catch (error) {
      console.error('Error fetching sleep logs:', error)
    }
  },

  fetchMedications: async () => {
    try {
      const db = await Database.load('sqlite:cortana.db')
      const medications = await db.select<Medication[]>(
        `SELECT m.*, 
         EXISTS(SELECT 1 FROM medication_logs ml 
                WHERE ml.medication_id = m.id 
                AND date(ml.taken_at) = date('now')) as is_taken_today
         FROM medications m WHERE m.is_active = 1`
      )
      set({ medications })
    } catch (error) {
      console.error('Error fetching medications:', error)
    }
  },

  logMood: async (mood) => {
    try {
      const db = await Database.load('sqlite:cortana.db')
      await db.execute(
        'INSERT INTO mood_logs (energy, stress, note, note_type) VALUES (?, ?, ?, ?)',
        [mood.energy, mood.stress, mood.note, mood.note_type]
      )
      await get().fetchMoodLogs()
      invoke('write_health_log', {
        date: todayStr(),
        energy: mood.energy,
        stress: mood.stress,
        note: mood.note ?? null,
        noteType: mood.note_type,
      }).catch(() => {})
    } catch (error) {
      console.error('Error logging mood:', error)
    }
  },

  logSleep: async (sleep) => {
    try {
      const db = await Database.load('sqlite:cortana.db')
      await db.execute(
        'INSERT INTO sleep_logs (bedtime, wake_time) VALUES (?, ?)',
        [sleep.bedtime, sleep.wake_time]
      )
      await get().fetchSleepLogs()
    } catch (error) {
      console.error('Error logging sleep:', error)
    }
  },

  logMedicationTaken: async (medId) => {
    try {
      const db = await Database.load('sqlite:cortana.db')
      await db.execute(
        'INSERT INTO medication_logs (medication_id, was_taken) VALUES (?, 1)',
        [medId]
      )
      await get().fetchMedications()
    } catch (error) {
      console.error('Error logging medication:', error)
    }
  },

  checkMedicationAlerts: async () => {
    const meds = get().medications
    const now = new Date()
    const currentHour = now.getHours()
    const currentMin = now.getMinutes()

    for (const med of meds) {
      if (med.use_voice && !med.is_taken_today) {
        const [h, m] = med.schedule.split(':').map(Number)
        if (currentHour === h && currentMin === m) {
          await invoke('notify_medication', { 
            text: `Gibran, es hora de tu ${med.name}. La salud es primero.` 
          })
        }
      }
    }
  }
}))
