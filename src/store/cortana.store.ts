import { create } from 'zustand'
import { invoke } from '@tauri-apps/api/core'
import Database from '@tauri-apps/plugin-sql'
import { useDietStore } from './diet.store'
import { useProjectsStore } from './projects.store'
import { useHealthStore } from './health.store'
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

interface CortanaStore {
  messages: Message[]
  isThinking: boolean
  sendMessage: (content: string) => Promise<void>
  processActions: (response: string) => Promise<string>
  executeActions: (actions: CortanaAction[]) => Promise<boolean>
  addEventsDirectly: (rows: QuickEventRow[]) => Promise<void>
  clearHistory: () => void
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

      const context = `
        FECHA: ${new Date().toLocaleDateString()}.
        DIETA: Plantilla activa ${dietState.activeTemplate?.name || 'Ninguna'}. 
        PROYECTOS: ${projectsState.projects.filter(p => p.status === 'active').length} activos.
        Anticoagulante hoy: ${healthState.medications.find(m => m.name.toLowerCase().includes('anti'))?.is_taken_today ? 'TOMADO' : 'PENDIENTE'}.
      `

      const response = await invoke<CortanaBackendResponse>('chat_with_cortana', {
        messages: get().messages,
        context
      })

      // Si Gemini devolvió actions estructuradas, ejecutarlas directamente.
      // Si no hay actions (fallback a Ollama), procesar bloques [ACTION:...] del texto.
      let finalText = response.text
      if (response.actions && response.actions.length > 0) {
        await get().executeActions(response.actions)
      } else {
        finalText = await get().processActions(response.text)
      }

      const assistantMsg: Message = { role: 'assistant', content: finalText }
      set(state => ({
        messages: [...state.messages, assistantMsg],
        isThinking: false
      }))
    } catch (error) {
      console.error('Error al hablar con Cortana:', error)
      set({ isThinking: false })
    }
  },

  executeActions: async (actions: CortanaAction[]) => {
    if (actions.length === 0) return false
    let hasChanges = false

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
            await db.execute(
              'INSERT INTO calendar_events (date, time, title, type, duration, status) VALUES (?, ?, ?, ?, ?, ?)',
              [a.date, a.time, a.title, a.type || 'meditation', a.duration ?? null, 'pending']
            )
            hasChanges = true
          } else if (action.name === 'modify_event') {
            await db.execute(
              'INSERT INTO event_overrides (date, event_title, new_time, new_status) VALUES (?, ?, ?, ?)',
              [a.date, a.title, a.new_time ?? null, a.new_status ?? null]
            )
            hasChanges = true
          } else if (action.name === 'add_reminder') {
            await db.execute(
              'INSERT INTO reminders (title, description, remind_at, frequency) VALUES (?, ?, ?, ?)',
              [a.title, a.description || 'Agendado por Cortana', a.time, 'once']
            )
            hasChanges = true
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
    }

    return hasChanges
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
        } catch (e) {
          console.error('Error parseando ADD_REMINDER:', e)
        }
      }

      // --- ADD_EVENT ---
      for (const m of [...response.matchAll(addEventRegex)]) {
        try {
          const ev = JSON.parse(m[1])
          await db.execute(
            'INSERT INTO calendar_events (date, time, title, type, duration, status) VALUES (?, ?, ?, ?, ?, ?)',
            [ev.date, ev.time, ev.title, ev.type || 'meditation', ev.duration ?? null, ev.status || 'pending']
          )
          finalResponse = finalResponse.replace(m[0], '')
          hasChanges = true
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
              await db.execute(
                'INSERT INTO calendar_events (date, time, title, type, duration, status) VALUES (?, ?, ?, ?, ?, ?)',
                [ev.date, ev.time, ev.title, ev.type || 'meditation', ev.duration ?? null, ev.status || 'pending']
              )
              finalResponse = finalResponse.replace(m[0], '')
              hasChanges = true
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
    return finalResponse
      .replace(/\[END_ACTION\]/gi, '')
      .replace(/\[ACTION:\w+\]/gi, '')
      .replace(/Bloque de acción:[^\[{]*/gi, '')
      .replace(/\n{3,}/g, '\n\n')
      .trim()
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
