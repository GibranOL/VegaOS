import { create } from 'zustand'
import Database from '@tauri-apps/plugin-sql'
import { invoke } from '@tauri-apps/api/core'

export interface Project {
  id: number
  name: string
  status: 'active' | 'paused' | 'archived'
  progress: number
  repo_url?: string
  repo_local_path?: string
  md_file_name?: string
  started_at?: string
  archived_at?: string
  updated_at: string
}

export interface ProjectFeature {
  id: number
  project_id: number
  title: string
  status: 'pending' | 'in_progress' | 'done'
  start_date?: string
  end_date?: string
  position: number
}

interface ProjectsStore {
  projects: Project[]
  activeProject: Project | null
  features: ProjectFeature[]
  isLoading: boolean

  fetchProjects: () => Promise<void>
  fetchProjectDetails: (id: number) => Promise<void>
  addProject: (project: Omit<Project, 'id' | 'updated_at' | 'progress'>) => Promise<void>
  updateProjectStatus: (id: number, status: Project['status']) => Promise<void>
  addFeature: (feature: Omit<ProjectFeature, 'id'>) => Promise<void>
  updateFeatureStatus: (id: number, status: ProjectFeature['status']) => Promise<void>
  logSession: (projectId: number, notes: string, tags: string[]) => Promise<void>
  getGitLogs: (repoPath: string) => Promise<string[]>
}

export const useProjectsStore = create<ProjectsStore>((set, get) => ({
  projects: [],
  activeProject: null,
  features: [],
  isLoading: false,

  fetchProjects: async () => {
    set({ isLoading: true })
    try {
      const db = await Database.load('sqlite:cortana.db')
      const projects = await db.select<Project[]>(
        'SELECT * FROM projects ORDER BY updated_at DESC'
      )
      set({ projects, isLoading: false })
    } catch (error) {
      console.error('Error fetching projects:', error)
      set({ isLoading: false })
    }
  },

  fetchProjectDetails: async (id: number) => {
    set({ isLoading: true })
    try {
      const db = await Database.load('sqlite:cortana.db')
      const [project] = await db.select<Project[]>(
        'SELECT * FROM projects WHERE id = ?',
        [id]
      )
      const features = await db.select<ProjectFeature[]>(
        'SELECT * FROM project_features WHERE project_id = ? ORDER BY position ASC',
        [id]
      )
      set({ activeProject: project || null, features, isLoading: false })
    } catch (error) {
      console.error('Error fetching project details:', error)
      set({ isLoading: false })
    }
  },

  addProject: async (project) => {
    try {
      const db = await Database.load('sqlite:cortana.db')
      await db.execute(
        'INSERT INTO projects (name, status, repo_url, repo_local_path, started_at) VALUES (?, ?, ?, ?, ?)',
        [project.name, project.status, project.repo_url, project.repo_local_path, project.started_at]
      )
      await get().fetchProjects()
    } catch (error) {
      console.error('Error adding project:', error)
    }
  },

  updateProjectStatus: async (id, status) => {
    try {
      const db = await Database.load('sqlite:cortana.db')
      await db.execute(
        'UPDATE projects SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
        [status, id]
      )
      await get().fetchProjects()
      if (get().activeProject?.id === id) {
        await get().fetchProjectDetails(id)
      }
    } catch (error) {
      console.error('Error updating project status:', error)
    }
  },

  addFeature: async (feature) => {
    try {
      const db = await Database.load('sqlite:cortana.db')
      await db.execute(
        'INSERT INTO project_features (project_id, title, status, position) VALUES (?, ?, ?, ?)',
        [feature.project_id, feature.title, feature.status, feature.position]
      )
      await get().calculateProgress(feature.project_id)
      await get().fetchProjectDetails(feature.project_id)
    } catch (error) {
      console.error('Error adding feature:', error)
    }
  },

  updateFeatureStatus: async (id, status) => {
    const feature = get().features.find(f => f.id === id)
    if (!feature) return

    try {
      const db = await Database.load('sqlite:cortana.db')
      await db.execute(
        'UPDATE project_features SET status = ? WHERE id = ?',
        [status, id]
      )
      await get().calculateProgress(feature.project_id)
      await get().fetchProjectDetails(feature.project_id)
    } catch (error) {
      console.error('Error updating feature status:', error)
    }
  },

  calculateProgress: async (projectId: number) => {
    try {
      const db = await Database.load('sqlite:cortana.db')
      const features = await db.select<any[]>(
        'SELECT status FROM project_features WHERE project_id = ?',
        [projectId]
      )
      
      if (features.length === 0) return

      const done = features.filter(f => f.status === 'done').length
      const progress = Math.round((done / features.length) * 100)

      await db.execute(
        'UPDATE projects SET progress = ? WHERE id = ?',
        [progress, projectId]
      )
    } catch (error) {
      console.error('Error calculating progress:', error)
    }
  },

  logSession: async (projectId, notes, tags) => {
    try {
      const db = await Database.load('sqlite:cortana.db')
      const project = get().projects.find(p => p.id === projectId) || get().activeProject
      
      if (!project) return

      // 1. SQLite log
      await db.execute(
        'INSERT INTO project_sessions (project_id, notes, tags) VALUES (?, ?, ?)',
        [projectId, notes, JSON.stringify(tags)]
      )

      // 2. Obsidian log (via Rust command)
      await invoke('write_project_log', {
        projectName: project.name,
        notes,
        tags
      })
    } catch (error) {
      console.error('Error logging session:', error)
    }
  },

  getGitLogs: async (repoPath: string) => {
    try {
      return await invoke<string[]>('get_git_log', { repoPath })
    } catch (error) {
      console.error('Error getting git logs:', error)
      return []
    }
  }
}))
