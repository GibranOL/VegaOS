/* ==========================================================================
   CORTANA OS — Mock calendar data (Phase 2)
   Generates events for any given date from the spec defaults.
   Replace with real Tauri invoke() calls in Phase 5.
   ========================================================================== */

import type { CalendarEvent } from './types'
import { today, dayOfWeek } from './dates'

// ---------------------------------------------------------------------------
// Gym plan from spec (day 0=Mon, 1=Tue, 2=Wed, 3=Thu, 4=Fri, 5=Sat, 6=Sun)
// ---------------------------------------------------------------------------

const GYM_PLAN: Record<number, {
  name: string
  type: 'upper' | 'lower' | 'push' | 'pull' | 'rest'
  isOptional: boolean
  cardioNote: string
  exercises: { name: string; sets: number; reps: string }[]
} | null> = {
  0: {
    name: 'Upper A — Espalda',
    type: 'upper',
    isOptional: false,
    cardioNote: 'Escalera Nivel 4 · FC 130-150 ppm · ⚠ máx 160 ppm',
    exercises: [
      { name: 'Remo con barra o máquina', sets: 4, reps: '6-8' },
      { name: 'Jalón lat (agarre ancho)', sets: 3, reps: '8-10' },
      { name: 'Press banca plana', sets: 3, reps: '8-10' },
      { name: 'Remo máquina o mancuerna', sets: 3, reps: '10-12' },
      { name: 'Face pulls', sets: 3, reps: '12-15' },
      { name: 'Curl barra Z o mancuerna', sets: 3, reps: '10-12' },
      { name: 'Extensión tríceps cuerda', sets: 2, reps: '12-15' },
    ],
  },
  1: {
    name: 'Lower A — Cuad + Glutes',
    type: 'lower',
    isOptional: false,
    cardioNote: 'Escalera Nivel 4 · FC 130-150 ppm · ⚠ máx 160 ppm',
    exercises: [
      { name: 'Sentadilla (barra/hack/smith)', sets: 4, reps: '6-8' },
      { name: 'Leg press', sets: 3, reps: '8-10' },
      { name: 'Extensión de pierna', sets: 3, reps: '10-12' },
      { name: 'Curl de pierna acostado', sets: 3, reps: '10-12' },
      { name: 'Prensa glutes o hip thrust', sets: 3, reps: '10-12' },
      { name: 'Elevación de pantorrilla', sets: 3, reps: '12-15' },
      { name: 'Ab wheel o cable crunch', sets: 2, reps: '12-15' },
    ],
  },
  2: {
    name: 'Push — Pecho + Hombros',
    type: 'push',
    isOptional: false,
    cardioNote: 'Escalera Nivel 4 · FC 130-150 ppm · ⚠ máx 160 ppm',
    exercises: [
      { name: 'Press inclinado (barra/manc)', sets: 4, reps: '6-8' },
      { name: 'Aperturas pecho (máq/cables)', sets: 3, reps: '10-12' },
      { name: 'Press militar o máq hombro', sets: 3, reps: '8-10' },
      { name: 'Lateral raise (manc/máquina)', sets: 3, reps: '12-15' },
      { name: 'Tríceps dips (asistido si req.)', sets: 3, reps: '8-12' },
      { name: 'Tríceps push down', sets: 2, reps: '12-15' },
      { name: 'Plate raises (frontal)', sets: 2, reps: '12-15' },
    ],
  },
  3: null, // Descanso
  4: {
    name: 'Lower B — Caderas + Glutes',
    type: 'lower',
    isOptional: false,
    cardioNote: 'Escalera Nivel 4 · FC 130-150 ppm · ⚠ máx 160 ppm',
    exercises: [
      { name: 'Peso muerto convencional/sumo', sets: 4, reps: '5-6' },
      { name: 'Hip thrust con barra', sets: 3, reps: '8-10' },
      { name: 'Leg curl acostado', sets: 3, reps: '10-12' },
      { name: 'Prensa horizontal (hack)', sets: 3, reps: '8-10' },
      { name: 'Abducción cadera (máquina)', sets: 3, reps: '12-15' },
      { name: 'Elevación pantorrilla de pie', sets: 3, reps: '12-15' },
      { name: 'Pallof press / cable anti-rot.', sets: 2, reps: '12-15' },
    ],
  },
  5: {
    name: 'Pull — Espalda + Brazos',
    type: 'pull',
    isOptional: true,
    cardioNote: 'Escalera Nivel 4 · FC 130-150 ppm · ⚠ máx 160 ppm',
    exercises: [
      { name: 'Peso muerto o remo Pendlay', sets: 4, reps: '5-6' },
      { name: 'Dominadas o jalón (ag. cerrado)', sets: 3, reps: '8-10' },
      { name: 'Remo máquina (distinto al lunes)', sets: 3, reps: '10-12' },
      { name: 'Curl barra o EZ', sets: 3, reps: '8-10' },
      { name: 'Curl martillo (mancuerna)', sets: 3, reps: '10-12' },
      { name: 'Face pulls', sets: 2, reps: '12-15' },
      { name: 'Curl concentrado o cable curl', sets: 2, reps: '12-15' },
    ],
  },
  6: null, // Descanso
}

// ---------------------------------------------------------------------------
// Default meal template A (from spec)
// ---------------------------------------------------------------------------

const MEAL_TEMPLATE_A = [
  { type: 'Al despertar' as const, time: '07:00', dishes: ['Agua con limón + probiótico'] },
  { type: 'Desayuno' as const, time: '08:00', dishes: ['Huevos revueltos', 'Avena'] },
  { type: 'Colación' as const, time: '11:00', dishes: ['Manzana', 'Almendras'] },
  { type: 'Comida' as const, time: '14:00', dishes: ['Pechuga', 'Arroz integral', 'Brócoli'] },
  { type: 'Colación' as const, time: '17:00', dishes: ['Yogurt griego'] },
  { type: 'Cena' as const, time: '20:00', dishes: ['Salmón', 'Ensalada'] },
]

// ---------------------------------------------------------------------------
// Event generators
// ---------------------------------------------------------------------------

function makeId(type: string, date: string, suffix: string | number): string {
  return `${type}-${date}-${suffix}`
}

function medEvents(date: string): CalendarEvent[] {
  return [
    {
      id: makeId('med', date, 'anticoag'),
      type: 'medication',
      title: 'Anticoagulante',
      time: '09:00',
      status: date === today() ? 'pending' : 'completed',
      date,
      metadata: {
        kind: 'medication',
        medicationId: 1,
        name: 'Anticoagulante',
        notes: 'Diario hasta julio 2026',
      },
    },
  ]
}

function mealEvents(date: string): CalendarEvent[] {
  return MEAL_TEMPLATE_A.map((meal, i) => ({
    id: makeId('meal', date, i),
    type: 'meal' as const,
    title: meal.type,
    time: meal.time,
    duration: 30,
    status: 'pending' as const,
    date,
    metadata: {
      kind: 'meal' as const,
      mealType: meal.type,
      templateLabel: 'A',
      dishes: meal.dishes,
    },
  }))
}

function gymEvent(date: string): CalendarEvent | null {
  const dow = dayOfWeek(date)
  const session = GYM_PLAN[dow]
  if (!session) return null
  return {
    id: makeId('gym', date, 'session'),
    type: 'gym',
    title: session.name,
    time: '12:30',
    duration: 90,
    status: session.isOptional ? 'optional' : 'pending',
    date,
    metadata: {
      kind: 'gym',
      sessionName: session.name,
      sessionType: session.type,
      isOptional: session.isOptional,
      cardioNote: session.cardioNote,
      exercises: session.exercises,
    },
  }
}

function meditationEvent(date: string): CalendarEvent {
  return {
    id: makeId('med-itation', date, 'eve'),
    type: 'meditation',
    title: 'Meditación',
    time: '19:00',
    duration: 30,
    status: 'pending',
    date,
    metadata: {
      kind: 'meditation',
      durationMin: 30,
    },
  }
}

function sleepEvent(date: string): CalendarEvent {
  return {
    id: makeId('sleep', date, 'log'),
    type: 'sleep',
    title: 'Objetivo de sueño',
    time: '22:30',
    duration: 480,
    status: 'pending',
    date,
    metadata: {
      kind: 'sleep',
      bedtime: '22:30',
      wakeTime: '06:45',
      durationH: 8.25,
    },
  }
}

function projectEvent(date: string): CalendarEvent {
  return {
    id: makeId('project', date, 'cosmo'),
    type: 'project',
    title: 'CosmoTarot',
    time: '10:00',
    status: 'pending',
    date,
    metadata: {
      kind: 'project',
      projectId: 1,
      progress: 78,
      activeFeature: 'Spreads (tiradas múltiples)',
      lastSessionDaysAgo: 2,
    },
  }
}

/** Generate all events for a given date */
export function eventsForDate(date: string): CalendarEvent[] {
  const events: CalendarEvent[] = [
    ...medEvents(date),
    ...mealEvents(date),
    meditationEvent(date),
    sleepEvent(date),
    projectEvent(date),
  ]

  const gym = gymEvent(date)
  if (gym) events.push(gym)

  // Sort by time
  return events.sort((a, b) => a.time.localeCompare(b.time))
}

/** Generate events for a date range */
export function eventsForRange(startDate: string, endDate: string): CalendarEvent[] {
  const events: CalendarEvent[] = []
  let cur = startDate
  while (cur <= endDate) {
    events.push(...eventsForDate(cur))
    // Simple date increment
    const d = new Date(cur + 'T12:00:00')
    d.setDate(d.getDate() + 1)
    cur = d.toISOString().slice(0, 10)
  }
  return events
}
