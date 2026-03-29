import React from 'react';
import { AgentRecommendation } from '../utils/api';
import Spinner from './Spinner';

interface Props {
  recommendations: AgentRecommendation[] | null;
  loading: boolean;
  error: string | null;
  orgName: string;
  tier: string;
  onNext: () => void;
  onBack: () => void;
  onRetry: () => void;
}

const CATEGORY_COLORS: Record<string, string> = {
  'Care Management': '#38A169',
  'Care Delivery': '#3B82F6',
  'Clinical Operations': '#DD6B20',
};

const CATEGORY_BG: Record<string, string> = {
  'Care Management': 'rgba(56, 161, 105, 0.08)',
  'Care Delivery': 'rgba(59, 130, 246, 0.08)',
  'Clinical Operations': 'rgba(221, 107, 32, 0.08)',
};

const CATEGORY_BORDER: Record<string, string> = {
  'Care Management': 'rgba(56, 161, 105, 0.2)',
  'Care Delivery': 'rgba(59, 130, 246, 0.2)',
  'Clinical Operations': 'rgba(221, 107, 32, 0.2)',
};

const SEQUENCE_LABELS = ['Deploy First', 'Deploy Second', 'Deploy Third'];

function AgentCard({ agent, index }: { agent: AgentRecommendation; index: number }) {
  const catColor = CATEGORY_COLORS[agent.category] ?? '#38A169';
  const catBg = CATEGORY_BG[agent.category] ?? 'rgba(56, 161, 105, 0.08)';
  const catBorder = CATEGORY_BORDER[agent.category] ?? 'rgba(56, 161, 105, 0.2)';
  const isFirst = index === 0;

  return (
    <div style={{
      background: '#FFFFFF',
      border: `1px solid ${isFirst ? 'rgba(78, 205, 196, 0.4)' : 'var(--border)'}`,
      borderRadius: '12px',
      padding: '24px',
      position: 'relative',
      overflow: 'hidden',
      boxShadow: isFirst ? '0 2px 8px rgba(78, 205, 196, 0.12)' : 'var(--shadow-card)',
    }}>
      {/* Sequence badge */}
      <div style={{
        position: 'absolute',
        top: 0,
        right: 0,
        background: isFirst ? 'var(--accent)' : 'var(--bg)',
        color: isFirst ? '#0D1B2A' : 'var(--text-muted)',
        fontSize: '10px',
        fontWeight: '700',
        letterSpacing: '0.06em',
        textTransform: 'uppercase',
        padding: '5px 12px',
        borderRadius: '0 12px 0 8px',
        borderLeft: `1px solid ${isFirst ? 'transparent' : 'var(--border)'}`,
        borderBottom: `1px solid ${isFirst ? 'transparent' : 'var(--border)'}`,
      }}>
        {SEQUENCE_LABELS[index]}
      </div>

      {/* Agent header */}
      <div style={{ marginBottom: '14px', paddingRight: '100px' }}>
        <div style={{
          display: 'inline-block',
          background: catBg,
          border: `1px solid ${catBorder}`,
          borderRadius: '6px',
          padding: '3px 10px',
          fontSize: '11px',
          fontWeight: '600',
          color: catColor,
          letterSpacing: '0.04em',
          textTransform: 'uppercase',
          marginBottom: '9px',
        }}>
          {agent.category}
        </div>
        <h3 style={{
          fontFamily: 'DM Sans, sans-serif',
          fontSize: '17px',
          fontWeight: '700',
          color: 'var(--text)',
          letterSpacing: '-0.01em',
          lineHeight: '1.3',
        }}>
          {agent.name}
        </h3>
      </div>

      {/* Why this org */}
      <p style={{
        fontSize: '13px',
        color: 'var(--text-secondary)',
        lineHeight: '1.7',
        marginBottom: '18px',
        paddingBottom: '18px',
        borderBottom: '1px solid var(--border)',
      }}>
        {agent.whyThisOrg}
      </p>

      {/* Metadata */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gap: '10px',
        marginBottom: '14px',
      }}>
        <MetaItem
          label="Time to Go-Live"
          value={agent.timeToGoLive}
          icon={<ClockIcon />}
        />
        <MetaItem
          label="Primary KPI"
          value={agent.primaryKPI}
          icon={<TrendIcon />}
        />
      </div>

      {/* Clinical sensitivity */}
      <div style={{
        background: agent.clinicalSensitivity === 'HIGH'
          ? 'rgba(78, 205, 196, 0.06)'
          : 'var(--bg)',
        border: `1px solid ${agent.clinicalSensitivity === 'HIGH' ? 'rgba(78, 205, 196, 0.25)' : 'var(--border)'}`,
        borderRadius: '8px',
        padding: '10px 14px',
        display: 'flex',
        alignItems: 'flex-start',
        gap: '10px',
      }}>
        <div style={{
          background: agent.clinicalSensitivity === 'HIGH' ? 'var(--accent)' : '#E2E8F0',
          color: agent.clinicalSensitivity === 'HIGH' ? '#0D1B2A' : 'var(--text-muted)',
          fontSize: '10px',
          fontWeight: '700',
          letterSpacing: '0.06em',
          padding: '3px 8px',
          borderRadius: '4px',
          flexShrink: 0,
          marginTop: '1px',
        }}>
          {agent.clinicalSensitivity}
        </div>
        <p style={{ fontSize: '12px', color: 'var(--text-secondary)', lineHeight: '1.5' }}>
          {agent.clinicalSensitivityExplanation}
        </p>
      </div>
    </div>
  );
}

function MetaItem({ label, value, icon }: { label: string; value: string; icon: React.ReactNode }) {
  return (
    <div style={{
      background: 'var(--bg)',
      borderRadius: '8px',
      padding: '10px 12px',
      border: '1px solid var(--border)',
    }}>
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '5px',
        marginBottom: '4px',
        color: 'var(--text-muted)',
      }}>
        {icon}
        <span style={{ fontSize: '10px', fontWeight: '600', letterSpacing: '0.04em', textTransform: 'uppercase' }}>
          {label}
        </span>
      </div>
      <p style={{ fontSize: '13px', fontWeight: '500', color: 'var(--text)', lineHeight: '1.4' }}>
        {value}
      </p>
    </div>
  );
}

function ClockIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
      <circle cx="6" cy="6" r="5" stroke="currentColor" strokeWidth="1.2" />
      <path d="M6 3V6L8 7.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  );
}

function TrendIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
      <path d="M1 8.5L4 5.5L6.5 8L11 2.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function Step3AgentRecommendations({
  recommendations,
  loading,
  error,
  orgName,
  onNext,
  onBack,
  onRetry,
}: Props) {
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
          Agent Recommendations
        </h2>
        <p style={{ fontSize: '14px', color: 'var(--text-secondary)', lineHeight: '1.6' }}>
          AI-generated deployment sequence for <strong style={{ color: 'var(--text)' }}>{orgName}</strong> — ordered by strategic impact.
        </p>
      </div>

      {loading && (
        <div style={{
          background: '#FFFFFF',
          border: '1px solid var(--border)',
          borderRadius: '12px',
          boxShadow: 'var(--shadow-card)',
        }}>
          <Spinner message="Analyzing deployment profile and generating recommendations..." />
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
            Failed to generate recommendations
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

      {recommendations && !loading && (
        <>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginBottom: '24px' }}>
            {recommendations.map((agent, i) => (
              <AgentCard key={i} agent={agent} index={i} />
            ))}
          </div>

          {/* Clinician note */}
          <div style={{
            background: 'rgba(78, 205, 196, 0.06)',
            border: '1px solid rgba(78, 205, 196, 0.25)',
            borderRadius: '10px',
            padding: '14px 18px',
            display: 'flex',
            gap: '12px',
            alignItems: 'flex-start',
            marginBottom: '32px',
          }}>
            <div style={{
              width: '24px',
              height: '24px',
              borderRadius: '50%',
              background: 'rgba(78, 205, 196, 0.15)',
              border: '1px solid rgba(78, 205, 196, 0.3)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
              marginTop: '1px',
            }}>
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                <path d="M6 1L7.5 4.3L11 4.75L8.5 7.2L9.1 11L6 9.25L2.9 11L3.5 7.2L1 4.75L4.5 4.3L6 1Z"
                  stroke="var(--accent)" strokeWidth="1.1" strokeLinejoin="round" />
              </svg>
            </div>
            <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: '1.6' }}>
              <strong style={{ color: 'var(--accent)' }}>Clinician-in-the-loop, always.</strong>{' '}
              Every Thesis agent operates with expert clinicians managing edge cases, complex decisions, and the human moments that matter. The Clinical Sensitivity ratings reflect where that oversight adds the most value.
            </p>
          </div>
        </>
      )}

      {/* Navigation */}
      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
        <button onClick={onBack} style={backBtnStyle}>
          ← Back
        </button>
        <button
          onClick={onNext}
          disabled={!recommendations || loading}
          style={{
            background: recommendations && !loading ? 'var(--accent)' : '#E2E8F0',
            color: recommendations && !loading ? '#0D1B2A' : '#A0AEC0',
            border: 'none',
            borderRadius: '8px',
            padding: '11px 24px',
            fontSize: '14px',
            fontWeight: '600',
            fontFamily: 'DM Sans, sans-serif',
            cursor: recommendations && !loading ? 'pointer' : 'not-allowed',
            boxShadow: recommendations && !loading ? '0 2px 6px rgba(78, 205, 196, 0.3)' : 'none',
          }}
        >
          Build Deployment Roadmap →
        </button>
      </div>
    </div>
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
