import React from 'react'
import { Project, Priority } from '../../store/projects.store'
import { ProgressBar } from '../../components/ui/ProgressBar'
import { Badge } from '../../components/ui/Badge'

interface ProjectCardProps {
  project: Project
  onClick: () => void
}

const PRIORITY_COLORS: Record<Priority, string> = {
  high: '#f87171',
  medium: '#fbbf24',
  low: '#6ee7b7',
}

const TYPE_LABELS: Record<string, string> = {
  web: 'Web App', mobile: 'Mobile', desktop: 'Desktop',
  backend: 'Backend', api: 'API', library: 'Librería',
  cli: 'CLI', research: 'Investigación',
}

function daysLeft(deadline?: string): number | null {
  if (!deadline) return null
  const diff = new Date(deadline).getTime() - Date.now()
  return Math.ceil(diff / (1000 * 60 * 60 * 24))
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
        <div style={{ flex: 1, minWidth: 0 }}>
          <h3 style={{
            fontFamily: 'var(--font-display)',
            fontSize: 'var(--text-lg)',
            color: 'var(--text-primary)',
            margin: 0,
            letterSpacing: 'var(--tracking-tight)',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
          }}>
            {project.name}
          </h3>
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', marginTop: '4px', flexWrap: 'wrap' }}>
            <span style={{ fontSize: '10px', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 'var(--tracking-widest)', fontFamily: 'var(--font-display)' }}>
              {TYPE_LABELS[project.project_type] ?? project.project_type}
            </span>
            {project.priority && (
              <span style={{
                width: '6px', height: '6px', borderRadius: '50%',
                backgroundColor: PRIORITY_COLORS[project.priority],
                display: 'inline-block', flexShrink: 0,
              }} title={`Prioridad: ${project.priority}`} />
            )}
          </div>
          {project.description && (
            <p style={{
              fontSize: '11px',
              color: 'var(--text-muted)',
              marginTop: 'var(--space-2)',
              lineHeight: 1.4,
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical' as unknown as React.CSSProperties['WebkitBoxOrient'],
              overflow: 'hidden',
            }}>
              {project.description}
            </p>
          )}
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
        borderTop: '1px solid var(--border-subtle)',
      }}>
        <div style={{ display: 'flex', gap: 'var(--space-2)', alignItems: 'center' }}>
          {project.repo_local_path && (
            <span title="Local Repo" style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>📂</span>
          )}
          {project.repo_url && (
            <span title="GitHub Sync" style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>🐙</span>
          )}
          {(() => {
            const days = daysLeft(project.deadline)
            if (days === null) return null
            const color = days < 0 ? '#f87171' : days < 7 ? '#fbbf24' : 'var(--text-muted)'
            return (
              <span style={{ fontSize: '10px', color, fontFamily: 'var(--font-display)', fontWeight: 'var(--weight-semibold)' }}>
                {days < 0 ? `${Math.abs(days)}d vencido` : days === 0 ? 'hoy' : `${days}d`}
              </span>
            )
          })()}
        </div>
        <span style={{ fontSize: 'var(--text-2xs)', color: 'var(--text-muted)', fontFamily: 'var(--font-display)' }}>
          {new Date(project.updated_at).toLocaleDateString()}
        </span>
      </footer>
    </div>
  )
}
