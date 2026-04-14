import React, { useState } from 'react'
import { invoke } from '@tauri-apps/api/core'
import { useDietStore } from '../../store/diet.store'
import * as pdfjsLib from 'pdfjs-dist'

// Set worker source
pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`

export function UploadPDF() {
  const [isUploading, setIsUploading] = useState(false)
  const [progress, setProgress] = useState(0)
  const [error, setError] = useState<string | null>(null)
  const { saveTemplate } = useDietStore()

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setIsUploading(true)
    setProgress(10)
    setError(null)

    try {
      const arrayBuffer = await file.arrayBuffer()
      const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise
      let fullText = ''

      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i)
        const textContent = await page.getTextContent()
        const pageText = textContent.items.map((item: any) => item.str).join(' ')
        fullText += pageText + '\n'
        setProgress(10 + (i / pdf.numPages) * 30)
      }

      setProgress(50)
      
      // Call Tauri command to parse with Ollama
      const plan = await invoke<any>('parse_diet_pdf', { rawText: fullText })
      setProgress(80)

      // Save to DB
      const label = String.fromCharCode(65 + (Math.floor(Math.random() * 26))) // Random A-Z for now
      await saveTemplate(label, file.name.replace('.pdf', ''), plan)
      
      setProgress(100)
      setTimeout(() => {
        setIsUploading(false)
        setProgress(0)
      }, 1000)
    } catch (err: any) {
      console.error('Error uploading PDF:', err)
      setError(err.message || 'Error al procesar el PDF')
      setIsUploading(false)
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)', maxWidth: '600px', margin: '0 auto' }}>
      <header style={{ textAlign: 'center' }}>
        <h2 style={{ 
          fontFamily: 'var(--font-display)', 
          fontSize: 'var(--text-xl)', 
          color: 'var(--text-primary)',
          margin: 0
        }}>
          Subir Nuevo Plan PDF
        </h2>
        <p style={{ color: 'var(--text-muted)', fontSize: 'var(--text-sm)', marginTop: '4px' }}>
          Sube tu plan alimenticio en PDF y Cortana lo procesará automáticamente.
        </p>
      </header>

      <div
        style={{
          border: '2px dashed var(--border-subtle)',
          borderRadius: 'var(--radius-xl)',
          padding: 'var(--space-10)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 'var(--space-4)',
          backgroundColor: 'var(--bg-surface)',
          cursor: isUploading ? 'default' : 'pointer',
          transition: 'all var(--duration-normal)',
          position: 'relative',
        }}
        onDragOver={(e) => {
          e.preventDefault()
          if (!isUploading) e.currentTarget.style.borderColor = 'var(--color-diet)'
        }}
        onDragLeave={(e) => {
          e.preventDefault()
          e.currentTarget.style.borderColor = 'var(--border-subtle)'
        }}
      >
        <input
          type="file"
          accept=".pdf"
          onChange={handleFileChange}
          disabled={isUploading}
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            opacity: 0,
            cursor: isUploading ? 'default' : 'pointer',
          }}
        />

        <div style={{ fontSize: 'var(--text-4xl)' }}>📄</div>
        
        {isUploading ? (
          <div style={{ textAlign: 'center', width: '100%' }}>
            <p style={{ color: 'var(--text-primary)', fontSize: 'var(--text-sm)', marginBottom: 'var(--space-4)' }}>
              {progress < 50 ? 'Extrayendo texto...' : progress < 80 ? 'Cortana analizando...' : 'Guardando plan...'}
            </p>
            <div style={{ 
              width: '100%', 
              height: '4px', 
              backgroundColor: 'var(--bg-raised)', 
              borderRadius: '2px',
              overflow: 'hidden'
            }}>
              <div style={{ 
                width: `${progress}%`, 
                height: '100%', 
                backgroundColor: 'var(--color-diet)',
                transition: 'width 0.3s ease-out'
              }} />
            </div>
          </div>
        ) : (
          <>
            <p style={{ color: 'var(--text-primary)', fontWeight: 'var(--weight-semibold)', margin: 0 }}>
              Haz clic para seleccionar o arrastra un archivo
            </p>
            <p style={{ color: 'var(--text-muted)', fontSize: 'var(--text-xs)', margin: 0 }}>
              Soporta PDFs de planes alimenticios estándar.
            </p>
          </>
        )}
      </div>

      {error && (
        <div style={{ 
          padding: 'var(--space-3)', 
          backgroundColor: 'rgba(255, 71, 87, 0.1)', 
          border: '1px solid var(--color-error)', 
          borderRadius: 'var(--radius-md)',
          color: 'var(--color-error)',
          fontSize: 'var(--text-xs)',
          textAlign: 'center'
        }}>
          {error}
        </div>
      )}

      <div style={{ marginTop: 'var(--space-4)' }}>
        <h4 style={{ 
          fontFamily: 'var(--font-display)', 
          fontSize: 'var(--text-xs)', 
          color: 'var(--text-muted)',
          textTransform: 'uppercase',
          marginBottom: 'var(--space-3)'
        }}>
          ¿Qué sucede después?
        </h4>
        <ul style={{ color: 'var(--text-secondary)', fontSize: 'var(--text-xs)', paddingLeft: 'var(--space-4)', display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
          <li>PDF.js extrae el texto bruto del documento.</li>
          <li>Ollama (llama3.2:3b) identifica comidas, horarios e ingredientes.</li>
          <li>Se genera una nueva plantilla (A, B, C...) lista para usar.</li>
          <li>Puedes activar la plantilla desde la pestaña de "Plantillas".</li>
        </ul>
      </div>
    </div>
  )
}
