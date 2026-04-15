/* ==========================================================================
   CORTANA OS — Formatters
   All UI-facing time in 12h AM/PM. Internal storage always 24h.
   ========================================================================== */

/**
 * Convert HH:MM (24h) → "H:MM AM/PM"
 * e.g. "13:30" → "1:30 PM", "09:00" → "9:00 AM"
 */
export function to12h(time24: string): string {
  if (!time24) return ''
  const [h, m] = time24.split(':').map(Number)
  const period = h >= 12 ? 'PM' : 'AM'
  const hour12 = h % 12 || 12
  return `${hour12}:${String(m).padStart(2, '0')} ${period}`
}

/**
 * Convert HH:MM (24h) → "H AM/PM" (no minutes if :00)
 * e.g. "13:00" → "1 PM", "09:30" → "9:30 AM"
 */
export function to12hShort(time24: string): string {
  if (!time24) return ''
  const [h, m] = time24.split(':').map(Number)
  const period = h >= 12 ? 'PM' : 'AM'
  const hour12 = h % 12 || 12
  if (m === 0) return `${hour12} ${period}`
  return `${hour12}:${String(m).padStart(2, '0')} ${period}`
}

/**
 * Format a time range: "12:30 PM – 2:00 PM"
 */
export function timeRange(start24: string, durationMin: number): string {
  const [h, m] = start24.split(':').map(Number)
  const endTotal = h * 60 + m + durationMin
  const endH = Math.floor(endTotal / 60)
  const endM = endTotal % 60
  const end24 = `${String(endH).padStart(2, '0')}:${String(endM).padStart(2, '0')}`
  return `${to12h(start24)} – ${to12h(end24)}`
}

/**
 * Sleep duration as readable string
 * e.g. 7.25 → "7h 15min"
 */
export function sleepDuration(hours: number): string {
  const h = Math.floor(hours)
  const m = Math.round((hours - h) * 60)
  if (m === 0) return `${h}h`
  return `${h}h ${m}min`
}

/**
 * Relative day label
 * e.g. "Hoy", "Ayer", "hace 2 días", "hace N días"
 */
export function relativeDayLabel(dateStr: string): string {
  const today = new Date()
  today.setHours(12, 0, 0, 0)
  const [y, mo, d] = dateStr.split('-').map(Number)
  const target = new Date(y, mo - 1, d, 12, 0, 0)
  const diffDays = Math.round((today.getTime() - target.getTime()) / 86_400_000)
  if (diffDays === 0) return 'Hoy'
  if (diffDays === 1) return 'Ayer'
  if (diffDays > 1) return `hace ${diffDays} días`
  if (diffDays === -1) return 'Mañana'
  return `en ${Math.abs(diffDays)} días`
}

/**
 * Progress as padded percent string: "78%"
 */
export function pct(value: number): string {
  return `${Math.round(value)}%`
}

/**
 * Truncate string with ellipsis
 */
export function truncate(str: string, maxLen: number): string {
  if (str.length <= maxLen) return str
  return str.slice(0, maxLen - 1) + '…'
}
