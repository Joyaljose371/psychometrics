import React from 'react';

// Reusable help component that can render either:
// 1. a guided onboarding tour with a highlighted target, or
// 2. a simple context-based instruction box.
export default function GuideModal({
  isOpen,
  onClose,
  targetRect,
  title,
  description,
  stepIndex,
  totalSteps,
  onNext,
  onPrevious,
  onSkip,
  variant = 'tour',
  bullets = [],
}) {
  if (!isOpen) return null;

  // In tour mode, highlight the current UI element and dim the rest of the screen.
  const overlayStyle = targetRect
    ? {
        position: 'fixed',
        top: Math.max(8, targetRect.top - 8),
        left: Math.max(8, targetRect.left - 8),
        width: targetRect.width + 16,
        height: targetRect.height + 16,
        borderRadius: 14,
        border: '2px solid #0f766e',
        boxShadow: '0 0 0 9999px rgba(15, 23, 42, 0.65)',
        pointerEvents: 'none',
        zIndex: 40,
      }
    : {};

  return (
    // The panel can be displayed as either an overlay tour or a standard help card.
    <div className="fixed inset-0 z-50">
      {variant === 'tour' && <div style={overlayStyle} />}

      <div
        style={{
          position: 'fixed',
          top: variant === 'tour' ? (targetRect ? Math.max(16, targetRect.bottom + 14) : 24) : 24,
          left: variant === 'tour' ? (targetRect ? Math.min(window.innerWidth - 320, Math.max(16, targetRect.left)) : 24) : 24,
          width: 320,
          maxWidth: 'calc(100vw - 32px)',
          background: 'white',
          borderRadius: 16,
          boxShadow: '0 16px 50px rgba(0,0,0,0.25)',
          padding: 16,
          zIndex: 50,
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: '#0f766e' }}>
            {variant === 'tour' ? `Step ${stepIndex} of ${totalSteps}` : 'Quick guide'}
          </div>
          <button onClick={variant === 'tour' ? onSkip : onClose} style={{ color: '#64748b', fontSize: 13, fontWeight: 600 }}>
            {variant === 'tour' ? 'Skip' : 'Close'}
          </button>
        </div>

        <h3 style={{ margin: '10px 0 8px', fontSize: 18, fontWeight: 700, color: '#111827' }}>{title}</h3>
        <p style={{ margin: 0, fontSize: 14, lineHeight: 1.5, color: '#374151' }}>{description}</p>

        {bullets.length > 0 && (
          <ul style={{ margin: '10px 0 0', paddingLeft: 18, color: '#374151', fontSize: 13, lineHeight: 1.6 }}>
            {bullets.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        )}

        {variant === 'tour' && (
          <div style={{ marginTop: 14, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
            <button onClick={onPrevious} style={{ padding: '8px 12px', borderRadius: 10, border: '1px solid #d1d5db', background: 'white', color: '#111827', fontWeight: 600 }}>
              Previous
            </button>
            <button onClick={onNext} style={{ padding: '8px 12px', borderRadius: 10, background: '#0f766e', color: 'white', fontWeight: 600 }}>
              {stepIndex === totalSteps ? 'Finish' : 'Next'}
            </button>
          </div>
        )}

        {variant === 'tour' && (
          <div style={{ marginTop: 10, display: 'flex', alignItems: 'center', gap: 6 }}>
            {Array.from({ length: totalSteps }).map((_, index) => (
              <div key={index} style={{ width: 8, height: 8, borderRadius: '50%', background: index + 1 === stepIndex ? '#0f766e' : '#cbd5e1' }} />
            ))}
          </div>
        )}
      </div>

      {variant === 'tour' && !window.matchMedia('(max-width: 640px)').matches && (
        <div style={{ position: 'fixed', top: targetRect ? Math.max(16, targetRect.top - 6) : 16, left: targetRect ? Math.max(16, targetRect.right - 12) : 16, zIndex: 60 }}>
          <div style={{ width: 0, height: 0, borderLeft: '10px solid transparent', borderRight: '10px solid transparent', borderBottom: '14px solid white' }} />
        </div>
      )}
    </div>
  );
}