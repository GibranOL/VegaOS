import { create } from 'zustand'
import Database from '@tauri-apps/plugin-sql'

export interface Ingredient {
  id?: number
  name: string
  quantity: number
  unit: string
}

export interface Dish {
  id?: number
  name: string
  ingredients: Ingredient[]
}

export interface Meal {
  id?: number
  meal_type: string
  time_suggest: string
  dishes: Dish[]
}

export interface MealTemplate {
  id: number
  label: string
  name: string
  is_active: boolean
  source_file?: string
  meals: Meal[]
}

export interface InventoryItem {
  id: number
  name: string
  quantity: number
  unit: string
  category: string
  purchased_at: string
  expires_at: string
  is_depleted: boolean
  updated_at: string
}

interface DietStore {
  templates: MealTemplate[]
  activeTemplate: MealTemplate | null
  inventory: InventoryItem[]
  isLoading: boolean
  
  fetchTemplates: () => Promise<void>
  fetchInventory: () => Promise<void>
  toggleActiveTemplate: (id: number) => Promise<void>
  addInventoryItem: (item: Omit<InventoryItem, 'id' | 'updated_at' | 'is_depleted'>) => Promise<void>
  updateInventoryItem: (id: number, updates: Partial<InventoryItem>) => Promise<void>
  saveTemplate: (label: string, name: string, plan: any) => Promise<void>
}

export const useDietStore = create<DietStore>((set, get) => ({
  // ... rest of state
  templates: [],
  activeTemplate: null,
  inventory: [],
  isLoading: false,

  // ... rest of methods
  fetchTemplates: async () => {
    // ... (rest of fetchTemplates implementation)
    set({ isLoading: true })
    try {
      const db = await Database.load('sqlite:cortana.db')
      
      const templates = await db.select<MealTemplate[]>(
        'SELECT * FROM meal_templates ORDER BY label ASC'
      )

      for (const template of templates) {
        const meals = await db.select<any[]>(
          'SELECT * FROM meals WHERE template_id = ? ORDER BY position ASC',
          [template.id]
        )
        
        for (const meal of meals) {
          const dishes = await db.select<any[]>(
            'SELECT * FROM dishes WHERE meal_id = ?',
            [meal.id]
          )
          
          for (const dish of dishes) {
            dish.ingredients = await db.select<Ingredient[]>(
              'SELECT * FROM dish_ingredients WHERE dish_id = ?',
              [dish.id]
            )
          }
          meal.dishes = dishes
        }
        template.meals = meals
      }

      const activeTemplate = templates.find(t => t.is_active) || null
      set({ templates, activeTemplate, isLoading: false })
    } catch (error) {
      console.error('Error fetching templates:', error)
      set({ isLoading: false })
    }
  },

  fetchInventory: async () => {
    // ... (rest of fetchInventory implementation)
    set({ isLoading: true })
    try {
      const db = await Database.load('sqlite:cortana.db')
      const inventory = await db.select<InventoryItem[]>(
        'SELECT * FROM inventory ORDER BY expires_at ASC'
      )
      set({ inventory, isLoading: false })
    } catch (error) {
      console.error('Error fetching inventory:', error)
      set({ isLoading: false })
    }
  },

  toggleActiveTemplate: async (id: number) => {
    // ... (rest of toggleActiveTemplate implementation)
    try {
      const db = await Database.load('sqlite:cortana.db')
      await db.execute('UPDATE meal_templates SET is_active = 0')
      await db.execute('UPDATE meal_templates SET is_active = 1 WHERE id = ?', [id])
      await get().fetchTemplates()
    } catch (error) {
      console.error('Error toggling template:', error)
    }
  },

  addInventoryItem: async (item) => {
    // ... (rest of addInventoryItem implementation)
    try {
      const db = await Database.load('sqlite:cortana.db')
      await db.execute(
        'INSERT INTO inventory (name, quantity, unit, category, purchased_at, expires_at) VALUES (?, ?, ?, ?, ?, ?)',
        [item.name, item.quantity, item.unit, item.category, item.purchased_at, item.expires_at]
      )
      await get().fetchInventory()
    } catch (error) {
      console.error('Error adding inventory item:', error)
    }
  },

  updateInventoryItem: async (id, updates) => {
    // ... (rest of updateInventoryItem implementation)
    try {
      const db = await Database.load('sqlite:cortana.db')
      const keys = Object.keys(updates)
      const values = Object.values(updates)
      if (keys.length === 0) return

      const setClause = keys.map(k => `${k} = ?`).join(', ')
      await db.execute(
        `UPDATE inventory SET ${setClause}, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
        [...values, id]
      )
      await get().fetchInventory()
    } catch (error) {
      console.error('Error updating inventory item:', error)
    }
  },

  saveTemplate: async (label, name, plan) => {
    try {
      const db = await Database.load('sqlite:cortana.db')
      
      const result = await db.execute(
        'INSERT INTO meal_templates (label, name, is_active) VALUES (?, ?, ?)',
        [label, name, 0]
      )
      const templateId = result.lastInsertId

      for (let i = 0; i < plan.meals.length; i++) {
        const meal = plan.meals[i]
        const mealResult = await db.execute(
          'INSERT INTO meals (template_id, meal_type, time_suggest, position) VALUES (?, ?, ?, ?)',
          [templateId, meal.meal_type || meal.type, meal.time_suggestion, i]
        )
        const mealId = mealResult.lastInsertId

        for (const dish of meal.dishes) {
          const dishResult = await db.execute(
            'INSERT INTO dishes (meal_id, name) VALUES (?, ?)',
            [mealId, dish.name]
          )
          const dishId = dishResult.lastInsertId

          for (const ing of dish.ingredients) {
            await db.execute(
              'INSERT INTO dish_ingredients (dish_id, name, quantity, unit) VALUES (?, ?, ?, ?)',
              [dishId, ing.name, ing.quantity, ing.unit]
            )
          }
        }
      }
      await get().fetchTemplates()
    } catch (error) {
      console.error('Error saving template:', error)
      throw error
    }
  }
}))
