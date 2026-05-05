import { create } from 'zustand'
import type { CalendarEvent, MealMeta } from '../lib/types'

const API = 'https://diet-z4vm.onrender.com'

const MEAL_TIMES: Record<string, string> = {
  'Al despertar': '07:00',
  'Desayuno':     '08:00',
  'Medio día':    '11:30',
  'Comida':       '14:00',
  'Media tarde':  '17:00',
  'Cena':         '20:00',
}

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

export interface FullDish {
  name: string
  ingredients: Array<{ name: string; quantity: number | null; unit: string }>
}

export interface FullMeal {
  mealType: string
  dishes: FullDish[]
}

export interface FullTemplate {
  id: string
  label: string
  source_pdf_name: string
  meals: FullMeal[]
  confidence: number
  is_active: boolean
  uploaded_at: string
}

export interface FullRotationDay {
  date: string
  template_id: string
  template_label: string
  meals: FullMeal[]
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

const CHECKED_KEY = 'diet_checked_meals'

function loadChecked(): Record<string, string[]> {
  try {
    return JSON.parse(localStorage.getItem(CHECKED_KEY) ?? '{}')
  } catch {
    return {}
  }
}

function saveChecked(checked: Record<string, string[]>) {
  localStorage.setItem(CHECKED_KEY, JSON.stringify(checked))
}

interface DietStore {
  templates: TemplateSummary[]
  fullTemplates: FullTemplate[]
  fullRotationDays: FullRotationDay[]
  today: TodayData | null
  rotationDays: RotationDay[]
  checkedMeals: Record<string, string[]>
  isLoading: boolean
  error: string | null

  fetchAll: () => Promise<void>
  toggleTemplate: (id: string, isActive: boolean) => Promise<void>
  toggleMealCheck: (date: string, mealType: string) => void
  getDietEventsForDates: (dates: string[]) => CalendarEvent[]
}

export const useDietStore = create<DietStore>((set, get) => ({
  templates: [],
  fullTemplates: [],
  fullRotationDays: [],
  today: null,
  rotationDays: [],
  checkedMeals: loadChecked(),
  isLoading: false,
  error: null,

  fetchAll: async () => {
    set({ isLoading: true, error: null })
    try {
      const todayStr = new Date().toISOString().split('T')[0]
      // Fetch 60 days so week/month navigation works
      const end = new Date(Date.now() + 60 * 86_400_000).toISOString().split('T')[0]

      const [templatesRes, screenRes, calendarRes, mealsRes] = await Promise.all([
        fetch(`${API}/api/templates`),
        fetch(`${API}/api/screen-data?date=${todayStr}`),
        fetch(`${API}/api/rotation/calendar?start=${todayStr}&end=${end}`),
        fetch(`${API}/api/meals?start=${todayStr}&end=${end}`),
      ])

      const templatesData = await templatesRes.json()
      const calendarData = await calendarRes.json()
      const mealsData = await mealsRes.json()

      const templates: TemplateSummary[] = templatesData.templates ?? []
      const fullTemplates: FullTemplate[] = mealsData.templates ?? []

      const rotationDays: RotationDay[] = (calendarData.days ?? []).map((d: RotationDay) => ({
        date: d.date,
        template_id: d.template_id,
        template_label: d.template_label,
      }))

      const fullRotationDays: FullRotationDay[] = (mealsData.rotation_preview ?? []).map((d: FullRotationDay) => ({
        date: d.date,
        template_id: d.template_id,
        template_label: d.template_label,
        meals: d.meals ?? [],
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

      set({ templates, fullTemplates, fullRotationDays, today, rotationDays, isLoading: false })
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
      set({ error: err instanceof Error ? err.message : 'Error al actualizar plantilla' })
    }
  },

  toggleMealCheck: (date, mealType) => {
    const prev = get().checkedMeals
    const current = prev[date] ?? []
    const updated = current.includes(mealType)
      ? current.filter(m => m !== mealType)
      : [...current, mealType]
    const next = { ...prev, [date]: updated }
    saveChecked(next)
    set({ checkedMeals: next })
  },

  getDietEventsForDates: (dates) => {
    const { fullRotationDays, checkedMeals } = get()
    const dateSet = new Set(dates)
    const events: CalendarEvent[] = []

    for (const day of fullRotationDays) {
      if (!dateSet.has(day.date)) continue
      const checked = checkedMeals[day.date] ?? []
      for (const meal of day.meals) {
        events.push({
          id: `diet-${day.date}-${meal.mealType}`,
          type: 'meal',
          title: meal.mealType,
          time: MEAL_TIMES[meal.mealType] ?? '12:00',
          status: checked.includes(meal.mealType) ? 'completed' : 'pending',
          date: day.date,
          metadata: {
            kind: 'meal',
            mealType: meal.mealType as MealMeta['mealType'],
            templateLabel: day.template_label,
            dishes: meal.dishes.map(d => d.name),
          },
        })
      }
    }
    return events
  },
}))
