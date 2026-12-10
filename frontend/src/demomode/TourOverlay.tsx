// Copyright (c) 2026 TeamMind-Matrix. Licensed under GNU AGPLv3.

import { ArrowLeft, ArrowRight, Compass, Sparkles, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useDemoTour } from './demoContextStore';

interface SpotlightRect {
  top: number;
  left: number;
  width: number;
  height: number;
}

export function TourOverlay() {
  const {
    isTourActive,
    currentStep,
    currentStepIndex,
    prevStep,
    performCurrentStepAction,
    exitTour,
  } = useDemoTour();

  const [rect, setRect] = useState<SpotlightRect | null>(null);

  useEffect(() => {
    if (!isTourActive || !currentStep) {
      setRect(null);
      return;
    }

    let scrolledForStep = false;

    const measure = () => {
      const el = document.querySelector<HTMLElement>(currentStep.targetSelector);
      if (!el) {
        setRect(null);
        return;
      }

      if (!scrolledForStep) {
        scrolledForStep = true;
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }

      const box = el.getBoundingClientRect();
      const pad = 8;
      setRect({
        top: Math.max(8, box.top - pad),
        left: Math.max(8, box.left - pad),
        width: Math.min(window.innerWidth - 16, box.width + pad * 2),
        height: box.height + pad * 2,
      });
    };

    measure();
    const timer = window.setInterval(measure, 180);
    window.addEventListener('resize', measure);
    window.addEventListener('scroll', measure, true);

    return () => {
      window.clearInterval(timer);
      window.removeEventListener('resize', measure);
      window.removeEventListener('scroll', measure, true);
    };
  }, [isTourActive, currentStep]);

  if (!isTourActive || !currentStep) return null;

  const cardWidth = Math.min(390, window.innerWidth - 32);
  let cardTop = window.innerHeight - 270;
  let cardLeft = Math.max(16, window.innerWidth - cardWidth - 24);

  if (rect) {
    const spaceBelow = window.innerHeight - (rect.top + rect.height);
    const spaceAbove = rect.top;

    if (spaceBelow >= 250) {
      cardTop = rect.top + rect.height + 14;
      cardLeft = Math.min(
        Math.max(16, rect.left),
        window.innerWidth - cardWidth - 16
      );
    } else if (spaceAbove >= 250) {
      cardTop = Math.max(16, rect.top - 246);
      cardLeft = Math.min(
        Math.max(16, rect.left),
        window.innerWidth - cardWidth - 16
      );
    } else {
      cardTop = Math.max(16, window.innerHeight - 255);
      cardLeft = Math.max(16, window.innerWidth - cardWidth - 20);
    }
  }

  return (
    <>
      {rect ? (
        <div
          aria-hidden="true"
          style={{
            position: 'fixed',
            top: rect.top,
            left: rect.left,
            width: rect.width,
            height: rect.height,
            borderRadius: 'var(--radius-md)',
            border: '2px solid var(--primary)',
            boxShadow:
              '0 0 0 9999px rgba(9, 11, 16, 0.58), 0 0 0 5px var(--focus-ring)',
            pointerEvents: 'none',
            zIndex: 120,
            transition: 'all 220ms var(--ease-out)',
          }}
        />
      ) : null}

      <aside
        role="dialog"
        aria-label={`Guided tour step ${currentStep.stepNumber} of ${currentStep.totalSteps}`}
        style={{
          position: 'fixed',
          top: cardTop,
          left: cardLeft,
          width: cardWidth,
          background: 'var(--bg-elevated)',
          border: '1px solid var(--primary-soft-border)',
          borderRadius: 'var(--radius-lg)',
          padding: '18px 20px',
          boxShadow: 'var(--shadow-lg)',
          zIndex: 130,
          display: 'flex',
          flexDirection: 'column',
          gap: 12,
          transition: 'top 220ms var(--ease-out), left 220ms var(--ease-out)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
          <span className="badge badge-primary">
            <Compass size={12} /> STEP {currentStep.stepNumber} / {currentStep.totalSteps}
          </span>
          <button
            type="button"
            className="btn btn-ghost btn-icon btn-xs"
            onClick={() => exitTour(true)}
            title="Exit guided tour"
            aria-label="Exit guided tour"
          >
            <X size={14} />
          </button>
        </div>

        <div style={{ display: 'flex', gap: 4 }}>
          {Array.from({ length: currentStep.totalSteps }).map((_, i) => (
            <div
              key={i}
              style={{
                flex: 1,
                height: 3,
                borderRadius: 999,
                background: i <= currentStepIndex ? 'var(--primary)' : 'var(--border-strong)',
                transition: 'background 180ms ease',
              }}
            />
          ))}
        </div>

        <div>
          <h3 style={{ fontSize: '1rem', fontWeight: 700, letterSpacing: '-0.01em' }}>
            {currentStep.title}
          </h3>
          <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', marginTop: 4 }}>
            {currentStep.body}
          </p>
        </div>

        <div
          style={{
            padding: '8px 10px',
            borderRadius: 'var(--radius-sm)',
            background: 'var(--primary-soft)',
            border: '1px solid var(--primary-soft-border)',
            fontSize: '0.8rem',
            color: 'var(--text-primary)',
            display: 'flex',
            alignItems: 'center',
            gap: 7,
          }}
        >
          <Sparkles size={14} style={{ color: 'var(--primary)', flexShrink: 0 }} />
          <span>{currentStep.hint}</span>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 8,
            paddingTop: 4,
          }}
        >
          <button
            type="button"
            className="btn btn-ghost btn-xs"
            onClick={() => exitTour(true)}
          >
            Exit Tour
          </button>

          <div style={{ display: 'flex', gap: 6 }}>
            {currentStepIndex > 0 ? (
              <button type="button" className="btn btn-xs" onClick={prevStep}>
                <ArrowLeft size={12} /> Back
              </button>
            ) : null}
            <button
              type="button"
              className="btn btn-primary btn-xs"
              onClick={performCurrentStepAction}
            >
              {currentStep.actionLabel ?? 'Next'} <ArrowRight size={12} />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}