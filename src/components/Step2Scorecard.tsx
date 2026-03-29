import React, { useEffect, useState } from 'react';
import { Scores, TIER_COLORS, TIER_BG, TIER_BORDER } from '../utils/scoring';
import Tooltip from './Tooltip';

interface Props {
  scores: Scores;
  orgName: string;
  onNext: () => void;
  onBack: () => void;
}

interface DimensionBarProps {
  label: string;
  score: number;
  description: string;
  tooltip?: string;
  delay?: number;
  color?: string;
}

function DimensionBar({ label, score, description, tooltip, delay = 0, color }: DimensionBarProps) {
  const [animated, setAnimated] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setAnimated(true), delay);
    return () => clearTimeout(t);
  }, [delay]);

  const barColor = color || (score >= 70 ? '#38A169' : score >= 50 ? '#DD6B20' : '#E53E3E');

  return (
    <div style={{
      background: '#FFFFFF',
      border: '1px solid var(--border)',
      borderRadius: '10px',
      padding: '18px 20px',
      boxShadow: 'var(--shadow-card)',
    }}>
      <div style={{
        display: 'flex',
        alignItems: 'flex-start',
        justifyContent: 'space-between',
        marginBottom: '12px',
        gap: '12px',
      }}>
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '7px', marginBottom: '4px' }}>
            <span style={{ fontSize: '14px', fontWeight: '600', color: 'var(--text)' }}>
              {label}
            </span>
            {tooltip && (
              <Tooltip content={tooltip}>
                <InfoIcon />
              </Tooltip>
            )}
          </div>
          <p style={{ fontSize: '12px', color: 'var(--text-muted)', lineHeight: '1.5' }}>
            {description}
          </p>
        </div>
        <div style={{
          fontSize: '18px',
          fontWeight: '600',
          fontFamily: 'DM Sans, sans-serif',
          color: barColor,
          lineHeight: 1,
          letterSpacing: '-0.01em',
          minWidth: '32px',
          textAlign: 'right',
        }}>
          {animated ? score : 0}
        </div>
      </div>

      <div style={{
        height: '6px',
        background: 'var(--bg)',
        borderRadius: '3px',
        overflow: 'hidden',
      }}>
        <div style={{
          height: '100%',
          width: animated ? `${score}%` : '0%',
          background: barColor,
          borderRadius: '3px',
          transition: 'width 1s cubic-bezier(0.16, 1, 0.3, 1)',
        }} />
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '6px' }}>
        <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>0</span>
        <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>100</span>
      </div>
    </div>
  );
}

function InfoIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" style={{ color: '#CBD5E0', flexShrink: 0 }}>
      <circle cx="7" cy="7" r="6" stroke="currentColor" strokeWidth="1.2" />
      <path d="M7 6.5V10" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
      <circle cx="7" cy="4.5" r="0.6" fill="currentColor" />
    </svg>
  );
}

export default function Step2Scorecard({ scores, orgName, onNext, onBack }: Props) {
  const tierColor = TIER_COLORS[scores.tier];
  const tierBg = TIER_BG[scores.tier];
  const tierBorder = TIER_BORDER[scores.tier];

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
          Deployment Readiness Scorecard
        </h2>
        <p style={{ fontSize: '14px', color: 'var(--text-secondary)', lineHeight: '1.6' }}>
          Evaluating <strong style={{ color: 'var(--text)' }}>{orgName}</strong> across four deployment dimensions.
        </p>
      </div>

      {/* Tier badge */}
      <div style={{
        background: tierBg,
        border: `1px solid ${tierBorder}`,
        borderRadius: '12px',
        padding: '20px 24px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: '20px',
        gap: '16px',
        flexWrap: 'wrap',
        boxShadow: 'var(--shadow-card)',
      }}>
        <div>
          <p style={{
            fontSize: '11px',
            fontWeight: '600',
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
            color: 'var(--text-muted)',
            marginBottom: '6px',
          }}>
            Overall Readiness Tier
          </p>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{
              width: '10px',
              height: '10px',
              borderRadius: '50%',
              background: tierColor,
            }} />
            <span style={{
              fontSize: '20px',
              fontWeight: '600',
              fontFamily: 'DM Sans, sans-serif',
              color: tierColor,
              letterSpacing: '-0.01em',
            }}>
              {scores.tier}
            </span>
          </div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <p style={{
            fontSize: '11px',
            fontWeight: '600',
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
            color: 'var(--text-muted)',
            marginBottom: '4px',
          }}>
            Average Score
          </p>
          <span style={{
            fontSize: '26px',
            fontWeight: '700',
            fontFamily: 'DM Sans, sans-serif',
            color: tierColor,
            letterSpacing: '-0.02em',
          }}>
            {scores.overall}
          </span>
          <span style={{ fontSize: '13px', color: 'var(--text-muted)', marginLeft: '2px' }}>/100</span>
        </div>
      </div>

      {/* Score dimensions */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '20px' }}>
        <DimensionBar
          label="Technical Readiness"
          score={scores.technical}
          description="EHR integration capability and organizational infrastructure alignment"
          delay={100}
        />
        <DimensionBar
          label="Operational Readiness"
          score={scores.operational}
          description="Care team capacity, process maturity, and VBC program engagement"
          delay={200}
        />
        <DimensionBar
          label="Clinical Readiness"
          score={scores.clinical}
          description="Specialty alignment, patient population complexity, and clinical program sophistication"
          delay={300}
        />
        <DimensionBar
          label="Clinical Sensitivity Index"
          score={scores.clinicalSensitivity}
          description="Degree of clinician-in-the-loop oversight required for this deployment"
          tooltip="Thesis pairs every agent with expert clinicians who handle the complexity, the edge cases, and the human moments that pure automation will never reach. A higher score means this deployment requires more active clinician oversight — not a barrier, but a signal for where Thesis's human layer delivers the most value."
          delay={400}
          color="var(--accent)"
        />
      </div>

      {/* Tier explanation */}
      <div style={{
        background: '#FFFFFF',
        border: '1px solid var(--border)',
        borderRadius: '10px',
        padding: '16px 20px',
        marginBottom: '32px',
        boxShadow: 'var(--shadow-card)',
      }}>
        <TierExplanation tier={scores.tier} scores={scores} />
      </div>

      {/* Navigation */}
      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
        <button onClick={onBack} style={backBtnStyle}>
          ← Back
        </button>
        <button onClick={onNext} style={primaryBtnStyle}>
          Generate Agent Recommendations →
        </button>
      </div>
    </div>
  );
}

function TierExplanation({ tier, scores }: { tier: Scores['tier']; scores: Scores }) {
  const explanations: Record<Scores['tier'], { icon: string; text: string }> = {
    'Ready to Deploy': {
      icon: '✓',
      text: `Strong technical infrastructure and operational foundation.${scores.technical >= 80 ? ' EHR integration pathway is well-established.' : ''} Recommend proceeding directly to agent selection and go-live planning.`,
    },
    'Deploy with Support': {
      icon: '◎',
      text: `Solid foundation with targeted gaps to address.${scores.operational < 60 ? ' Operational capacity may require staffing augmentation or workflow redesign pre-launch.' : ''} Thesis deployment team will provide hands-on support through the initial phases.`,
    },
    'Discovery Required': {
      icon: '△',
      text: 'Several foundational elements need alignment before deployment. Recommend a structured discovery engagement to define the integration approach, workflow design, and success criteria before committing to a deployment timeline.',
    },
  };

  const { icon, text } = explanations[tier];
  const color = TIER_COLORS[tier];
  const bg = TIER_BG[tier];
  const border = TIER_BORDER[tier];

  return (
    <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
      <div style={{
        width: '28px',
        height: '28px',
        borderRadius: '50%',
        background: bg,
        border: `1px solid ${border}`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: '12px',
        color,
        flexShrink: 0,
        fontWeight: '600',
      }}>
        {icon}
      </div>
      <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: '1.6', paddingTop: '2px' }}>
        {text}
      </p>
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

const primaryBtnStyle: React.CSSProperties = {
  background: 'var(--accent)',
  color: '#0D1B2A',
  border: 'none',
  borderRadius: '8px',
  padding: '11px 24px',
  fontSize: '14px',
  fontWeight: '600',
  fontFamily: 'DM Sans, sans-serif',
  cursor: 'pointer',
  boxShadow: '0 2px 6px rgba(78, 205, 196, 0.3)',
};
