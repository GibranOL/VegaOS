import React, { useEffect, useState } from 'react'
import { useProjectsStore } from '../../store/projects.store'
import { ProjectCard } from './ProjectCard'
import { ProjectDetail } from './ProjectDetail'
import { NewProjectModal } from './NewProjectModal'

export function Projects() {
  const { projects, activeProject, fetchProjects, fetchProjectDetails } = useProjectsStore()
  const [showDetail, setShowDetail] = useState(false)
  const [showModal, setShowModal] = useState(false)

  useEffect(() => {
    fetchProjects()
  }, [])

  const handleProjectClick = (id: number) => {
    fetchProjectDetails(id)
    setShowDetail(true)
  }

  if (showDetail && activeProject) {
    return <ProjectDetail onBack={() => setShowDetail(false)} />
  }

  return (
    <>
    {showModal && <NewProjectModal onClose={() => setShowModal(false)} />}
    <div style={{
      padding: 'var(--space-8)',
      maxWidth: '1200px',
      margin: '0 auto',
      width: '100%',
    }}>
      <header style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'flex-end',
        marginBottom: 'var(--space-10)'
      }}>
        <div>
          <h1 style={{
            fontFamily: 'var(--font-display)',
            fontSize: 'var(--text-3xl)',
            color: 'var(--text-primary)',
            margin: 0,
            letterSpacing: 'var(--tracking-tight)'
          }}>
            Proyectos
          </h1>
          <p style={{
            color: 'var(--text-secondary)',
            fontSize: 'var(--text-sm)',
            marginTop: 'var(--space-2)'
          }}>
            Gestión de features, sesiones de trabajo y sincronización con GitHub.
          </p>
        </div>
        
        <button
          onClick={() => setShowModal(true)}
          style={{
            backgroundColor: 'var(--bg-raised)',
            border: '1px solid var(--border-default)',
            borderRadius: 'var(--radius-md)',
            color: 'var(--color-projects)',
            padding: 'var(--space-2) var(--space-6)',
            fontFamily: 'var(--font-display)',
            fontSize: 'var(--text-xs)',
            fontWeight: 'var(--weight-semibold)',
            cursor: 'pointer',
            transition: 'all var(--duration-fast)',
            letterSpacing: 'var(--tracking-wider)',
          }}
          onMouseOver={(e) => (e.currentTarget.style.borderColor = 'var(--color-projects)')}
          onMouseOut={(e) => (e.currentTarget.style.borderColor = 'var(--border-default)')}
        >
          + NUEVO PROYECTO
        </button>
      </header>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))',
        gap: 'var(--space-6)'
      }}>
        {projects.length === 0 ? (
          <div style={{
            gridColumn: '1 / -1',
            textAlign: 'center',
            padding: 'var(--space-20)',
            color: 'var(--text-muted)',
            border: '1px dashed var(--border-subtle)',
            borderRadius: 'var(--radius-xl)'
          }}>
            <p>No hay proyectos activos. Comienza creando uno nuevo.</p>
          </div>
        ) : (
          projects.map(project => (
            <ProjectCard 
              key={project.id} 
              project={project} 
              onClick={() => handleProjectClick(project.id)} 
            />
          ))
        )}
      </div>
    </div>
    </>
  )
}
