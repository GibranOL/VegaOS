import { create } from 'zustand'

const API = 'https://diet-z4vm.onrender.com'

export interface TemplateSummary {
  id: string
  label: string
  source_pdf_name: string
  meals_count: number
  meals_summary: string
  confidence: number
  is_active: boolean
  uploaded_at: string
}

export interface MobileMeal {
  type: string
  time: string
  dishes: string[]
  ingredients_preview: string
  ready_at: string
}

export interface TodayData {
  date: string
  template_label?: string
  meals_today: MobileMeal[]
}

export interface RotationDay {
  date: string
  template_id: string
  template_label: string
}

interface DietStore {
  templates: TemplateSummary[]
  today: TodayData | null
  rotationDays: RotationDay[]
  isLoading: boolean
  error: string | null

  fetchAll: () => Promise<void>
  toggleTemplate: (id: string, isActive: boolean) => Promise<void>
}

export const useDietStore = create<DietStore>((set, get) => ({
  templates: [],
  today: null,
  rotationDays: [],
  isLoading: false,
  error: null,

  fetchAll: async () => {
    set({ isLoading: true, error: null })
    try {
      const todayStr = new Date().toISOString().split('T')[0]

      const [templatesRes, screenRes, calendarRes] = await Promise.all([
        fetch(`${API}/api/templates`),
        fetch(`${API}/api/screen-data?date=${todayStr}`),
        fetch(`${API}/api/rotation/calendar?start=${todayStr}`),
      ])

      const templatesData = await templatesRes.json()
      const calendarData = await calendarRes.json()

      const templates: TemplateSummary[] = templatesData.templates ?? []
      const rotationDays: RotationDay[] = (calendarData.days ?? []).map((d: RotationDay) => ({
        date: d.date,
        template_id: d.template_id,
        template_label: d.template_label,
      }))

      let today: TodayData | null = null
      if (screenRes.ok) {
        const screenData = await screenRes.json()
        const t = screenData?.screens?.today
        if (t) {
          today = {
            date: t.date,
            template_label: t.template_label,
            meals_today: t.meals_today ?? [],
          }
        }
      }

      set({ templates, today, rotationDays, isLoading: false })
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Error al conectar con el backend de dieta'
      set({ error: msg, isLoading: false })
    }
  },

  toggleTemplate: async (id, isActive) => {
    try {
      await fetch(`${API}/api/templates/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ is_active: isActive }),
      })
      await get().fetchAll()
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Error al actualizar plantilla'
      set({ error: msg })
    }
  },
}))
