// src/components/GuideModal.jsx
import React, { useEffect } from 'react';
import { X, Sparkles, ChevronRight, ChevronLeft, Check } from 'lucide-react';
import { TEAL, TEAL_DARK, TEAL_BG, shadowXl, mono } from '../styles/theme';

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
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (!isOpen) return;
      if (e.key === "Escape") onClose?.();
      if (e.key === "ArrowRight") onNext?.();
      if (e.key === "ArrowLeft" && onPrevious) onPrevious?.();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose, onNext, onPrevious]);

  if (!isOpen) return null;

  const isMobile = typeof window !== "undefined" && window.innerWidth <= 640;

  // Spotlight ring around target
  const overlayStyle = targetRect && !isMobile
    ? {
        position: 'fixed',
        top: Math.max(8, targetRect.top - 6),
        left: Math.max(8, targetRect.left - 6),
        width: targetRect.width + 12,
        height: targetRect.height + 12,
        borderRadius: 14,
        border: '2px solid #0D9488',
        boxShadow: '0 0 0 9999px rgba(15, 23, 42, 0.6)',
        pointerEvents: 'none',
        zIndex: 45,
        transition: 'all 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
      }
    : {
        position: 'fixed',
        inset: 0,
        background: 'rgba(15, 23, 42, 0.6)',
        zIndex: 45,
      };

  const modalStyle = isMobile
    ? {
        position: 'fixed',
        bottom: 16,
        left: 14,
        right: 14,
        background: '#FFFFFF',
        borderRadius: 18,
        boxShadow: '0 20px 45px -10px rgba(15, 23, 42, 0.4), 0 0 0 1px rgba(15, 23, 42, 0.08)',
        padding: 18,
        zIndex: 50,
      }
    : {
        position: 'fixed',
        top: variant === 'tour' ? (targetRect ? Math.min(window.innerHeight - 280, Math.max(16, targetRect.bottom + 12)) : 24) : 24,
        left: variant === 'tour' ? (targetRect ? Math.min(window.innerWidth - 360, Math.max(16, targetRect.left)) : 24) : 24,
        width: 350,
        maxWidth: 'calc(100vw - 32px)',
        background: '#FFFFFF',
        borderRadius: 18,
        boxShadow: '0 20px 45px -10px rgba(15, 23, 42, 0.3), 0 0 0 1px rgba(15, 23, 42, 0.08)',
        padding: 20,
        zIndex: 50,
      };

  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 50 }}>
      <div style={overlayStyle} onClick={onClose} />

      <div className="animate-fade-in" style={modalStyle}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 11, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: TEAL_DARK, background: TEAL_BG, padding: '3px 8px', borderRadius: 6 }}>
            <Sparkles size={12} />
            {variant === 'tour' ? `Step ${stepIndex} of ${totalSteps}` : 'Quick guide'}
          </div>
          <button
            onClick={variant === 'tour' ? onSkip : onClose}
            style={{ color: '#64748B', fontSize: 12, fontWeight: 600, background: 'none', border: 'none', cursor: 'pointer', padding: 4 }}
          >
            {variant === 'tour' ? 'Skip Tour' : 'Close'}
          </button>
        </div>

        <h3 style={{ margin: '8px 0 6px', fontSize: 16, fontWeight: 700, color: '#0F172A' }}>{title}</h3>
        <p style={{ margin: 0, fontSize: 13.5, lineHeight: 1.55, color: '#475569' }}>{description}</p>

        {bullets.length > 0 && (
          <ul style={{ margin: '10px 0 0', paddingLeft: 18, color: '#475569', fontSize: 12.5, lineHeight: 1.6 }}>
            {bullets.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        )}

        {variant === 'tour' && (
          <div style={{ marginTop: 16, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
            <button
              onClick={onPrevious}
              disabled={stepIndex === 1}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4,
                padding: '7px 12px',
                borderRadius: 8,
                border: '1px solid #CBD5E1',
                background: '#FFFFFF',
                color: stepIndex === 1 ? '#94A3B8' : '#0F172A',
                fontWeight: 600,
                fontSize: 12.5,
                cursor: stepIndex === 1 ? 'not-allowed' : 'pointer'
              }}
            >
              <ChevronLeft size={14} /> Back
            </button>

            <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
              {Array.from({ length: totalSteps }).map((_, index) => (
                <div
                  key={index}
                  style={{
                    width: index + 1 === stepIndex ? 16 : 6,
                    height: 6,
                    borderRadius: 3,
                    background: index + 1 === stepIndex ? TEAL : '#CBD5E1',
                    transition: 'all 0.2s ease'
                  }}
                />
              ))}
            </div>

            <button
              onClick={onNext}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4,
                padding: '7px 14px',
                borderRadius: 8,
                background: TEAL,
                color: '#FFFFFF',
                fontWeight: 600,
                fontSize: 12.5,
                border: 'none',
                cursor: 'pointer',
                boxShadow: '0 2px 4px rgba(13, 148, 136, 0.25)'
              }}
            >
              {stepIndex === totalSteps ? (
                <>Finish <Check size={14} /></>
              ) : (
                <>Next <ChevronRight size={14} /></>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}