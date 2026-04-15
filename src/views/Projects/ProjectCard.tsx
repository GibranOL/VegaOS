import React from 'react'
import { Project } from '../../store/projects.store'
import { ProgressBar } from '../../components/ui/ProgressBar'
import { Badge } from '../../components/ui/Badge'

interface ProjectCardProps {
  project: Project
  onClick: () => void
}

export function ProjectCard({ project, onClick }: ProjectCardProps) {
  return (
    <div 
      onClick={onClick}
      style={{
        backgroundColor: 'var(--bg-surface)',
        borderRadius: 'var(--radius-xl)',
        border: '1px solid var(--border-subtle)',
        padding: 'var(--space-6)',
        cursor: 'pointer',
        transition: 'all var(--duration-normal) var(--ease-out-expo)',
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--space-6)',
        position: 'relative',
        overflow: 'hidden'
      }}
      onMouseOver={(e) => {
        e.currentTarget.style.borderColor = 'var(--color-projects)'
        e.currentTarget.style.transform = 'translateY(-4px)'
        e.currentTarget.style.boxShadow = '0 8px 30px rgba(0,0,0,0.4)'
      }}
      onMouseOut={(e) => {
        e.currentTarget.style.borderColor = 'var(--border-subtle)'
        e.currentTarget.style.transform = 'translateY(0)'
        e.currentTarget.style.boxShadow = 'none'
      }}
    >
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h3 style={{
            fontFamily: 'var(--font-display)',
            fontSize: 'var(--text-lg)',
            color: 'var(--text-primary)',
            margin: 0,
            letterSpacing: 'var(--tracking-tight)'
          }}>
            {project.name}
          </h3>
          <p style={{
            fontSize: 'var(--text-2xs)',
            color: 'var(--text-muted)',
            marginTop: '4px',
            textTransform: 'uppercase',
            letterSpacing: 'var(--tracking-widest)'
          }}>
            Estado: <span style={{ color: project.status === 'active' ? 'var(--color-diet)' : 'var(--text-secondary)' }}>
              {project.status === 'active' ? 'ACTIVO' : project.status.toUpperCase()}
            </span>
          </p>
        </div>
        <Badge variant="projects" size="sm">{project.status}</Badge>
      </header>

      <div style={{ marginTop: 'auto' }}>
        <ProgressBar 
          value={project.progress} 
          variant="projects" 
          showLabel 
          label="Progreso"
          size="sm"
        />
      </div>

      <footer style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingTop: 'var(--space-4)',
        borderTop: '1px solid var(--border-subtle)'
      }}>
        <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
          {project.repo_local_path && (
            <span title="Local Repo" style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>📂</span>
          )}
          {project.repo_url && (
            <span title="GitHub Sync" style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>🐙</span>
          )}
        </div>
        <span style={{
          fontSize: 'var(--text-2xs)',
          color: 'var(--text-muted)',
          fontFamily: 'var(--font-display)'
        }}>
          Actualizado: {new Date(project.updated_at).toLocaleDateString()}
        </span>
      </footer>
    </div>
  )
}
