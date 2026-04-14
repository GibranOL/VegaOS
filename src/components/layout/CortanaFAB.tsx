import React, { useState } from 'react'

/* ==========================================================================
   CortanaFAB — Floating Action Button always visible in all tabs
   Opens/closes the Cortana panel slide-in. Pulses when Cortana is thinking.
   ========================================================================== */

interface CortanaFABProps {
  isOpen: boolean
  onToggle: () => void
  isThinking?: boolean
  hasUnread?: boolean
}

export function CortanaFAB({
  isOpen,
  onToggle,
  isThinking = false,
  hasUnread = false,
}: CortanaFABProps) {
  const [hovered, setHovered] = useState(false)

  return (
    <>
      {/* Tooltip label */}
      {hovered && !isOpen && (
        <div
          aria-hidden="true"
          style={{
            position: 'fixed',
            bottom: 'calc(var(--space-6) + var(--fab-size) + var(--space-2))',
            right: 'var(--space-6)',
            backgroundColor: 'var(--bg-overlay)',
            border: '1px solid var(--border-default)',
            borderRadius: 'var(--radius-sm)',
            padding: 'var(--space-1-5) var(--space-3)',
            fontFamily: 'var(--font-display)',
            fontSize: 'var(--text-xs)',
            color: 'var(--color-cortana)',
            letterSpacing: 'var(--tracking-wide)',
            textTransform: 'uppercase',
            whiteSpace: 'nowrap',
            zIndex: 'var(--z-fab)',
            pointerEvents: 'none',
            boxShadow: 'var(--shadow-card)',
            animation: 'slide-in-up var(--duration-fast) var(--ease-out-expo) both',
          }}
        >
          CORTANA
        </div>
      )}

      {/* FAB button */}
      <button
        aria-label={isOpen ? 'Cerrar Cortana' : 'Abrir Cortana'}
        aria-expanded={isOpen}
        onClick={onToggle}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        style={{
          position: 'fixed',
          bottom: 'var(--space-6)',
          right: 'var(--space-6)',
          width: 'var(--fab-size)',
          height: 'var(--fab-size)',
          borderRadius: '50%',
          backgroundColor: isOpen ? 'var(--bg-overlay)' : 'var(--bg-raised)',
          border: `1.5px solid ${isOpen ? 'var(--color-cortana)' : 'var(--border-strong)'}`,
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 'var(--z-fab)',
          boxShadow: isOpen
            ? 'var(--glow-cortana), var(--shadow-fab)'
            : hovered
              ? 'var(--glow-cortana), var(--shadow-fab)'
              : 'var(--shadow-fab)',
          transform: hovered && !isOpen ? 'scale(1.08)' : 'scale(1)',
          transition:
            'box-shadow var(--duration-fast) var(--ease-out), ' +
            'background-color var(--duration-fast) var(--ease-out), ' +
            'border-color var(--duration-fast) var(--ease-out), ' +
            'transform var(--duration-fast) var(--ease-out)',
          animation: isThinking ? 'pulse-cortana 1.5s ease-in-out infinite' : undefined,
        }}
      >
        {/* Inner ring */}
        <span
          aria-hidden="true"
          style={{
            width: 28,
            height: 28,
            borderRadius: '50%',
            border: `1.5px solid ${isOpen ? 'rgba(0, 212, 255, 0.5)' : 'var(--border-default)'}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'border-color var(--duration-fast) var(--ease-out)',
          }}
        >
          {isOpen ? (
            /* X icon when open */
            <svg
              width="12"
              height="12"
              viewBox="0 0 12 12"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M1 1L11 11M11 1L1 11"
                stroke="var(--color-cortana)"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>
          ) : (
            /* Cortana sigil when closed */
            <span
              style={{
                width: 10,
                height: 10,
                borderRadius: '50%',
                backgroundColor: hovered ? 'var(--color-cortana)' : 'var(--text-muted)',
                boxShadow: hovered ? '0 0 6px var(--color-cortana)' : 'none',
                transition: 'background-color var(--duration-fast) var(--ease-out), box-shadow var(--duration-fast) var(--ease-out)',
              }}
            />
          )}
        </span>

        {/* Thinking indicator — outer orbit ring */}
        {isThinking && (
          <span
            aria-hidden="true"
            style={{
              position: 'absolute',
              inset: -3,
              borderRadius: '50%',
              border: '1.5px solid transparent',
              borderTopColor: 'var(--color-cortana)',
              animation: 'spin 1s linear infinite',
            }}
          />
        )}

        {/* Unread dot */}
        {hasUnread && !isOpen && (
          <span
            aria-label="Mensaje de Cortana"
            style={{
              position: 'absolute',
              top: 4,
              right: 4,
              width: 8,
              height: 8,
              borderRadius: '50%',
              backgroundColor: 'var(--color-cortana)',
              boxShadow: '0 0 6px var(--color-cortana)',
              border: '1.5px solid var(--bg-base)',
            }}
          />
        )}
      </button>

      {/* Spin keyframe — only injected once */}
      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </>
  )
}
