import { useState, useRef } from 'react'
import { invoke } from '@tauri-apps/api/core'
import { useDietStore } from '../../store/diet.store'

function todayStr(): string {
  return new Date().toISOString().split('T')[0]
}

const API = 'https://diet-z4vm.onrender.com'

type UploadState = 'idle' | 'uploading' | 'success' | 'error'

export function UploadPDF() {
  const [state, setState] = useState<UploadState>('idle')
  const [message, setMessage] = useState<string | null>(null)
  const [isDragging, setIsDragging] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const { fetchAll } = useDietStore()

  const upload = async (files: FileList) => {
    const pdfs = Array.from(files).filter(f => f.name.endsWith('.pdf'))
    if (pdfs.length === 0) {
      setMessage('Solo se aceptan archivos PDF.')
      setState('error')
      return
    }

    setState('uploading')
    setMessage(null)

    const form = new FormData()
    pdfs.forEach(f => form.append('pdfs', f))

    try {
      const res = await fetch(`${API}/api/upload-pdf`, { method: 'POST', body: form })
      const data = await res.json()

      if (!res.ok) throw new Error(data.error ?? 'Error del servidor')

      const count = data.templates_created ?? pdfs.length
      setMessage(`${count} plantilla${count !== 1 ? 's' : ''} creada${count !== 1 ? 's' : ''} correctamente.`)
      setState('success')
      await fetchAll()
      invoke('write_diet_event', {
        date: todayStr(),
        template: pdfs.map(f => f.name).join(', '),
        action: `PDF subido — ${count} plantilla${count !== 1 ? 's' : ''} creada${count !== 1 ? 's' : ''}`,
      }).catch(() => {})
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Error al subir el PDF')
      setState('error')
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.length) upload(e.target.files)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    if (e.dataTransfer.files?.length) upload(e.dataTransfer.files)
  }

  const reset = () => {
    setState('idle')
    setMessage(null)
    if (inputRef.current) inputRef.current.value = ''
  }

  const busy = state === 'uploading'

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)', maxWidth: '560px', margin: '0 auto' }}>
      <header style={{ textAlign: 'center' }}>
        <h2 style={{
          fontFamily: 'var(--font-display)', fontSize: 'var(--text-xl)',
          color: 'var(--text-primary)', margin: 0,
        }}>
          Subir Plan Alimenticio
        </h2>
        <p style={{ color: 'var(--text-muted)', fontSize: 'var(--text-sm)', marginTop: '4px' }}>
          El backend de Dieta parsea el PDF y crea la plantilla automáticamente.
        </p>
      </header>

      {/* Drop zone */}
      <div
        onDragOver={(e) => { e.preventDefault(); if (!busy) setIsDragging(true) }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        onClick={() => !busy && inputRef.current?.click()}
        style={{
          border: `2px dashed ${isDragging ? 'var(--color-diet)' : 'var(--border-subtle)'}`,
          borderRadius: 'var(--radius-xl)',
          padding: 'var(--space-12)',
          display: 'flex', flexDirection: 'column', alignItems: 'center',
          justifyContent: 'center', gap: 'var(--space-4)',
          backgroundColor: isDragging ? 'rgba(62,207,142,0.04)' : 'var(--bg-surface)',
          cursor: busy ? 'default' : 'pointer',
          transition: 'all var(--duration-normal)',
          textAlign: 'center',
        }}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".pdf"
          multiple
          onChange={handleChange}
          disabled={busy}
          style={{ display: 'none' }}
        />

        {state === 'uploading' && (
          <>
            <div style={{ fontSize: 'var(--text-4xl)' }}>⏳</div>
            <p style={{ color: 'var(--color-diet)', fontWeight: 'var(--weight-semibold)', margin: 0 }}>
              Subiendo y procesando...
            </p>
            <p style={{ color: 'var(--text-muted)', fontSize: 'var(--text-xs)', margin: 0 }}>
              El backend está parseando el PDF. Puede tomar unos segundos.
            </p>
          </>
        )}

        {state === 'success' && (
          <>
            <div style={{ fontSize: 'var(--text-4xl)' }}>✅</div>
            <p style={{ color: 'var(--color-diet)', fontWeight: 'var(--weight-semibold)', margin: 0 }}>
              {message}
            </p>
            <button
              onClick={(e) => { e.stopPropagation(); reset() }}
              style={{
                background: 'none', border: '1px solid var(--color-diet)',
                borderRadius: 'var(--radius-sm)', padding: '4px 14px',
                color: 'var(--color-diet)', fontSize: 'var(--text-xs)',
                fontFamily: 'var(--font-display)', cursor: 'pointer',
                textTransform: 'uppercase', letterSpacing: '0.05em',
              }}
            >
              Subir otro
            </button>
          </>
        )}

        {state === 'error' && (
          <>
            <div style={{ fontSize: 'var(--text-4xl)' }}>❌</div>
            <p style={{ color: 'var(--color-error)', fontWeight: 'var(--weight-semibold)', margin: 0 }}>
              {message}
            </p>
            <button
              onClick={(e) => { e.stopPropagation(); reset() }}
              style={{
                background: 'none', border: '1px solid var(--color-error)',
                borderRadius: 'var(--radius-sm)', padding: '4px 14px',
                color: 'var(--color-error)', fontSize: 'var(--text-xs)',
                fontFamily: 'var(--font-display)', cursor: 'pointer',
                textTransform: 'uppercase', letterSpacing: '0.05em',
              }}
            >
              Reintentar
            </button>
          </>
        )}

        {state === 'idle' && (
          <>
            <div style={{ fontSize: 'var(--text-4xl)' }}>📄</div>
            <p style={{ color: 'var(--text-primary)', fontWeight: 'var(--weight-semibold)', margin: 0 }}>
              Haz clic o arrastra tu PDF aquí
            </p>
            <p style={{ color: 'var(--text-muted)', fontSize: 'var(--text-xs)', margin: 0 }}>
              Puedes subir varios PDFs a la vez
            </p>
          </>
        )}
      </div>

      <div style={{
        padding: 'var(--space-4)', borderRadius: 'var(--radius-md)',
        backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border-subtle)',
        display: 'flex', flexDirection: 'column', gap: 'var(--space-2)',
      }}>
        <p style={{ margin: 0, fontSize: 'var(--text-xs)', color: 'var(--text-muted)', fontFamily: 'var(--font-display)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
          ¿Qué pasa después?
        </p>
        {[
          'El backend extrae el texto del PDF.',
          'Identifica comidas, horarios e ingredientes.',
          'Crea una nueva plantilla (A, B, C…) en rotación.',
          'Aparece automáticamente en Plantillas y Rotación.',
        ].map((step, i) => (
          <p key={i} style={{ margin: 0, fontSize: 'var(--text-xs)', color: 'var(--text-secondary)' }}>
            {i + 1}. {step}
          </p>
        ))}
      </div>
    </div>
  )
}
