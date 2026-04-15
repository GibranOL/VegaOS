import { create } from 'zustand'
import { invoke } from '@tauri-apps/api/core'
import { useDietStore } from './diet.store'
import { useProjectsStore } from './projects.store'
import { useHealthStore } from './health.store'

interface Message {
  role: 'user' | 'assistant'
  content: string
}

interface CortanaStore {
  messages: Message[]
  isThinking: boolean
  sendMessage: (content: string) => Promise<void>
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
      // Recopilar contexto de otros stores
      const dietState = useDietStore.getState()
      const projectsState = useProjectsStore.getState()
      const healthState = useHealthStore.getState()

      const context = `
        DIETA: Plantilla activa ${dietState.activeTemplate?.name || 'Ninguna'}. 
        PROYECTOS: ${projectsState.projects.filter(p => p.status === 'active').length} activos.
        SALUD: ${healthState.medications.length} medicinas seguidas. 
        Anticoagulante hoy: ${healthState.medications.find(m => m.name.toLowerCase().includes('anti'))?.is_taken_today ? 'TOMADO' : 'PENDIENTE'}.
      `

      const response = await invoke<string>('chat_with_cortana', {
        messages: get().messages,
        context
      })

      const assistantMsg: Message = { role: 'assistant', content: response }
      set(state => ({ 
        messages: [...state.messages, assistantMsg],
        isThinking: false 
      }))
    } catch (error) {
      console.error('Error al hablar con Cortana:', error)
      set({ isThinking: false })
    }
  },

  clearHistory: () => set({ 
    messages: [{ role: 'assistant', content: 'Historial limpio. ¿Nueva misión?' }] 
  })
}))
