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
    cardioNote: 'Cardio moderado · FC 130-150 ppm · ⚠ máx 160 ppm',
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
    cardioNote: 'Cardio moderado · FC 130-150 ppm · ⚠ máx 160 ppm',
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
    cardioNote: 'Cardio moderado · FC 130-150 ppm · ⚠ máx 160 ppm',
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
    cardioNote: 'Cardio moderado · FC 130-150 ppm · ⚠ máx 160 ppm',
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
    cardioNote: 'Cardio moderado · FC 130-150 ppm · ⚠ máx 160 ppm',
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
// Event generators
// ---------------------------------------------------------------------------

function makeId(type: string, date: string, suffix: string | number): string {
  return `${type}-${date}-${suffix}`
}

function medEvents(date: string): CalendarEvent[] {
  return [
    {
      id: makeId('med', date, 'daily'),
      type: 'medication',
      title: 'Medicamento diario',
      time: '09:00',
      status: date === today() ? 'pending' : 'completed',
      date,
      metadata: {
        kind: 'medication',
        medicationId: 1,
        name: 'Medicamento diario',
        notes: 'Registro de salud activo',
      },
    },
  ]
}

function breakfastEvent(date: string): CalendarEvent {
  return {
    id: makeId('meal', date, 'breakfast'),
    type: 'meal',
    title: 'Desayuno',
    time: '07:30',
    duration: 20,
    status: 'pending',
    date,
    metadata: {
      kind: 'meal',
      mealType: 'Desayuno',
      templateLabel: 'Plan A',
      dishes: ['Avena con frutos rojos', 'Yogur griego natural', '2 huevos revueltos'],
    },
  }
}

function lunchEvent(date: string): CalendarEvent {
  return {
    id: makeId('meal', date, 'lunch'),
    type: 'meal',
    title: 'Comida',
    time: '13:30',
    duration: 30,
    status: 'pending',
    date,
    metadata: {
      kind: 'meal',
      mealType: 'Comida',
      templateLabel: 'Plan A',
      dishes: ['Pollo a la plancha 200g', 'Arroz integral 150g', 'Verduras al vapor'],
    },
  }
}

function dinnerEvent(date: string): CalendarEvent {
  return {
    id: makeId('meal', date, 'dinner'),
    type: 'meal',
    title: 'Cena',
    time: '20:00',
    duration: 25,
    status: 'pending',
    date,
    metadata: {
      kind: 'meal',
      mealType: 'Cena',
      templateLabel: 'Plan A',
      dishes: ['Salmón al horno 180g', 'Ensalada mixta', 'Batata asada'],
    },
  }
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

// Demo projects — replace names/IDs with your actual projects from the SQLite DB.
// The EventModal matches events by title, so titles here must match your DB exactly.
const REAL_PROJECTS = [
  {
    id: 1,
    name: 'Project Alpha',
    time: '09:00',
    duration: 120,
    progress: 35,
    activeFeature: 'Core architecture',
  },
  {
    id: 2,
    name: 'Project Beta',
    time: '10:00',
    duration: 90,
    progress: 60,
    activeFeature: 'UI polish',
  },
  {
    id: 3,
    name: 'Project Gamma',
    time: '11:00',
    duration: 90,
    progress: 10,
    activeFeature: 'Initial research',
  },
] as const

function projectEvent(date: string): CalendarEvent {
  const dow = dayOfWeek(date)
  const proj = REAL_PROJECTS[dow % REAL_PROJECTS.length]
  return {
    id: makeId('project', date, proj.id),
    type: 'project',
    title: proj.name,
    time: proj.time,
    duration: proj.duration,
    status: 'pending',
    date,
    metadata: {
      kind: 'project',
      projectId: proj.id,
      progress: proj.progress,
      activeFeature: proj.activeFeature,
      lastSessionDaysAgo: 1,
    },
  }
}

/** Generate all events for a given date */
export function eventsForDate(date: string): CalendarEvent[] {
  const events: CalendarEvent[] = [
    ...medEvents(date),
    breakfastEvent(date),
    lunchEvent(date),
    dinnerEvent(date),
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
