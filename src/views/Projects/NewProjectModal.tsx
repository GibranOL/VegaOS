import React, { useState, KeyboardEvent } from 'react'
import { useProjectsStore, ProjectType, Priority, FeatureStatus, InitialFeature } from '../../store/projects.store'

interface NewProjectModalProps {
  onClose: () => void
}

interface DraftFeature {
  title: string
  status: FeatureStatus
  priority: Priority
}

const PROJECT_TYPE_OPTIONS: { value: ProjectType; label: string }[] = [
  { value: 'web', label: 'Web App' },
  { value: 'mobile', label: 'Mobile' },
  { value: 'desktop', label: 'Desktop' },
  { value: 'backend', label: 'Backend' },
  { value: 'api', label: 'API' },
  { value: 'library', label: 'Librería' },
  { value: 'cli', label: 'CLI Tool' },
  { value: 'research', label: 'Investigación' },
]

const PRIORITIES: { value: Priority; label: string; color: string }[] = [
  { value: 'high', label: 'Alta', color: '#f87171' },
  { value: 'medium', label: 'Media', color: '#fbbf24' },
  { value: 'low', label: 'Baja', color: '#6ee7b7' },
]

const today = new Date().toISOString().split('T')[0]

export function NewProjectModal({ onClose }: NewProjectModalProps) {
  const { addProject } = useProjectsStore()

  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [projectType, setProjectType] = useState<ProjectType>('web')
  const [priority, setPriority] = useState<Priority>('medium')
  const [startedAt, setStartedAt] = useState(today)
  const [deadline, setDeadline] = useState('')
  const [repoUrl, setRepoUrl] = useState('')
  const [repoLocalPath, setRepoLocalPath] = useState('')

  const [techInput, setTechInput] = useState('')
  const [techStack, setTechStack] = useState<string[]>([])

  const [featureInput, setFeatureInput] = useState('')
  const [features, setFeatures] = useState<DraftFeature[]>([])

  const [isSubmitting, setIsSubmitting] = useState(false)
  const [nameError, setNameError] = useState(false)

  const addTech = () => {
    const val = techInput.trim()
    if (val && !techStack.includes(val)) setTechStack(prev => [...prev, val])
    setTechInput('')
  }

  const addFeature = () => {
    const val = featureInput.trim()
    if (!val) return
    setFeatures(prev => [...prev, { title: val, status: 'pending', priority: 'medium' }])
    setFeatureInput('')
  }

  const updateFeatureStatus = (idx: number, status: FeatureStatus) =>
    setFeatures(prev => prev.map((f, i) => (i === idx ? { ...f, status } : f)))

  const handleSubmit = async () => {
    if (!name.trim()) { setNameError(true); return }
    setNameError(false)
    setIsSubmitting(true)

    const initialFeatures: InitialFeature[] = features.map(f => ({
      title: f.title,
      status: f.status,
      priority: f.priority,
    }))

    await addProject(
      {
        name: name.trim(),
        description: description.trim() || undefined,
        status: 'active',
        project_type: projectType,
        priority,
        tech_stack: techStack.length > 0 ? JSON.stringify(techStack) : undefined,
        started_at: startedAt || undefined,
        deadline: deadline || undefined,
        repo_url: repoUrl.trim() || undefined,
        repo_local_path: repoLocalPath.trim() || undefined,
      },
      initialFeatures
    )

    setIsSubmitting(false)
    onClose()
  }

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(0,0,0,0.72)',
        backdropFilter: 'blur(8px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1000,
        padding: 'var(--space-6)',
      }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose() }}
    >
      <div style={{
        backgroundColor: 'var(--bg-surface)',
        border: '1px solid var(--border-default)',
        borderRadius: 'var(--radius-xl)',
        width: '100%',
        maxWidth: '680px',
        maxHeight: '90vh',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
      }}>
        {/* Header */}
        <div style={{
          padding: 'var(--space-6) var(--space-8)',
          borderBottom: '1px solid var(--border-subtle)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexShrink: 0,
        }}>
          <div>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-xl)', color: 'var(--text-primary)', margin: 0, letterSpacing: 'var(--tracking-tight)' }}>
              Nuevo Proyecto
            </h2>
            <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', marginTop: '4px', margin: '4px 0 0' }}>
              Puedes editar todos los detalles después de crearlo.
            </p>
          </div>
          <button
            onClick={onClose}
            style={{ background: 'none', border: 'none', color: 'var(--text-muted)', fontSize: '20px', cursor: 'pointer', lineHeight: 1, padding: 'var(--space-2)' }}
          >×</button>
        </div>

        {/* Body */}
        <div style={{ overflowY: 'auto', padding: 'var(--space-8)', display: 'flex', flexDirection: 'column', gap: 'var(--space-8)' }}>

          {/* — Información básica — */}
          <Section label="Información básica">
            <Field label="Nombre del proyecto *">
              <input
                value={name}
                onChange={(e) => { setName(e.target.value); setNameError(false) }}
                placeholder="ej. CORTANA OS, Portfolio, API de pagos..."
                style={inputStyle(nameError)}
                autoFocus
              />
              {nameError && <span style={{ fontSize: '11px', color: '#f87171' }}>El nombre es requerido.</span>}
            </Field>

            <Field label="Descripción">
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="¿Qué problema resuelve? ¿Cuál es el objetivo principal? ¿Para quién es?"
                rows={3}
                style={{ ...inputStyle(), resize: 'vertical', minHeight: '80px' }}
              />
            </Field>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-4)' }}>
              <Field label="Tipo de proyecto">
                <select value={projectType} onChange={(e) => setProjectType(e.target.value as ProjectType)} style={selectStyle()}>
                  {PROJECT_TYPE_OPTIONS.map(t => (
                    <option key={t.value} value={t.value}>{t.label}</option>
                  ))}
                </select>
              </Field>

              <Field label="Prioridad">
                <div style={{ display: 'flex', gap: 'var(--space-2)', height: '40px' }}>
                  {PRIORITIES.map(p => (
                    <button
                      key={p.value}
                      onClick={() => setPriority(p.value)}
                      style={{
                        flex: 1,
                        borderRadius: 'var(--radius-md)',
                        border: `1px solid ${priority === p.value ? p.color : 'var(--border-default)'}`,
                        backgroundColor: priority === p.value ? `${p.color}22` : 'var(--bg-raised)',
                        color: priority === p.value ? p.color : 'var(--text-muted)',
                        fontFamily: 'var(--font-display)',
                        fontSize: '10px',
                        fontWeight: 'var(--weight-semibold)',
                        cursor: 'pointer',
                        textTransform: 'uppercase',
                        letterSpacing: 'var(--tracking-wider)',
                        transition: 'all var(--duration-fast)',
                      }}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </Field>
            </div>
          </Section>

          {/* — Timeline — */}
          <Section label="Timeline">
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-4)' }}>
              <Field label="Fecha de inicio">
                <input type="date" value={startedAt} onChange={(e) => setStartedAt(e.target.value)} style={inputStyle()} />
              </Field>
              <Field label="Entrega estimada">
                <input type="date" value={deadline} onChange={(e) => setDeadline(e.target.value)} style={inputStyle()} />
              </Field>
            </div>
          </Section>

          {/* — Tech stack — */}
          <Section label="Tech stack">
            {techStack.length > 0 && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-2)' }}>
                {techStack.map(tech => (
                  <span key={tech} style={{
                    backgroundColor: 'rgba(79,142,247,0.15)',
                    border: '1px solid var(--color-projects)',
                    color: 'var(--color-projects)',
                    borderRadius: '999px',
                    padding: '2px 10px',
                    fontSize: 'var(--text-xs)',
                    fontFamily: 'var(--font-display)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                  }}>
                    {tech}
                    <button
                      onClick={() => setTechStack(prev => prev.filter(t => t !== tech))}
                      style={{ background: 'none', border: 'none', color: 'inherit', cursor: 'pointer', fontSize: '10px', lineHeight: 1, padding: 0 }}
                    >×</button>
                  </span>
                ))}
              </div>
            )}
            <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
              <input
                value={techInput}
                onChange={(e) => setTechInput(e.target.value)}
                onKeyDown={(e: KeyboardEvent<HTMLInputElement>) => {
                  if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); addTech() }
                }}
                placeholder="React, Rust, TypeScript, Postgres... (Enter para agregar)"
                style={{ ...inputStyle(), flex: 1 }}
              />
              <button onClick={addTech} style={addBtnStyle()}>+ ADD</button>
            </div>
          </Section>

          {/* — Repositorio — */}
          <Section label="Repositorio" hint="opcional">
            <Field label="URL de GitHub">
              <input
                value={repoUrl}
                onChange={(e) => setRepoUrl(e.target.value)}
                placeholder="https://github.com/usuario/repo"
                style={inputStyle()}
              />
            </Field>
            <Field label="Ruta local">
              <input
                value={repoLocalPath}
                onChange={(e) => setRepoLocalPath(e.target.value)}
                placeholder="/Users/gibranol/Documents/mi-proyecto"
                style={inputStyle()}
              />
            </Field>
          </Section>

          {/* — Features iniciales — */}
          <Section label="Features del proyecto" hint="puedes agregar más después">
            {features.length > 0 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
                {features.map((f, i) => (
                  <div key={i} style={{
                    backgroundColor: 'var(--bg-raised)',
                    borderRadius: 'var(--radius-md)',
                    padding: 'var(--space-3) var(--space-4)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 'var(--space-4)',
                  }}>
                    <span style={{ flex: 1, fontSize: 'var(--text-sm)', color: 'var(--text-primary)' }}>{f.title}</span>
                    <select
                      value={f.status}
                      onChange={(e) => updateFeatureStatus(i, e.target.value as FeatureStatus)}
                      style={{ ...selectStyle(), width: 'auto', fontSize: '10px', padding: '4px 8px' }}
                    >
                      <option value="pending">Pendiente</option>
                      <option value="in_progress">En progreso</option>
                      <option value="done">Listo</option>
                    </select>
                    <button
                      onClick={() => setFeatures(prev => prev.filter((_, idx) => idx !== i))}
                      style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: '16px', lineHeight: 1, padding: 0 }}
                    >×</button>
                  </div>
                ))}
              </div>
            )}
            <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
              <input
                value={featureInput}
                onChange={(e) => setFeatureInput(e.target.value)}
                onKeyDown={(e: KeyboardEvent<HTMLInputElement>) => { if (e.key === 'Enter') { e.preventDefault(); addFeature() } }}
                placeholder="ej. Autenticación OAuth, Dashboard de métricas, Export PDF..."
                style={{ ...inputStyle(), flex: 1 }}
              />
              <button onClick={addFeature} style={addBtnStyle()}>+ ADD</button>
            </div>
          </Section>

        </div>

        {/* Footer */}
        <div style={{
          padding: 'var(--space-5) var(--space-8)',
          borderTop: '1px solid var(--border-subtle)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexShrink: 0,
        }}>
          <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontFamily: 'var(--font-display)' }}>
            {features.length > 0 && `${features.length} feature${features.length > 1 ? 's' : ''} añadida${features.length > 1 ? 's' : ''}`}
          </span>
          <div style={{ display: 'flex', gap: 'var(--space-3)' }}>
            <button
              onClick={onClose}
              style={{
                background: 'none',
                border: '1px solid var(--border-default)',
                borderRadius: 'var(--radius-md)',
                color: 'var(--text-secondary)',
                padding: 'var(--space-3) var(--space-6)',
                fontFamily: 'var(--font-display)',
                fontSize: 'var(--text-xs)',
                fontWeight: 'var(--weight-semibold)',
                cursor: 'pointer',
                letterSpacing: 'var(--tracking-wider)',
              }}
            >CANCELAR</button>
            <button
              onClick={handleSubmit}
              disabled={isSubmitting}
              style={{
                backgroundColor: 'var(--color-projects)',
                border: 'none',
                borderRadius: 'var(--radius-md)',
                color: 'var(--bg-base)',
                padding: 'var(--space-3) var(--space-8)',
                fontFamily: 'var(--font-display)',
                fontSize: 'var(--text-xs)',
                fontWeight: 'var(--weight-bold)',
                cursor: isSubmitting ? 'not-allowed' : 'pointer',
                opacity: isSubmitting ? 0.7 : 1,
                letterSpacing: 'var(--tracking-wider)',
                transition: 'opacity var(--duration-fast)',
              }}
            >
              {isSubmitting ? 'CREANDO...' : 'CREAR PROYECTO'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

// ── helpers ──────────────────────────────────────────────────────────────────

function Section({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <section style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 'var(--space-3)', paddingBottom: 'var(--space-3)', borderBottom: '1px solid var(--border-subtle)' }}>
        <span style={{ fontFamily: 'var(--font-display)', fontSize: '10px', fontWeight: 'var(--weight-semibold)', color: 'var(--color-projects)', textTransform: 'uppercase', letterSpacing: 'var(--tracking-widest)' }}>
          {label}
        </span>
        {hint && <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>{hint}</span>}
      </div>
      {children}
    </section>
  )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
      <label style={{ fontFamily: 'var(--font-display)', fontSize: '10px', fontWeight: 'var(--weight-semibold)', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 'var(--tracking-widest)' }}>
        {label}
      </label>
      {children}
    </div>
  )
}

function inputStyle(hasError = false): React.CSSProperties {
  return {
    backgroundColor: 'var(--bg-raised)',
    border: `1px solid ${hasError ? '#f87171' : 'var(--border-default)'}`,
    borderRadius: 'var(--radius-md)',
    color: 'var(--text-primary)',
    padding: 'var(--space-3) var(--space-4)',
    fontFamily: 'var(--font-body)',
    fontSize: 'var(--text-sm)',
    width: '100%',
    outline: 'none',
    boxSizing: 'border-box' as const,
  }
}

function selectStyle(): React.CSSProperties {
  return {
    backgroundColor: 'var(--bg-raised)',
    border: '1px solid var(--border-default)',
    borderRadius: 'var(--radius-md)',
    color: 'var(--text-primary)',
    padding: 'var(--space-3) var(--space-4)',
    fontFamily: 'var(--font-display)',
    fontSize: 'var(--text-xs)',
    width: '100%',
    outline: 'none',
    cursor: 'pointer',
  }
}

function addBtnStyle(): React.CSSProperties {
  return {
    backgroundColor: 'var(--bg-raised)',
    border: '1px solid var(--border-default)',
    borderRadius: 'var(--radius-md)',
    color: 'var(--color-projects)',
    padding: 'var(--space-3) var(--space-4)',
    fontFamily: 'var(--font-display)',
    fontSize: '10px',
    fontWeight: 'var(--weight-semibold)',
    cursor: 'pointer',
    letterSpacing: 'var(--tracking-wider)',
    whiteSpace: 'nowrap' as const,
  }
}
