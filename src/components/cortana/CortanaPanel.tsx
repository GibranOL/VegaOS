import React, { useState, useRef, useEffect } from 'react'
import { useCortanaStore } from '../../store/cortana.store'
import { QuickAddEvents } from './QuickAddEvents'
import type { QuickEventRow } from './QuickAddEvents'

export function CortanaPanel() {
  const { messages, isThinking, sendMessage, addEventsDirectly, clearHistory } = useCortanaStore()
  const [input, setInput] = useState('')
  const [showQuickAdd, setShowQuickAdd] = useState(false)
  const scrollRef = useRef<HTMLDivElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages, isThinking])

  // Auto-expand textarea height
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 150)}px`
    }
  }, [input])

  const handleSend = async () => {
    if (!input.trim() || isThinking) return
    const text = input
    setInput('')
    await sendMessage(text)
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const handleQuickAddSubmit = async (rows: QuickEventRow[]) => {
    setShowQuickAdd(false)
    await addEventsDirectly(rows)
  }

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      height: '100%',
      backgroundColor: 'var(--bg-surface)',
    }}>
      <header style={{
        padding: 'var(--space-4)',
        borderBottom: '1px solid var(--border-subtle)',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: 'var(--bg-raised)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
          <div style={{
            width: '8px',
            height: '8px',
            borderRadius: '50%',
            backgroundColor: 'var(--color-cortana)',
            boxShadow: 'var(--glow-cortana)'
          }} />
          <span style={{ 
            fontFamily: 'var(--font-display)', 
            fontSize: 'var(--text-xs)', 
            color: 'var(--text-primary)',
            letterSpacing: 'var(--tracking-widest)'
          }}>
            CORTANA V1.1
          </span>
        </div>
        <button 
          onClick={clearHistory}
          style={{
            background: 'none',
            border: 'none',
            color: 'var(--text-muted)',
            fontSize: '10px',
            cursor: 'pointer',
            fontFamily: 'var(--font-display)'
          }}
        >
          LIMPIAR
        </button>
      </header>

      <div 
        ref={scrollRef}
        style={{
          flex: 1,
          overflowY: 'auto',
          padding: 'var(--space-4)',
          display: 'flex',
          flexDirection: 'column',
          gap: 'var(--space-4)'
        }}
      >
        {messages.map((msg, i) => (
          <div 
            key={i}
            style={{
              alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start',
              maxWidth: '85%',
              padding: 'var(--space-3) var(--space-4)',
              borderRadius: 'var(--radius-lg)',
              backgroundColor: msg.role === 'user' ? 'var(--bg-raised)' : 'rgba(0, 212, 255, 0.05)',
              border: `1px solid ${msg.role === 'user' ? 'var(--border-subtle)' : 'rgba(0, 212, 255, 0.2)'}`,
              color: msg.role === 'user' ? 'var(--text-secondary)' : 'var(--text-primary)',
              fontSize: 'var(--text-sm)',
              lineHeight: '1.5',
              position: 'relative'
            }}
          >
            {msg.content}
          </div>
        ))}
        {isThinking && (
          <div style={{
            alignSelf: 'flex-start',
            padding: 'var(--space-2) var(--space-4)',
            color: 'var(--color-cortana)',
            fontSize: 'var(--text-xs)',
            fontStyle: 'italic'
          }}>
            Cortana está pensando...
          </div>
        )}
      </div>

      {/* QuickAdd form — slides in above input */}
      {showQuickAdd && (
        <div style={{ padding: 'var(--space-3)', borderTop: '1px solid var(--border-subtle)' }}>
          <QuickAddEvents
            onSubmit={handleQuickAddSubmit}
            onClose={() => setShowQuickAdd(false)}
            disabled={isThinking}
          />
        </div>
      )}

      {/* Input area */}
      <div style={{
        padding: 'var(--space-4)',
        borderTop: '1px solid var(--border-subtle)',
        backgroundColor: 'var(--bg-raised)',
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--space-2)',
      }}>
        {/* Quick action button */}
        <button
          onClick={() => setShowQuickAdd(!showQuickAdd)}
          style={{
            alignSelf: 'flex-start',
            background: showQuickAdd ? 'rgba(0, 212, 255, 0.12)' : 'none',
            border: '1px solid rgba(0, 212, 255, 0.25)',
            borderRadius: 'var(--radius-full)',
            color: 'var(--color-cortana)',
            fontFamily: 'var(--font-display)',
            fontSize: 'var(--text-2xs)',
            padding: 'var(--space-1) var(--space-3)',
            cursor: 'pointer',
            letterSpacing: 'var(--tracking-wide)',
            transition: 'background 150ms, border-color 150ms',
          }}
        >
          📅 Añadir evento
        </button>

        {/* Text input + send */}
        <div style={{
          display: 'flex',
          alignItems: 'flex-end',
          gap: 'var(--space-2)',
          backgroundColor: 'var(--bg-base)',
          borderRadius: 'var(--radius-md)',
          padding: 'var(--space-2)',
          border: '1px solid var(--border-default)'
        }}>
          <textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Escribe un mensaje..."
            rows={1}
            style={{
              flex: 1,
              background: 'none',
              border: 'none',
              color: 'var(--text-primary)',
              fontFamily: 'var(--font-body)',
              fontSize: 'var(--text-sm)',
              outline: 'none',
              padding: 'var(--space-1) var(--space-2)',
              resize: 'none',
              maxHeight: '150px',
              overflowY: 'auto',
              lineHeight: '1.4'
            }}
          />
          <button
            onClick={handleSend}
            disabled={isThinking}
            style={{
              backgroundColor: 'var(--color-cortana)',
              color: 'var(--bg-base)',
              border: 'none',
              borderRadius: 'var(--radius-sm)',
              padding: 'var(--space-1-5) var(--space-3)',
              cursor: 'pointer',
              fontSize: 'var(--text-xs)',
              fontWeight: 'var(--weight-bold)',
              marginBottom: '2px'
            }}
          >
            ENVIAR
          </button>
        </div>
      </div>
    </div>
  )
}
