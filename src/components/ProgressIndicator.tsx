import React from 'react';

interface Props {
  currentStep: number;
  totalSteps: number;
}

const STEP_LABELS = ['Customer Intake', 'Readiness Scorecard', 'Agent Recommendations', 'Deployment Roadmap'];

export default function ProgressIndicator({ currentStep, totalSteps }: Props) {
  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 0,
      marginBottom: '36px',
    }}>
      {Array.from({ length: totalSteps }, (_, i) => {
        const step = i + 1;
        const isActive = step === currentStep;
        const isCompleted = step < currentStep;

        return (
          <React.Fragment key={step}>
            <div style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '7px',
              position: 'relative',
              zIndex: 1,
            }}>
              <div style={{
                width: '34px',
                height: '34px',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '13px',
                fontWeight: '600',
                fontFamily: 'DM Sans, sans-serif',
                transition: 'all 0.3s ease',
                background: isCompleted
                  ? 'var(--accent)'
                  : isActive
                    ? '#0D1B2A'
                    : '#FFFFFF',
                color: isCompleted
                  ? '#0D1B2A'
                  : isActive
                    ? '#FFFFFF'
                    : 'var(--text-muted)',
                border: isCompleted
                  ? '2px solid var(--accent)'
                  : isActive
                    ? '2px solid #0D1B2A'
                    : '2px solid var(--border)',
                boxShadow: isActive
                  ? '0 0 0 4px rgba(13, 27, 42, 0.08)'
                  : isCompleted
                    ? '0 0 0 3px rgba(78, 205, 196, 0.15)'
                    : 'none',
              }}>
                {isCompleted ? (
                  <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
                    <path d="M2 6.5L5 9.5L11 3.5" stroke="#0D1B2A" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                ) : step}
              </div>
              <span style={{
                fontSize: '11px',
                fontWeight: isActive ? '600' : '400',
                color: isActive
                  ? '#0D1B2A'
                  : isCompleted
                    ? 'var(--text-secondary)'
                    : 'var(--text-muted)',
                whiteSpace: 'nowrap',
                transition: 'color 0.3s ease',
                letterSpacing: '0.01em',
              }}>
                {STEP_LABELS[i]}
              </span>
            </div>

            {step < totalSteps && (
              <div style={{
                flex: 1,
                height: '2px',
                background: step < currentStep ? 'var(--accent)' : 'var(--border)',
                margin: '0 4px',
                marginBottom: '26px',
                transition: 'background 0.4s ease',
                minWidth: '16px',
                maxWidth: '72px',
              }} />
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
}
