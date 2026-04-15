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

interface CortanaStore {
  messages: Message[]
  isThinking: boolean
  sendMessage: (content: string) => Promise<void>
  processActions: (response: string) => Promise<string>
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

      const rawResponse = await invoke<string>('chat_with_cortana', {
        messages: get().messages,
        context
      })

      // Procesar acciones antes de mostrar el mensaje
      const cleanResponse = await get().processActions(rawResponse)

      const assistantMsg: Message = { role: 'assistant', content: cleanResponse }
      set(state => ({ 
        messages: [...state.messages, assistantMsg],
        isThinking: false 
      }))
    } catch (error) {
      console.error('Error al hablar con Cortana:', error)
      set({ isThinking: false })
    }
  },

  processActions: async (response: string) => {
    // Regex flexible: captura ACTION o acción, insensible a mayúsculas, busca el JSON y el cierre
    const actionRegex = /\[(?:ACTION|acción):ADD_REMINDER\]\s*(\{.*?\})\s*\[(?:END_ACTION|FIN_ACCION)\]/gi
    let match
    let finalResponse = response
    let hasChanges = false

    try {
      const db = await Database.load('sqlite:cortana.db')
      
      // Usamos matchAll para capturar todas las ocurrencias
      const matches = [...response.matchAll(actionRegex)]
      
      for (const m of matches) {
        try {
          const reminder = JSON.parse(m[1])
          await db.execute(
            'INSERT INTO reminders (title, description, remind_at, frequency) VALUES (?, ?, ?, ?)',
            [reminder.title, reminder.description || 'Agendado por Cortana', reminder.time, 'once']
          )
          console.log('Cortana agendó exitosamente:', reminder.title)
          finalResponse = finalResponse.replace(m[0], '')
          hasChanges = true
        } catch (e) {
          console.error('Error parseando JSON de acción:', e)
        }
      }

      if (hasChanges) {
        await useCalendarStore.getState().fetchEvents()
      }
    } catch (err) {
      console.error('Error de base de datos en acciones:', err)
    }

    return finalResponse.replace(/\[END_ACTION\]|\[FIN_ACCION\]/gi, '').trim()
  },

  clearHistory: () => set({ 
    messages: [{ role: 'assistant', content: 'Historial limpio. ¿Nueva misión?' }] 
  })
}))
