/* ==========================================================================
   CORTANA OS — Date Utilities
   All internal dates are YYYY-MM-DD strings. Display always in Spanish / 12h.
   ========================================================================== */

/** Returns today as YYYY-MM-DD */
export function today(): string {
  return toDateStr(new Date())
}

/** Convert Date → YYYY-MM-DD */
export function toDateStr(date: Date): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

/** Parse YYYY-MM-DD → Date (local time, noon to avoid DST edge) */
export function parseDate(str: string): Date {
  const [y, m, d] = str.split('-').map(Number)
  return new Date(y, m - 1, d, 12, 0, 0)
}

/** Add/subtract days from a date string */
export function addDays(dateStr: string, n: number): string {
  const d = parseDate(dateStr)
  d.setDate(d.getDate() + n)
  return toDateStr(d)
}

/** Day of week (0=Mon … 6=Sun) */
export function dayOfWeek(dateStr: string): number {
  const d = parseDate(dateStr)
  // JS: 0=Sun, need 0=Mon
  return (d.getDay() + 6) % 7
}

/** Monday of the week containing dateStr */
export function weekStart(dateStr: string): string {
  const dow = dayOfWeek(dateStr)
  return addDays(dateStr, -dow)
}

/** All 7 days of the week (Mon–Sun) for a given date */
export function weekDays(dateStr: string): string[] {
  const mon = weekStart(dateStr)
  return Array.from({ length: 7 }, (_, i) => addDays(mon, i))
}

/** First day of month */
export function monthStart(dateStr: string): string {
  const d = parseDate(dateStr)
  return toDateStr(new Date(d.getFullYear(), d.getMonth(), 1))
}

/** Last day of month */
export function monthEnd(dateStr: string): string {
  const d = parseDate(dateStr)
  return toDateStr(new Date(d.getFullYear(), d.getMonth() + 1, 0))
}

/**
 * Full month grid — always starts on Monday.
 * Returns rows of 7 date strings (some from prev/next month).
 */
export function monthGrid(dateStr: string): string[][] {
  const start = monthStart(dateStr)
  const end = monthEnd(dateStr)
  const gridStart = weekStart(start)
  const gridEnd = addDays(weekStart(end), 6)

  const days: string[] = []
  let cur = gridStart
  while (cur <= gridEnd) {
    days.push(cur)
    cur = addDays(cur, 1)
  }

  const rows: string[][] = []
  for (let i = 0; i < days.length; i += 7) {
    rows.push(days.slice(i, i + 7))
  }
  return rows
}

/** Whether two date strings are the same day */
export function isSameDay(a: string, b: string): boolean {
  return a === b
}

/** Whether a date string is in the current month */
export function isCurrentMonth(dateStr: string, referenceDate: string): boolean {
  return dateStr.slice(0, 7) === referenceDate.slice(0, 7)
}

// ---------------------------------------------------------------------------
// Spanish labels
// ---------------------------------------------------------------------------

const MONTHS_ES = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
]

const DAYS_ES = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom']
const DAYS_LONG_ES = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo']

export function monthLabel(dateStr: string): string {
  const d = parseDate(dateStr)
  return `${MONTHS_ES[d.getMonth()]} ${d.getFullYear()}`
}

export function dayLabel(dateStr: string): string {
  const d = parseDate(dateStr)
  const dow = (d.getDay() + 6) % 7
  return `${DAYS_LONG_ES[dow]} ${d.getDate()} de ${MONTHS_ES[d.getMonth()]}`
}

export function dayShort(dateStr: string): string {
  const d = parseDate(dateStr)
  const dow = (d.getDay() + 6) % 7
  return DAYS_ES[dow]
}

export function dayNumber(dateStr: string): number {
  return parseDate(dateStr).getDate()
}

export function weekDayHeaders(): string[] {
  return DAYS_ES
}

// ---------------------------------------------------------------------------
// Time helpers
// ---------------------------------------------------------------------------

/** HH:MM 24h → minutes since midnight */
export function timeToMinutes(time: string): number {
  const [h, m] = time.split(':').map(Number)
  return h * 60 + (m ?? 0)
}

/** minutes since midnight → HH:MM 24h */
export function minutesToTime(minutes: number): string {
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
}

/** Duration in hours as string e.g. "1h 30min" */
export function durationLabel(minutes: number): string {
  if (minutes < 60) return `${minutes} min`
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  return m === 0 ? `${h}h` : `${h}h ${m}min`
}
