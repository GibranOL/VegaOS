import { create } from 'zustand'
import Database from '@tauri-apps/plugin-sql'
import { invoke } from '@tauri-apps/api/core'

function todayStr(): string {
  return new Date().toISOString().split('T')[0]
}

export interface Exercise {
  id: number
  session_id: number
  name: string
  sets?: number
  reps?: string
  position: number
}

export interface GymSession {
  id: number
  plan_id: number
  day_of_week: number // 0-6
  session_name: string
  session_type: 'upper' | 'lower' | 'push' | 'pull' | 'rest'
  start_time?: string
  end_time?: string
  is_optional: boolean
  cardio_note?: string
  exercises: Exercise[]
}

export interface GymPlan {
  id: number
  name: string
  is_active: boolean
  notes?: string
  sessions: GymSession[]
}

interface GymStore {
  activePlan: GymPlan | null
  todaySession: GymSession | null
  isLoading: boolean

  fetchActivePlan: () => Promise<void>
  logGymSession: (sessionId: number, notes: string) => Promise<void>
}

export const useGymStore = create<GymStore>((set, get) => ({
  activePlan: null,
  todaySession: null,
  isLoading: false,

  fetchActivePlan: async () => {
    set({ isLoading: true })
    try {
      const db = await Database.load('sqlite:cortana.db')
      const [plan] = await db.select<any[]>(
        'SELECT * FROM gym_plans WHERE is_active = 1'
      )

      if (!plan) {
        set({ activePlan: null, isLoading: false })
        return
      }

      const sessions = await db.select<any[]>(
        'SELECT * FROM gym_sessions WHERE plan_id = ? ORDER BY day_of_week ASC',
        [plan.id]
      )

      for (const session of sessions) {
        session.exercises = await db.select<Exercise[]>(
          'SELECT * FROM exercises WHERE session_id = ? ORDER BY position ASC',
          [session.id]
        )
      }

      plan.sessions = sessions
      
      const today = new Date().getDay()
      const todaySession = sessions.find(s => s.day_of_week === today) || null

      set({ activePlan: plan, todaySession, isLoading: false })
    } catch (error) {
      console.error('Error fetching active gym plan:', error)
      set({ isLoading: false })
    }
  },

  logGymSession: async (sessionId, notes) => {
    try {
      const db = await Database.load('sqlite:cortana.db')
      const planId = get().activePlan?.id
      if (!planId) return

      await db.execute(
        'INSERT INTO gym_logs (session_id, plan_id, notes, completed) VALUES (?, ?, ?, 1)',
        [sessionId, planId, notes]
      )

      const session = get().activePlan?.sessions.find(s => s.id === sessionId)
      invoke('write_gym_log', {
        date: todayStr(),
        sessionName: session?.session_name ?? 'Sesion',
        notes,
      }).catch(() => {})
    } catch (error) {
      console.error('Error logging gym session:', error)
    }
  }
}))
