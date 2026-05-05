import { create } from 'zustand'
import { invoke } from '@tauri-apps/api/core'
import Database from '@tauri-apps/plugin-sql'
import { useDietStore } from './diet.store'
import { useProjectsStore } from './projects.store'
import { useHealthStore } from './health.store'
import { useGymStore } from './gym.store'
import { useCalendarStore } from './calendar.store'

interface Message {
  role: 'user' | 'assistant'
  content: string
}

interface QuickEventRow {
  type: string
  title: string
  date: string
  time: string
}

interface CortanaAction {
  name: string
  args: Record<string, unknown>
}

interface CortanaBackendResponse {
  text: string
  actions: CortanaAction[]
}

interface ActionResult {
  hasChanges: boolean
  summary: string
}

interface CortanaStore {
  messages: Message[]
  isThinking: boolean
  sendMessage: (content: string) => Promise<void>
  processActions: (response: string) => Promise<{ text: string; summary: string }>
  executeActions: (actions: CortanaAction[]) => Promise<ActionResult>
  addEventsDirectly: (rows: QuickEventRow[]) => Promise<void>
  clearHistory: () => void
}

function pad2(n: number): string {
  return String(n).padStart(2, '0')
}

function dateToYmd(d: Date): string {
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`
}

function describeAction(action: CortanaAction): string | null {
  const a = action.args as Record<string, string | number | undefined>
  if (action.name === 'add_event') {
    const time = a.time ? ` a las ${a.time}` : ''
    const date = a.date ? ` el ${a.date}` : ''
    return `Agregué "${a.title}"${date}${time}`
  }
  if (action.name === 'modify_event') {
    if (a.new_status === 'skipped') return `Cancelé "${a.title}" del ${a.date}`
    if (a.new_time) return `Moví "${a.title}" a las ${a.new_time}`
    return `Actualicé "${a.title}"`
  }
  if (action.name === 'add_reminder') {
    return `Recordatorio "${a.title}" a las ${a.time}`
  }
  return null
}

function buildSummary(lines: string[], skipped: number): string {
  if (lines.length === 0 && skipped === 0) return ''
  if (lines.length === 0 && skipped > 0) {
    return `Esos eventos ya estaban en tu calendario. No los volví a agregar.`
  }
  const intro = lines.length === 1 ? 'Listo.' : 'Listo:'
  const body = lines.map(l => `• ${l}`).join('\n')
  const tail = skipped > 0
    ? `\n(Omití ${skipped} duplicado${skipped > 1 ? 's' : ''} que ya existían)`
    : ''
  return `${intro}\n${body}${tail}`
}

export const useCortanaStore = create<CortanaStore>((set, get) => ({
  messages: [
    { role: 'assistant', content: 'Hola Gibran. Cortana en línea. ¿En qué puedo ayudarte hoy?' }
  ],
  isThinking: false,

  sendMessage: async (content: string) => {
    const userMsg: Message = { role: 'user', content }
    set(state => ({
      messages: [...state.messages, userMsg],
      isThinking: true
    }))

    try {
      const dietState = useDietStore.getState()
      const projectsState = useProjectsStore.getState()
      const healthState = useHealthStore.getState()
      const gymState = useGymStore.getState()

      const now = new Date()
      const todayStr = dateToYmd(now)
      const tom = new Date(now)
      tom.setDate(tom.getDate() + 1)
      const tomorrowStr = dateToYmd(tom)
      const weekEnd = new Date(now)
      weekEnd.setDate(weekEnd.getDate() + 7)
      const weekEndStr = dateToYmd(weekEnd)

      const activeProjects = projectsState.projects.filter(p => p.status === 'active')
      const projectList = activeProjects.length > 0
        ? activeProjects
            .map(p => `- ${p.name} (${p.progress}% progreso${p.repo_url ? `, repo: ${p.repo_url}` : ''})`)
            .join('\n')
        : '(ninguno)'

      let existingEventsSummary = '(ninguno)'
      try {
        const db = await Database.load('sqlite:cortana.db')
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
        const dbEvents = await db.select<{ date: string; time: string; title: string }[]>(
          `SELECT date, time, title FROM calendar_events
           WHERE date BETWEEN ? AND ?
           ORDER BY date, time`,
          [todayStr, weekEndStr]
        )
        if (dbEvents.length > 0) {
          existingEventsSummary = dbEvents
            .map(e => `- ${e.date} ${e.time} ${e.title}`)
            .join('\n')
        }
      } catch (e) {
        console.warn('No se pudieron obtener eventos existentes para el contexto:', e)
      }

      const anticoagulanteEv = healthState.medications.find(m =>
        m.name.toLowerCase().includes('anti')
      )

      // Salud: promedio de los últimos 7 registros
      const recentMoods = healthState.moodLogs.slice(0, 7)
      const avgEnergy = recentMoods.length > 0
        ? (recentMoods.reduce((s, m) => s + m.energy, 0) / recentMoods.length).toFixed(1)
        : null
      const avgStress = recentMoods.length > 0
        ? (recentMoods.reduce((s, m) => s + m.stress, 0) / recentMoods.length).toFixed(1)
        : null
      const lastNote = healthState.moodLogs.find(m => m.note)
      const healthSummary = avgEnergy
        ? `Energia promedio 7d: ${avgEnergy}/10, Estres promedio 7d: ${avgStress}/10${lastNote ? `, ultima nota: "${lastNote.note}"` : ''}`
        : 'Sin registros recientes'

      // Gym
      const gymSummary = gymState.activePlan
        ? `Plan: ${gymState.activePlan.name}, sesion de hoy: ${gymState.todaySession?.session_name ?? 'Descanso'}`
        : 'Sin plan activo'

      // Memoria histórica de sesiones anteriores
      let historicalMemory = ''
      try {
        historicalMemory = await invoke<string>('read_cortana_memory')
      } catch { /* sin memoria aun */ }

      const context = `FECHA DE HOY: ${todayStr}
FECHA DE MAÑANA: ${tomorrowStr}

DIETA ACTIVA: ${dietState.today?.template_label || 'Ninguna'}
ANTICOAGULANTE HOY: ${anticoagulanteEv?.is_taken_today ? 'TOMADO' : 'PENDIENTE'}

SALUD: ${healthSummary}

GYM: ${gymSummary}

PROYECTOS ACTIVOS DEL USUARIO (úsalos por nombre cuando el usuario los mencione, con type:"project"):
${projectList}

EVENTOS YA AGENDADOS EN LOS PRÓXIMOS 7 DÍAS — NO LOS DUPLIQUES:
${existingEventsSummary}${historicalMemory ? `\n\nCONTEXTO DE SESIONES ANTERIORES:\n${historicalMemory}` : ''}`

      const response = await invoke<CortanaBackendResponse>('chat_with_cortana', {
        messages: get().messages,
        context
      })

      // Si Gemini devolvió actions estructuradas, ejecutarlas directamente.
      // Si no hay actions (fallback a Ollama), procesar bloques [ACTION:...] del texto.
      let finalText = response.text
      let actionSummary = ''
      if (response.actions && response.actions.length > 0) {
        const result = await get().executeActions(response.actions)
        actionSummary = result.summary
      } else {
        const processed = await get().processActions(response.text)
        finalText = processed.text
        actionSummary = processed.summary
      }

      // Si el LLM no devolvió texto pero sí ejecutó acciones, usar resumen.
      // Si no hay nada, dar feedback genérico para que el bubble nunca aparezca vacío.
      const trimmed = (finalText ?? '').trim()
      if (!trimmed && actionSummary) {
        finalText = actionSummary
      } else if (!trimmed && !actionSummary) {
        finalText = 'Listo.'
      } else if (trimmed && actionSummary) {
        finalText = `${trimmed}\n\n${actionSummary}`
      }

      const assistantMsg: Message = { role: 'assistant', content: finalText }
      set(state => ({
        messages: [...state.messages, assistantMsg],
        isThinking: false
      }))

      // Actualizar Memoria.md con el estado actual + últimas interacciones
      const allMessages = [...get().messages, assistantMsg]
      const lastExchanges = allMessages
        .filter(m => m.role === 'user')
        .slice(-5)
        .map(m => `- ${todayStr}: "${m.content.slice(0, 80)}${m.content.length > 80 ? '...' : ''}"`)
        .join('\n')

      const snapshot = `# Cortana — Memoria Activa
Actualizado: ${todayStr}

## Estado Actual
- Dieta hoy: ${dietState.today?.template_label ?? 'Sin asignar'}
- Plantillas: ${dietState.templates.map(t => t.label).join(', ') || 'Ninguna'}
- Salud: ${avgEnergy ? `Energia ${avgEnergy}/10, Estres ${avgStress}/10` : 'Sin datos'}
- Gym: ${gymSummary}
- Proyectos: ${projectList.replace(/\n/g, ' | ')}

## Ultimas Conversaciones con Cortana
${lastExchanges || '(ninguna aun)'}
`
      invoke('sync_memory_snapshot', { content: snapshot }).catch(() => {})
    } catch (error) {
      console.error('Error al hablar con Cortana:', error)
      const errMsg: Message = {
        role: 'assistant',
        content: 'Hubo un problema al procesar tu mensaje. Reintentá en un momento.'
      }
      set(state => ({
        messages: [...state.messages, errMsg],
        isThinking: false
      }))
    }
  },

  executeActions: async (actions: CortanaAction[]) => {
    if (actions.length === 0) return { hasChanges: false, summary: '' }
    let hasChanges = false
    const lines: string[] = []
    let skipped = 0

    try {
      const db = await Database.load('sqlite:cortana.db')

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

      for (const action of actions) {
        try {
          const a = action.args as Record<string, string | number | undefined>
          if (action.name === 'add_event') {
            // Dedup: misma fecha+hora+título (case-insensitive, trimmed) ya existente
            const dup = await db.select<{ c: number }[]>(
              `SELECT COUNT(*) as c FROM calendar_events
               WHERE date = ? AND time = ?
               AND LOWER(TRIM(title)) = LOWER(TRIM(?))`,
              [a.date, a.time, a.title]
            )
            if ((dup[0]?.c ?? 0) > 0) {
              skipped += 1
              continue
            }
            await db.execute(
              'INSERT INTO calendar_events (date, time, title, type, duration, status) VALUES (?, ?, ?, ?, ?, ?)',
              [a.date, a.time, a.title, a.type || 'meditation', a.duration ?? null, 'pending']
            )
            hasChanges = true
            const desc = describeAction(action)
            if (desc) lines.push(desc)
          } else if (action.name === 'modify_event') {
            await db.execute(
              'INSERT INTO event_overrides (date, event_title, new_time, new_status) VALUES (?, ?, ?, ?)',
              [a.date, a.title, a.new_time ?? null, a.new_status ?? null]
            )
            hasChanges = true
            const desc = describeAction(action)
            if (desc) lines.push(desc)
          } else if (action.name === 'add_reminder') {
            await db.execute(
              'INSERT INTO reminders (title, description, remind_at, frequency) VALUES (?, ?, ?, ?)',
              [a.title, a.description || 'Agendado por Cortana', a.time, 'once']
            )
            hasChanges = true
            const desc = describeAction(action)
            if (desc) lines.push(desc)
          } else {
            console.warn('Acción desconocida de Cortana:', action.name)
          }
        } catch (e) {
          console.error(`Error ejecutando acción ${action.name}:`, e)
        }
      }

      if (hasChanges) {
        await useCalendarStore.getState().fetchEvents()
      }
    } catch (err) {
      console.error('Error de base de datos ejecutando acciones:', err)
      return { hasChanges: false, summary: 'No pude guardar los eventos.' }
    }

    return { hasChanges, summary: buildSummary(lines, skipped) }
  },

  processActions: async (response: string) => {
    // ---------------------------------------------------------------
    // Regex resilientes: [END_ACTION] es OPCIONAL porque modelos locales
    // (Ollama) frecuentemente lo omiten. Usamos \{[^}]*\} para capturar
    // JSON plano (sin objetos anidados) de forma segura.
    // ---------------------------------------------------------------
    const addReminderRegex = /\[ACTION:ADD_REMINDER\]\s*(\{[^}]*\})\s*(?:\[END_ACTION\])?/gi
    const addEventRegex    = /\[ACTION:ADD_EVENT\]\s*(\{[^}]*\})\s*(?:\[END_ACTION\])?/gi
    const modifyEventRegex = /\[ACTION:MODIFY_EVENT\]\s*(\{[^}]*\})\s*(?:\[END_ACTION\])?/gi

    let finalResponse = response
    let hasChanges = false
    const lines: string[] = []
    let skipped = 0

    const isDuplicate = async (
      db: Awaited<ReturnType<typeof Database.load>>,
      ev: { date: string; time: string; title: string }
    ): Promise<boolean> => {
      const dup = await db.select<{ c: number }[]>(
        `SELECT COUNT(*) as c FROM calendar_events
         WHERE date = ? AND time = ?
         AND LOWER(TRIM(title)) = LOWER(TRIM(?))`,
        [ev.date, ev.time, ev.title]
      )
      return (dup[0]?.c ?? 0) > 0
    }

    try {
      const db = await Database.load('sqlite:cortana.db')

      // Asegurar que las tablas existen (no depender del rebuild de Tauri)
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

      // --- ADD_REMINDER ---
      for (const m of [...response.matchAll(addReminderRegex)]) {
        try {
          const reminder = JSON.parse(m[1])
          await db.execute(
            'INSERT INTO reminders (title, description, remind_at, frequency) VALUES (?, ?, ?, ?)',
            [reminder.title, reminder.description || 'Agendado por Cortana', reminder.time, 'once']
          )
          finalResponse = finalResponse.replace(m[0], '')
          hasChanges = true
          lines.push(`Recordatorio "${reminder.title}" a las ${reminder.time}`)
        } catch (e) {
          console.error('Error parseando ADD_REMINDER:', e)
        }
      }

      // --- ADD_EVENT ---
      for (const m of [...response.matchAll(addEventRegex)]) {
        try {
          const ev = JSON.parse(m[1])
          if (ev.date && ev.time && ev.title && await isDuplicate(db, ev)) {
            skipped += 1
            finalResponse = finalResponse.replace(m[0], '')
            continue
          }
          await db.execute(
            'INSERT INTO calendar_events (date, time, title, type, duration, status) VALUES (?, ?, ?, ?, ?, ?)',
            [ev.date, ev.time, ev.title, ev.type || 'meditation', ev.duration ?? null, ev.status || 'pending']
          )
          finalResponse = finalResponse.replace(m[0], '')
          hasChanges = true
          lines.push(`Agregué "${ev.title}" el ${ev.date} a las ${ev.time}`)
        } catch (e) {
          console.error('Error parseando ADD_EVENT:', e)
        }
      }

      // --- MODIFY_EVENT ---
      for (const m of [...response.matchAll(modifyEventRegex)]) {
        try {
          const mod = JSON.parse(m[1])
          await db.execute(
            'INSERT INTO event_overrides (date, event_title, new_time, new_status) VALUES (?, ?, ?, ?)',
            [mod.date, mod.title, mod.new_time ?? null, mod.new_status ?? null]
          )
          finalResponse = finalResponse.replace(m[0], '')
          hasChanges = true
          if (mod.new_status === 'skipped') {
            lines.push(`Cancelé "${mod.title}" del ${mod.date}`)
          } else if (mod.new_time) {
            lines.push(`Moví "${mod.title}" a las ${mod.new_time}`)
          } else {
            lines.push(`Actualicé "${mod.title}"`)
          }
        } catch (e) {
          console.error('Error parseando MODIFY_EVENT:', e)
        }
      }

      // --- FALLBACK: JSON crudo sin bloques de acción ---
      // Modelos locales a veces devuelven JSON sin [ACTION:...] wrappers.
      // Detectamos objetos JSON con campos de evento (date+time+title).
      if (!hasChanges) {
        const rawJsonRegex = /\{[^{}]*"date"\s*:\s*"[^"]+"\s*,[^{}]*"time"\s*:\s*"[^"]+"\s*,[^{}]*"title"\s*:\s*"[^"]+"\s*[^{}]*\}/gi
        for (const m of [...finalResponse.matchAll(rawJsonRegex)]) {
          try {
            const ev = JSON.parse(m[0])
            if (ev.date && ev.time && ev.title) {
              if (await isDuplicate(db, ev)) {
                skipped += 1
                finalResponse = finalResponse.replace(m[0], '')
                continue
              }
              await db.execute(
                'INSERT INTO calendar_events (date, time, title, type, duration, status) VALUES (?, ?, ?, ?, ?, ?)',
                [ev.date, ev.time, ev.title, ev.type || 'meditation', ev.duration ?? null, ev.status || 'pending']
              )
              finalResponse = finalResponse.replace(m[0], '')
              hasChanges = true
              lines.push(`Agregué "${ev.title}" el ${ev.date} a las ${ev.time}`)
            }
          } catch {
            // No es JSON válido, ignorar
          }
        }
      }

      if (hasChanges) {
        await useCalendarStore.getState().fetchEvents()
      }
    } catch (err) {
      console.error('Error de base de datos en acciones:', err)
    }

    // Limpieza final: quitar [END_ACTION] sueltos y texto narrativo del AI
    // que rodea los bloques de acción (ej. "Bloque de acción: Agregar evento al calendario")
    const cleanedText = finalResponse
      .replace(/\[END_ACTION\]/gi, '')
      .replace(/\[ACTION:\w+\]/gi, '')
      .replace(/Bloque de acción:[^\[{]*/gi, '')
      .replace(/\n{3,}/g, '\n\n')
      .trim()

    return { text: cleanedText, summary: buildSummary(lines, skipped) }
  },

  addEventsDirectly: async (rows: QuickEventRow[]) => {
    if (rows.length === 0) return

    // Mensaje del usuario en el chat
    const lines = rows.map(r => `• ${r.title} — ${r.date} a las ${r.time}`)
    const userMsg: Message = {
      role: 'user',
      content: `Agregar ${rows.length} evento${rows.length > 1 ? 's' : ''} al calendario:\n${lines.join('\n')}`,
    }

    set(state => ({
      messages: [...state.messages, userMsg],
      isThinking: true,
    }))

    try {
      const db = await Database.load('sqlite:cortana.db')

      // Asegurar tabla existe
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

      for (const row of rows) {
        await db.execute(
          'INSERT INTO calendar_events (date, time, title, type, status) VALUES (?, ?, ?, ?, ?)',
          [row.date, row.time, row.title, row.type, 'pending']
        )
      }

      // Confirmación de Cortana
      const count = rows.length
      const dateSet = [...new Set(rows.map(r => r.date))]
      const dateSummary = dateSet.length === 1
        ? `para el ${dateSet[0]}`
        : `en ${dateSet.length} fechas distintas`

      const assistantMsg: Message = {
        role: 'assistant',
        content: `Listo. ${count} evento${count > 1 ? 's' : ''} agregado${count > 1 ? 's' : ''} ${dateSummary}. Navega al día en el calendario para verlos.`,
      }

      set(state => ({
        messages: [...state.messages, assistantMsg],
        isThinking: false,
      }))

      // Refrescar calendario
      await useCalendarStore.getState().fetchEvents()
    } catch (error) {
      const errDetail = error instanceof Error ? error.message : JSON.stringify(error)
      console.error('Error agregando eventos directamente:', errDetail, error)
      const errMsg: Message = {
        role: 'assistant',
        content: `Error al guardar los eventos: ${errDetail}`,
      }
      set(state => ({
        messages: [...state.messages, errMsg],
        isThinking: false,
      }))
    }
  },

  clearHistory: () => set({
    messages: [{ role: 'assistant', content: 'Historial limpio. ¿Nueva misión?' }]
  })
}))
