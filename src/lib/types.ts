/* ==========================================================================
   CORTANA OS — Shared Types
   ========================================================================== */

// ---------------------------------------------------------------------------
// Calendar
// ---------------------------------------------------------------------------

export type CalendarView = 'day' | 'week' | 'month'

export type EventType =
  | 'medication'
  | 'meal'
  | 'gym'
  | 'meditation'
  | 'project'
  | 'sleep'

export type EventStatus = 'pending' | 'completed' | 'optional' | 'skipped'

export interface CalendarEvent {
  id: string
  type: EventType
  title: string
  /** HH:MM 24h */
  time: string
  /** minutes */
  duration?: number
  status: EventStatus
  date: string // YYYY-MM-DD
  metadata: EventMetadata
}

export type EventMetadata =
  | MedicationMeta
  | MealMeta
  | GymMeta
  | MeditationMeta
  | ProjectMeta
  | SleepMeta

export interface MedicationMeta {
  kind: 'medication'
  medicationId: number
  name: string
  notes?: string
}

export interface MealMeta {
  kind: 'meal'
  mealType: 'Al despertar' | 'Desayuno' | 'Colación' | 'Comida' | 'Cena' | 'Medio día' | 'Media tarde'
  templateLabel: string
  dishes: string[]
}

export interface GymMeta {
  kind: 'gym'
  sessionName: string
  sessionType: 'upper' | 'lower' | 'push' | 'pull' | 'rest'
  isOptional: boolean
  cardioNote?: string
  exercises: GymExercise[]
}

export interface GymExercise {
  name: string
  sets?: number
  reps?: string
}

export interface MeditationMeta {
  kind: 'meditation'
  durationMin: number
}

export interface ProjectMeta {
  kind: 'project'
  projectId: number
  progress: number // 0-100
  activeFeature?: string
  lastSessionDaysAgo?: number
}

export interface SleepMeta {
  kind: 'sleep'
  bedtime: string  // HH:MM 24h
  wakeTime: string // HH:MM 24h
  durationH: number
}

// ---------------------------------------------------------------------------
// Modules
// ---------------------------------------------------------------------------

export interface Medication {
  id: number
  name: string
  schedule: string // HH:MM
  frequency: string
  endDate?: string
  isActive: boolean
  useVoice: boolean
  takenToday: boolean
}

export interface Project {
  id: number
  name: string
  status: 'active' | 'paused' | 'archived'
  progress: number
  repoUrl?: string
  activeFeature?: string
}

export interface SleepLog {
  id: number
  bedtime: string
  wakeTime: string
  durationH: number
  loggedDate: string
}

export interface MoodLog {
  energy: number  // 1-10
  stress: number  // 1-10
  loggedAt: string
}

// ---------------------------------------------------------------------------
// Event config — visual mapping
// ---------------------------------------------------------------------------

export const EVENT_CONFIG: Record<EventType, {
  icon: string
  label: string
  color: string
  fill: string
  glow: string
}> = {
  medication: {
    icon: '💊',
    label: 'Medicamento',
    color: 'var(--color-meds)',
    fill: 'var(--fill-meds)',
    glow: 'var(--glow-meds)',
  },
  meal: {
    icon: '🥗',
    label: 'Comida',
    color: 'var(--color-diet)',
    fill: 'var(--fill-diet)',
    glow: 'var(--glow-diet)',
  },
  gym: {
    icon: '💪',
    label: 'Gym',
    color: 'var(--color-gym)',
    fill: 'var(--fill-gym)',
    glow: 'var(--glow-gym)',
  },
  meditation: {
    icon: '🧘',
    label: 'Meditación',
    color: 'var(--color-mental)',
    fill: 'var(--fill-mental)',
    glow: 'var(--glow-mental)',
  },
  project: {
    icon: '📁',
    label: 'Proyecto',
    color: 'var(--color-projects)',
    fill: 'var(--fill-projects)',
    glow: 'var(--glow-projects)',
  },
  sleep: {
    icon: '🌙',
    label: 'Sueño',
    color: 'var(--color-sleep)',
    fill: 'var(--fill-sleep)',
    glow: 'var(--glow-sleep)',
  },
}
