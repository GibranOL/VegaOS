import React, { useState, useEffect, KeyboardEvent } from 'react'
import { useProjectsStore, FeatureStatus } from '../../store/projects.store'
import { ProgressBar } from '../../components/ui/ProgressBar'
import { Badge } from '../../components/ui/Badge'

interface ProjectDetailProps {
  onBack: () => void
}

type ProjectTab = 'gantt' | 'logs' | 'features' | 'sync'

export function ProjectDetail({ onBack }: ProjectDetailProps) {
  const { activeProject, features, logSession, getGitLogs, updateFeatureStatus, addFeature } = useProjectsStore()
  const [activeTab, setActiveTab] = useState<ProjectTab>('features')
  const [sessionNotes, setSessionNotes] = useState('')
  const [gitLogs, setGitLogs] = useState<string[]>([])
  const [isLoadingLogs, setIsLoadingLogs] = useState(false)

  const [showAddFeature, setShowAddFeature] = useState(false)
  const [newFeatureTitle, setNewFeatureTitle] = useState('')
  const [newFeatureStatus, setNewFeatureStatus] = useState<FeatureStatus>('pending')
  const [isAddingFeature, setIsAddingFeature] = useState(false)

  useEffect(() => {
    if (activeTab === 'sync' && activeProject?.repo_local_path) {
      loadGitLogs()
    }
  }, [activeTab])

  const loadGitLogs = async () => {
    if (!activeProject?.repo_local_path) return
    setIsLoadingLogs(true)
    const logs = await getGitLogs(activeProject.repo_local_path)
    setGitLogs(logs)
    setIsLoadingLogs(false)
  }

  const handleAddFeature = async () => {
    if (!activeProject || !newFeatureTitle.trim()) return
    setIsAddingFeature(true)
    await addFeature({
      project_id: activeProject.id,
      title: newFeatureTitle.trim(),
      status: newFeatureStatus,
      priority: 'medium',
      position: features.length,
    })
    setNewFeatureTitle('')
    setNewFeatureStatus('pending')
    setShowAddFeature(false)
    setIsAddingFeature(false)
  }

  const handleLogSession = async () => {
    if (!activeProject || !sessionNotes.trim()) return
    await logSession(activeProject.id, sessionNotes, ['work', 'manual'])
    setSessionNotes('')
    alert('Sesión registrada en SQLite y Obsidian')
  }

  if (!activeProject) return null

  return (
    <div style={{
      padding: 'var(--space-8)',
      maxWidth: '1200px',
      margin: '0 auto',
      width: '100%',
      display: 'flex',
      flexDirection: 'column',
      gap: 'var(--space-8)'
    }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <button 
          onClick={onBack}
          style={{
            background: 'none',
            border: 'none',
            color: 'var(--text-secondary)',
            fontFamily: 'var(--font-display)',
            fontSize: 'var(--text-xs)',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: 'var(--space-2)'
          }}
        >
          ← VOLVER A LISTADO
        </button>

        <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
          <Badge variant="projects">{activeProject.status}</Badge>
          <span style={{ color: 'var(--text-muted)', fontSize: 'var(--text-2xs)', fontFamily: 'var(--font-display)' }}>
            INICIO: {new Date(activeProject.started_at || '').toLocaleDateString()}
          </span>
        </div>
      </header>

      <div style={{
        backgroundColor: 'var(--bg-surface)',
        borderRadius: 'var(--radius-xl)',
        border: '1px solid var(--border-subtle)',
        padding: 'var(--space-8)',
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--space-6)'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <h1 style={{
              fontFamily: 'var(--font-display)',
              fontSize: 'var(--text-4xl)',
              color: 'var(--color-projects)',
              margin: 0,
              letterSpacing: 'var(--tracking-tighter)'
            }}>
              {activeProject.name}
            </h1>
            <p style={{ color: 'var(--text-secondary)', marginTop: 'var(--space-2)' }}>
              {activeProject.repo_url || 'Sin repositorio remoto'}
            </p>
          </div>
          <div style={{ width: '300px' }}>
            <ProgressBar 
              value={activeProject.progress} 
              variant="projects" 
              showLabel 
              label="Progreso Total" 
              size="md" 
            />
          </div>
        </div>

        <nav style={{
          display: 'flex',
          gap: 'var(--space-6)',
          borderBottom: '1px solid var(--border-subtle)',
          paddingBottom: 'var(--space-2)',
          marginTop: 'var(--space-4)'
        }}>
          {[
            { id: 'gantt', label: '📊 Gantt' },
            { id: 'logs', label: '📝 Logs' },
            { id: 'features', label: '⚙ Features' },
            { id: 'sync', label: '🔄 Sync GitHub' }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as ProjectTab)}
              style={{
                background: 'none',
                border: 'none',
                color: activeTab === tab.id ? 'var(--color-projects)' : 'var(--text-secondary)',
                fontFamily: 'var(--font-display)',
                fontSize: 'var(--text-xs)',
                fontWeight: activeTab === tab.id ? 'var(--weight-semibold)' : 'var(--weight-medium)',
                cursor: 'pointer',
                position: 'relative',
                padding: 'var(--space-2) 0',
                transition: 'color var(--duration-fast)',
                textTransform: 'uppercase',
                letterSpacing: 'var(--tracking-widest)'
              }}
            >
              {tab.label}
              {activeTab === tab.id && (
                <div style={{
                  position: 'absolute',
                  bottom: '-2px',
                  left: 0,
                  right: 0,
                  height: '2px',
                  backgroundColor: 'var(--color-projects)',
                  borderRadius: '1px'
                }} />
              )}
            </button>
          ))}
        </nav>

        <div style={{ minHeight: '400px', marginTop: 'var(--space-4)' }}>
          {activeTab === 'features' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
              {features.map(feature => (
                <div 
                  key={feature.id}
                  style={{
                    backgroundColor: 'var(--bg-raised)',
                    borderRadius: 'var(--radius-md)',
                    padding: 'var(--space-4)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)' }}>
                    <input 
                      type="checkbox" 
                      checked={feature.status === 'done'}
                      onChange={(e) => updateFeatureStatus(feature.id, e.target.checked ? 'done' : 'pending')}
                      style={{ width: '18px', height: '18px', accentColor: 'var(--color-projects)' }}
                    />
                    <span style={{ 
                      color: feature.status === 'done' ? 'var(--text-muted)' : 'var(--text-primary)',
                      textDecoration: feature.status === 'done' ? 'line-through' : 'none'
                    }}>
                      {feature.title}
                    </span>
                  </div>
                  <Badge 
                    variant={feature.status === 'done' ? 'success' : feature.status === 'in_progress' ? 'projects' : 'default'}
                    size="sm"
                  >
                    {feature.status}
                  </Badge>
                </div>
              ))}
              {showAddFeature ? (
                <div style={{
                  marginTop: 'var(--space-4)',
                  backgroundColor: 'var(--bg-raised)',
                  border: '1px solid var(--color-projects)',
                  borderRadius: 'var(--radius-md)',
                  padding: 'var(--space-4)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 'var(--space-3)',
                }}>
                  <input
                    value={newFeatureTitle}
                    onChange={(e) => setNewFeatureTitle(e.target.value)}
                    onKeyDown={(e: KeyboardEvent<HTMLInputElement>) => { if (e.key === 'Enter') handleAddFeature() }}
                    placeholder="Nombre de la feature..."
                    autoFocus
                    style={{
                      backgroundColor: 'var(--bg-surface)',
                      border: '1px solid var(--border-default)',
                      borderRadius: 'var(--radius-md)',
                      color: 'var(--text-primary)',
                      padding: 'var(--space-3) var(--space-4)',
                      fontFamily: 'var(--font-body)',
                      fontSize: 'var(--text-sm)',
                      width: '100%',
                      outline: 'none',
                      boxSizing: 'border-box',
                    }}
                  />
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <select
                      value={newFeatureStatus}
                      onChange={(e) => setNewFeatureStatus(e.target.value as FeatureStatus)}
                      style={{
                        backgroundColor: 'var(--bg-surface)',
                        border: '1px solid var(--border-default)',
                        borderRadius: 'var(--radius-md)',
                        color: 'var(--text-primary)',
                        padding: 'var(--space-2) var(--space-3)',
                        fontFamily: 'var(--font-display)',
                        fontSize: '11px',
                        cursor: 'pointer',
                      }}
                    >
                      <option value="pending">Pendiente</option>
                      <option value="in_progress">En progreso</option>
                      <option value="done">Listo</option>
                    </select>
                    <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
                      <button
                        onClick={() => { setShowAddFeature(false); setNewFeatureTitle('') }}
                        style={{ background: 'none', border: 'none', color: 'var(--text-muted)', fontFamily: 'var(--font-display)', fontSize: '11px', cursor: 'pointer' }}
                      >CANCELAR</button>
                      <button
                        onClick={handleAddFeature}
                        disabled={isAddingFeature || !newFeatureTitle.trim()}
                        style={{
                          backgroundColor: 'var(--color-projects)',
                          border: 'none',
                          borderRadius: 'var(--radius-md)',
                          color: 'var(--bg-base)',
                          padding: 'var(--space-2) var(--space-4)',
                          fontFamily: 'var(--font-display)',
                          fontSize: '11px',
                          fontWeight: 'var(--weight-bold)',
                          cursor: isAddingFeature ? 'not-allowed' : 'pointer',
                          opacity: isAddingFeature ? 0.7 : 1,
                        }}
                      >{isAddingFeature ? '...' : 'GUARDAR'}</button>
                    </div>
                  </div>
                </div>
              ) : (
                <button
                  onClick={() => setShowAddFeature(true)}
                  style={{
                    marginTop: 'var(--space-4)',
                    background: 'none',
                    border: '1px dashed var(--border-default)',
                    color: 'var(--text-muted)',
                    padding: 'var(--space-3)',
                    borderRadius: 'var(--radius-md)',
                    fontFamily: 'var(--font-display)',
                    fontSize: 'var(--text-xs)',
                    cursor: 'pointer',
                    width: '100%',
                    transition: 'all var(--duration-fast)',
                  }}
                  onMouseOver={(e) => { e.currentTarget.style.borderColor = 'var(--color-projects)'; e.currentTarget.style.color = 'var(--color-projects)' }}
                  onMouseOut={(e) => { e.currentTarget.style.borderColor = 'var(--border-default)'; e.currentTarget.style.color = 'var(--text-muted)' }}
                >
                  + AGREGAR FEATURE
                </button>
              )}
            </div>
          )}

          {activeTab === 'logs' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
                <label style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-xs)', color: 'var(--text-muted)' }}>
                  NUEVA SESIÓN DE TRABAJO
                </label>
                <textarea 
                  value={sessionNotes}
                  onChange={(e) => setSessionNotes(e.target.value)}
                  placeholder="¿En qué trabajaste hoy?"
                  style={{
                    backgroundColor: 'var(--bg-raised)',
                    border: '1px solid var(--border-default)',
                    borderRadius: 'var(--radius-md)',
                    color: 'var(--text-primary)',
                    padding: 'var(--space-4)',
                    fontFamily: 'var(--font-body)',
                    minHeight: '120px',
                    resize: 'vertical'
                  }}
                />
                <button 
                  onClick={handleLogSession}
                  style={{
                    backgroundColor: 'var(--color-projects)',
                    border: 'none',
                    borderRadius: 'var(--radius-md)',
                    color: 'var(--bg-base)',
                    padding: 'var(--space-3)',
                    fontFamily: 'var(--font-display)',
                    fontWeight: 'var(--weight-bold)',
                    cursor: 'pointer'
                  }}
                >
                  GUARDAR SESIÓN EN OBSIDIAN
                </button>
              </div>
              <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', textAlign: 'center' }}>
                Los logs se guardan sincronizados en ~/BovedaCortana/Projects/{activeProject.name}.md
              </p>
            </div>
          )}

          {activeTab === 'sync' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
              <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-sm)', color: 'var(--text-primary)' }}>
                  Últimos commits local (git log)
                </h3>
                <button onClick={loadGitLogs} style={{ background: 'none', border: 'none', color: 'var(--color-projects)', cursor: 'pointer', fontSize: '10px' }}>
                  🔄 REFRESCAR
                </button>
              </header>

              {isLoadingLogs ? (
                <p style={{ color: 'var(--text-muted)', textAlign: 'center' }}>Cargando log de git...</p>
              ) : gitLogs.length === 0 ? (
                <p style={{ color: 'var(--text-muted)', textAlign: 'center' }}>No se encontraron commits o ruta no válida.</p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                  {gitLogs.map((log, i) => (
                    <div 
                      key={i} 
                      onClick={() => setSessionNotes(prev => prev + (prev ? '\n' : '') + log)}
                      style={{
                        fontFamily: 'var(--font-display)',
                        fontSize: 'var(--text-xs)',
                        padding: 'var(--space-2) var(--space-4)',
                        backgroundColor: 'rgba(79, 142, 247, 0.05)',
                        border: '1px solid transparent',
                        borderRadius: 'var(--radius-sm)',
                        cursor: 'pointer',
                        color: 'var(--text-secondary)'
                      }}
                      onMouseOver={(e) => {
                        e.currentTarget.style.borderColor = 'var(--color-projects)'
                        e.currentTarget.style.color = 'var(--text-primary)'
                      }}
                      onMouseOut={(e) => {
                        e.currentTarget.style.borderColor = 'transparent'
                        e.currentTarget.style.color = 'var(--text-secondary)'
                      }}
                    >
                      {log}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'gantt' && (
            <div style={{ 
              display: 'flex', 
              flexDirection: 'column', 
              alignItems: 'center', 
              justifyContent: 'center', 
              height: '300px',
              color: 'var(--text-muted)'
            }}>
              <span style={{ fontSize: '40px' }}>📊</span>
              <p>Diagrama de Gantt — Visualización cronológica en construcción</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
