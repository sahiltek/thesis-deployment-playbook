import React from 'react';
import { Roadmap } from '../utils/api';
import { TIER_COLORS, TIER_BG, TIER_BORDER } from '../utils/scoring';
import Spinner from './Spinner';

interface Props {
  roadmap: Roadmap | null;
  loading: boolean;
  error: string | null;
  orgName: string;
  tier: string;
  onBack: () => void;
  onRetry: () => void;
  onReset: () => void;
}

const PHASE_COLORS = ['#38A169', '#3B82F6', '#DD6B20'];
const PHASE_BG = [
  'rgba(56, 161, 105, 0.06)',
  'rgba(59, 130, 246, 0.06)',
  'rgba(221, 107, 32, 0.06)',
];
const PHASE_BORDER = [
  'rgba(56, 161, 105, 0.2)',
  'rgba(59, 130, 246, 0.2)',
  'rgba(221, 107, 32, 0.2)',
];

function PhaseCard({ phase, index }: { phase: Roadmap['phases'][0]; index: number }) {
  const color = PHASE_COLORS[index] ?? '#38A169';
  const bg = PHASE_BG[index] ?? 'rgba(56, 161, 105, 0.06)';
  const border = PHASE_BORDER[index] ?? 'rgba(56, 161, 105, 0.2)';

  return (
    <div style={{
      background: '#FFFFFF',
      border: '1px solid var(--border)',
      borderRadius: '12px',
      overflow: 'hidden',
      boxShadow: 'var(--shadow-card)',
    }}>
      {/* Phase header */}
      <div style={{
        background: bg,
        borderBottom: `1px solid ${border}`,
        padding: '14px 20px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '12px',
        flexWrap: 'wrap',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{
            width: '32px',
            height: '32px',
            borderRadius: '8px',
            background: `${color}18`,
            border: `1px solid ${border}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '14px',
            fontWeight: '700',
            color,
            fontFamily: 'DM Sans, sans-serif',
          }}>
            {index + 1}
          </div>
          <div>
            <h3 style={{
              fontFamily: 'DM Sans, sans-serif',
              fontSize: '15px',
              fontWeight: '700',
              color: 'var(--text)',
              letterSpacing: '-0.01em',
            }}>
              {phase.name}
            </h3>
            <p style={{ fontSize: '12px', color, marginTop: '2px' }}>{phase.weeks}</p>
          </div>
        </div>
        <div style={{
          background: `${color}12`,
          border: `1px solid ${border}`,
          borderRadius: '6px',
          padding: '4px 10px',
          fontSize: '11px',
          fontWeight: '600',
          color,
          letterSpacing: '0.03em',
          textTransform: 'uppercase' as const,
        }}>
          {phase.owner}
        </div>
      </div>

      {/* Milestones */}
      <div style={{ padding: '18px 20px' }}>
        <p style={{
          fontSize: '11px',
          fontWeight: '600',
          letterSpacing: '0.06em',
          textTransform: 'uppercase' as const,
          color: 'var(--text-muted)',
          marginBottom: '10px',
        }}>
          Milestones
        </p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '14px' }}>
          {phase.milestones.map((milestone, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
              <div style={{
                width: '18px',
                height: '18px',
                borderRadius: '50%',
                background: `${color}12`,
                border: `1px solid ${border}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
                marginTop: '2px',
              }}>
                <svg width="8" height="8" viewBox="0 0 8 8" fill="none">
                  <path d="M1.5 4L3 5.8L6.5 2" stroke={color} strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
              <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: '1.5' }}>
                {milestone}
              </p>
            </div>
          ))}
        </div>

        {/* Key Risk */}
        <div style={{
          background: 'rgba(221, 107, 32, 0.06)',
          border: '1px solid rgba(221, 107, 32, 0.18)',
          borderRadius: '8px',
          padding: '10px 14px',
          display: 'flex',
          alignItems: 'flex-start',
          gap: '8px',
        }}>
          <svg width="13" height="13" viewBox="0 0 13 13" fill="none" style={{ flexShrink: 0, marginTop: '2px' }}>
            <path d="M6.5 1L12.5 11.5H0.5L6.5 1Z" stroke="#DD6B20" strokeWidth="1.2" strokeLinejoin="round" />
            <path d="M6.5 5V7.5" stroke="#DD6B20" strokeWidth="1.2" strokeLinecap="round" />
            <circle cx="6.5" cy="9.5" r="0.5" fill="#DD6B20" />
          </svg>
          <div>
            <span style={{
              fontSize: '10px',
              fontWeight: '700',
              letterSpacing: '0.05em',
              textTransform: 'uppercase' as const,
              color: '#DD6B20',
              display: 'block',
              marginBottom: '2px',
            }}>
              Key Risk
            </span>
            <p style={{ fontSize: '12px', color: 'var(--text-secondary)', lineHeight: '1.5' }}>
              {phase.keyRisk}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Step4DeploymentRoadmap({
  roadmap,
  loading,
  error,
  orgName,
  tier,
  onBack,
  onRetry,
  onReset,
}: Props) {
  const tierColor = TIER_COLORS[tier] ?? '#38A169';
  const tierBg = TIER_BG[tier] ?? 'rgba(56, 161, 105, 0.06)';
  const tierBorder = TIER_BORDER[tier] ?? 'rgba(56, 161, 105, 0.2)';

  return (
    <div className="step-enter">
      <div style={{ marginBottom: '28px' }}>
        <h2 style={{
          fontFamily: 'Playfair Display, Georgia, serif',
          fontSize: '22px',
          fontWeight: '700',
          color: 'var(--text)',
          marginBottom: '6px',
          letterSpacing: '-0.01em',
        }}>
          Deployment Roadmap
        </h2>
        <p style={{ fontSize: '14px', color: 'var(--text-secondary)', lineHeight: '1.6' }}>
          Phased go-live plan tailored for <strong style={{ color: 'var(--text)' }}>{orgName}</strong>.
        </p>
      </div>

      {loading && (
        <div style={{
          background: '#FFFFFF',
          border: '1px solid var(--border)',
          borderRadius: '12px',
          boxShadow: 'var(--shadow-card)',
        }}>
          <Spinner message="Building your phased deployment roadmap..." />
        </div>
      )}

      {error && (
        <div style={{
          background: '#FFF5F5',
          border: '1px solid rgba(229, 62, 62, 0.25)',
          borderRadius: '12px',
          padding: '24px',
          textAlign: 'center',
          marginBottom: '24px',
        }}>
          <p style={{ fontSize: '14px', color: '#C53030', marginBottom: '6px', fontWeight: '600' }}>
            Failed to generate roadmap
          </p>
          <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '16px' }}>
            {error}
          </p>
          <button onClick={onRetry} style={{
            background: 'var(--accent)', color: '#0D1B2A', border: 'none',
            borderRadius: '7px', padding: '9px 20px', fontSize: '13px',
            fontWeight: '600', fontFamily: 'DM Sans, sans-serif', cursor: 'pointer',
          }}>
            Retry
          </button>
        </div>
      )}

      {roadmap && !loading && (
        <>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginBottom: '28px' }}>
            {roadmap.phases.map((phase, i) => (
              <PhaseCard key={i} phase={phase} index={i} />
            ))}
          </div>

          {/* Deployment Summary Card */}
          <div style={{
            background: '#FFFFFF',
            border: `1px solid ${tierBorder}`,
            borderRadius: '14px',
            padding: '26px',
            marginBottom: '32px',
            boxShadow: `0 2px 8px ${tierColor}15`,
          }}>
            <span style={{
              fontSize: '11px',
              fontWeight: '700',
              letterSpacing: '0.08em',
              textTransform: 'uppercase' as const,
              color: 'var(--accent)',
              display: 'block',
              marginBottom: '10px',
            }}>
              Deployment Summary
            </span>
            <h3 style={{
              fontFamily: 'Playfair Display, Georgia, serif',
              fontSize: '20px',
              fontWeight: '700',
              color: 'var(--text)',
              letterSpacing: '-0.01em',
              marginBottom: '18px',
            }}>
              {orgName}
            </h3>

            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(170px, 1fr))',
              gap: '10px',
              marginBottom: '18px',
            }}>
              <SummaryMetric label="Readiness Tier" value={tier} color={tierColor} bg={tierBg} border={tierBorder} />
              <SummaryMetric label="First Agent" value={roadmap.summary.firstAgent} color="var(--accent)" bg="rgba(78,205,196,0.06)" border="rgba(78,205,196,0.2)" />
              <SummaryMetric label="Full Deployment" value={roadmap.summary.projectedTimeline} color="#3B82F6" bg="rgba(59,130,246,0.06)" border="rgba(59,130,246,0.2)" />
            </div>

            <div style={{
              borderTop: '1px solid var(--border)',
              paddingTop: '14px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
            }}>
              <div style={{
                width: '6px',
                height: '6px',
                borderRadius: '50%',
                background: 'var(--accent)',
              }} />
              <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                Ready to present.{' '}
                <span style={{ color: 'var(--text-secondary)' }}>Thesis deployment team will be with you every step of the way.</span>
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '32px' }}>
            <button
              onClick={() => window.print()}
              style={{
                background: '#FFFFFF',
                border: '1px solid var(--border)',
                borderRadius: '8px',
                padding: '10px 20px',
                fontSize: '13px',
                fontWeight: '500',
                fontFamily: 'DM Sans, sans-serif',
                color: 'var(--text-secondary)',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '7px',
                boxShadow: 'var(--shadow-card)',
              }}
            >
              <PrintIcon />
              Print / Export
            </button>
          </div>
        </>
      )}

      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
        <button onClick={onBack} style={backBtnStyle}>
          ← Back
        </button>
        <button onClick={onReset} style={backBtnStyle}>
          New Deployment Plan
        </button>
      </div>
    </div>
  );
}

function SummaryMetric({ label, value, color, bg, border }: {
  label: string; value: string; color: string; bg: string; border: string;
}) {
  return (
    <div style={{
      background: bg,
      borderRadius: '10px',
      padding: '12px 14px',
      border: `1px solid ${border}`,
    }}>
      <p style={{
        fontSize: '10px',
        fontWeight: '700',
        letterSpacing: '0.06em',
        textTransform: 'uppercase' as const,
        color: 'var(--text-muted)',
        marginBottom: '5px',
      }}>
        {label}
      </p>
      <p style={{ fontSize: '13px', fontWeight: '600', color, lineHeight: '1.3' }}>
        {value}
      </p>
    </div>
  );
}

function PrintIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
      <rect x="2" y="1" width="9" height="7" rx="1" stroke="currentColor" strokeWidth="1.2" />
      <path d="M2 5.5H11V12H2V5.5Z" stroke="currentColor" strokeWidth="1.2" />
      <path d="M4 8.5H9" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
      <path d="M4 10H7" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  );
}

const backBtnStyle: React.CSSProperties = {
  background: 'transparent',
  border: '1px solid var(--border)',
  borderRadius: '8px',
  padding: '11px 22px',
  fontSize: '14px',
  fontWeight: '500',
  fontFamily: 'DM Sans, sans-serif',
  color: 'var(--text-secondary)',
  cursor: 'pointer',
};
