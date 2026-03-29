import React, { useState } from 'react';
import { FormData } from '../utils/scoring';

interface Props {
  formData: FormData;
  onChange: (data: Partial<FormData>) => void;
  onNext: () => void;
}

// ─── Pain point chip data ─────────────────────────────────────────────────────
const PAIN_CHIPS: Record<string, Record<string, string[]>> = {
  'Care Management': {
    'Physician Group': [
      'Care gap closure at scale',
      'Chronic disease follow-up',
      'Preventive screening outreach',
      'Patient no-show rates',
      'Panel size too large for staff',
    ],
    'Health System': [
      'Population health program gaps',
      'Cross-service-line care coordination',
      'High-risk patient identification',
      'Readmission reduction',
    ],
    'Health Plan Care Team': [
      'HEDIS measure performance',
      'Member outreach at scale',
      'Star rating improvement',
      'Gaps in preventive care',
    ],
  },
  'Care Delivery': {
    'Physician Group': [
      'Pre-visit prep burden',
      'Post-visit follow-up gaps',
      'Medication adherence',
      'Patient education capacity',
    ],
    'Health System': [
      'Discharge follow-up gaps',
      'Care transition coordination',
      'Specialist referral follow-through',
    ],
    'Health Plan Care Team': [
      'Member care navigation',
      'Chronic condition support programs',
      'Post-discharge engagement',
    ],
  },
  'Clinical Operations': {
    'Physician Group': [
      'Prior auth delays',
      'Referral leakage',
      'Documentation burden',
      'Scheduling inefficiency',
    ],
    'Health System': [
      'Cross-department referral coordination',
      'EHR documentation overload',
      'Staff administrative burden',
    ],
    'Health Plan Care Team': [
      'Claims-to-care gap reconciliation',
      'Provider network coordination',
      'Member services workload',
    ],
  },
};

const CATEGORY_SUBTEXTS: Record<string, string> = {
  'Care Management': 'Patient outreach, care gap closure, chronic condition management',
  'Care Delivery': 'Pre/post visit support, clinical capacity, patient education',
  'Clinical Operations': 'Referral management, prior auth, scheduling, documentation',
};

const CATEGORY_ICONS: Record<string, React.ReactNode> = {
  'Care Management': (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
      <circle cx="10" cy="8" r="3" stroke="currentColor" strokeWidth="1.5" />
      <path d="M4 17c0-3.314 2.686-6 6-6s6 2.686 6 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  ),
  'Care Delivery': (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
      <rect x="3" y="5" width="14" height="11" rx="2" stroke="currentColor" strokeWidth="1.5" />
      <path d="M7 5V4a3 3 0 016 0v1" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M7 10h6M7 13h4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  ),
  'Clinical Operations': (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
      <path d="M4 4h12v3H4V4z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M4 9h12v3H4V9z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M4 14h7v3H4v-3z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
    </svg>
  ),
};

// ─── Shared styles ────────────────────────────────────────────────────────────
const inputStyle: React.CSSProperties = {
  width: '100%',
  background: '#FFFFFF',
  border: '1px solid var(--border)',
  borderRadius: '8px',
  padding: '10px 14px',
  color: 'var(--text)',
  fontSize: '14px',
  fontFamily: 'DM Sans, sans-serif',
  outline: 'none',
  transition: 'border-color 0.15s, box-shadow 0.15s',
  appearance: 'none',
  WebkitAppearance: 'none',
};

const labelStyle: React.CSSProperties = {
  display: 'block',
  fontSize: '12px',
  fontWeight: '600',
  letterSpacing: '0.04em',
  textTransform: 'uppercase' as const,
  color: 'var(--text-secondary)',
  marginBottom: '6px',
};

function Field({ label, children, helperText }: {
  label: string;
  children: React.ReactNode;
  helperText?: string;
}) {
  return (
    <div>
      <label style={labelStyle}>{label}</label>
      {children}
      {helperText && (
        <p style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '5px' }}>
          {helperText}
        </p>
      )}
    </div>
  );
}

function SelectArrow() {
  return (
    <div style={{
      position: 'absolute',
      right: '12px',
      top: '50%',
      transform: 'translateY(-50%)',
      pointerEvents: 'none',
      color: 'var(--text-muted)',
    }}>
      <svg width="12" height="8" viewBox="0 0 12 8" fill="none">
        <path d="M1 1.5L6 6.5L11 1.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  );
}

// ─── Section wrapper ──────────────────────────────────────────────────────────
function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div style={{ marginBottom: '28px' }}>
      <p style={{
        fontSize: '11px',
        fontWeight: '700',
        letterSpacing: '0.08em',
        textTransform: 'uppercase' as const,
        color: 'var(--text-muted)',
        marginBottom: '14px',
        paddingBottom: '8px',
        borderBottom: '1px solid var(--border)',
      }}>
        {title}
      </p>
      {children}
    </div>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────
export default function Step1CustomerIntake({ formData, onChange, onNext }: Props) {
  const [focused, setFocused] = useState<string | null>(null);

  const getInputStyle = (name: string): React.CSSProperties => ({
    ...inputStyle,
    borderColor: focused === name ? 'var(--accent)' : 'var(--border)',
    boxShadow: focused === name ? '0 0 0 3px rgba(78, 205, 196, 0.12)' : 'none',
  });

  const focus = (name: string) => setFocused(name);
  const blur = () => setFocused(null);

  // Validation
  const hasSpecialty =
    formData.orgType === 'Health System' ||
    (formData.orgType === 'Health Plan Care Team' && formData.primaryPopulation) ||
    (formData.orgType === 'Physician Group' && formData.specialty &&
      (formData.specialty !== 'Other' || formData.otherSpecialty.trim()));

  const isValid =
    formData.orgName.trim() &&
    formData.orgType &&
    hasSpecialty &&
    formData.ehr &&
    formData.panelSize &&
    formData.staffing;

  const availableChips = formData.painCategory && formData.orgType
    ? (PAIN_CHIPS[formData.painCategory]?.[formData.orgType] ?? PAIN_CHIPS[formData.painCategory]?.['Physician Group'] ?? [])
    : [];

  const toggleChip = (chip: string) => {
    const current = formData.selectedPainChips;
    const updated = current.includes(chip)
      ? current.filter(c => c !== chip)
      : [...current, chip];
    onChange({ selectedPainChips: updated });
  };

  return (
    <div className="step-enter">
      {/* Page header */}
      <div style={{ marginBottom: '32px' }}>
        <h2 style={{
          fontFamily: 'Playfair Display, Georgia, serif',
          fontSize: '22px',
          fontWeight: '700',
          color: 'var(--text)',
          marginBottom: '6px',
          letterSpacing: '-0.01em',
        }}>
          Customer Intake
        </h2>
        <p style={{ fontSize: '14px', color: 'var(--text-secondary)', lineHeight: '1.6' }}>
          Capture key details to generate the deployment analysis.
        </p>
      </div>

      {/* Card wrapper */}
      <div style={{
        background: '#FFFFFF',
        border: '1px solid var(--border)',
        borderRadius: '12px',
        padding: '28px',
        boxShadow: 'var(--shadow-card)',
        marginBottom: '32px',
      }}>

        {/* ── Organization details ── */}
        <Section title="Organization">
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
            gap: '16px',
          }}>
            {/* Org Name */}
            <Field label="Organization Name">
              <input
                type="text"
                value={formData.orgName}
                placeholder="e.g. Northside Cardiology Group"
                style={getInputStyle('orgName')}
                onFocus={() => focus('orgName')}
                onBlur={blur}
                onChange={e => onChange({ orgName: e.target.value })}
              />
            </Field>

            {/* Org Type */}
            <Field label="Organization Type">
              <div style={{ position: 'relative' }}>
                <select
                  value={formData.orgType}
                  style={getInputStyle('orgType')}
                  onFocus={() => focus('orgType')}
                  onBlur={blur}
                  onChange={e => onChange({ orgType: e.target.value })}
                >
                  <option value="">Select type...</option>
                  <option value="Physician Group">Physician Group</option>
                  <option value="Health System">Health System</option>
                  <option value="Health Plan Care Team">Health Plan Care Team</option>
                </select>
                <SelectArrow />
              </div>
            </Field>

            {/* EHR / Care Management Platform */}
            <Field label={formData.orgType === 'Health Plan Care Team' ? 'Care Management Platform' : 'EHR System'}>
              <div style={{ position: 'relative' }}>
                <select
                  value={formData.ehr}
                  style={getInputStyle('ehr')}
                  onFocus={() => focus('ehr')}
                  onBlur={blur}
                  onChange={e => onChange({ ehr: e.target.value })}
                >
                  {formData.orgType === 'Health Plan Care Team' ? (
                    <>
                      <option value="">Select platform...</option>
                      <option value="Salesforce Health Cloud">Salesforce Health Cloud</option>
                      <option value="Jiva">Jiva</option>
                      <option value="HealthEdge">HealthEdge</option>
                      <option value="Icario">Icario</option>
                      <option value="Other">Other</option>
                    </>
                  ) : (
                    <>
                      <option value="">Select EHR...</option>
                      <option value="Epic">Epic</option>
                      <option value="Athena">Athena</option>
                      <option value="Cerner">Cerner</option>
                      <option value="eClinicalWorks">eClinicalWorks</option>
                      <option value="Other">Other</option>
                    </>
                  )}
                </select>
                <SelectArrow />
              </div>
            </Field>

            {/* Panel Size / Volume / Covered Lives */}
            <Field label={
              formData.orgType === 'Health System' ? 'Annual Patient Volume' :
              formData.orgType === 'Health Plan Care Team' ? 'Covered Lives' :
              'Patient Panel Size'
            }>
              <div style={{ position: 'relative' }}>
                <select
                  value={formData.panelSize}
                  style={getInputStyle('panelSize')}
                  onFocus={() => focus('panelSize')}
                  onBlur={blur}
                  onChange={e => onChange({ panelSize: e.target.value })}
                >
                  {formData.orgType === 'Health System' ? (
                    <>
                      <option value="">Select volume...</option>
                      <option value="<50k">{'< 50,000'}</option>
                      <option value="50k-250k">50,000 – 250,000</option>
                      <option value="250k-500k">250,000 – 500,000</option>
                      <option value="500k+">500,000+</option>
                    </>
                  ) : formData.orgType === 'Health Plan Care Team' ? (
                    <>
                      <option value="">Select covered lives...</option>
                      <option value="<50k">{'< 50,000'}</option>
                      <option value="50k-250k">50,000 – 250,000</option>
                      <option value="250k-1M">250,000 – 1M</option>
                      <option value="1M+">1M+</option>
                    </>
                  ) : (
                    <>
                      <option value="">Select panel size...</option>
                      <option value="<5k">{'< 5,000 patients'}</option>
                      <option value="5k-25k">5,000 – 25,000</option>
                      <option value="25k-100k">25,000 – 100,000</option>
                      <option value="100k+">100,000+</option>
                    </>
                  )}
                </select>
                <SelectArrow />
              </div>
            </Field>
          </div>
        </Section>

        {/* ── Specialty / Population (conditional) ── */}
        {formData.orgType && (
          <Section title={formData.orgType === 'Health Plan Care Team' ? 'Primary Population' : 'Clinical Focus'}>
            {formData.orgType === 'Health System' && (
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                padding: '10px 14px',
                background: 'var(--bg)',
                border: '1px solid var(--border)',
                borderRadius: '8px',
                width: 'fit-content',
              }}>
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none" style={{ color: 'var(--accent)', flexShrink: 0 }}>
                  <path d="M2 7L5 10L12 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <span style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>
                  Auto-set to <strong style={{ color: 'var(--text)' }}>Multi-specialty</strong> for Health Systems
                </span>
              </div>
            )}

            {formData.orgType === 'Health Plan Care Team' && (
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
                gap: '10px',
                maxWidth: '560px',
              }}>
                {(['Commercial', 'Medicare', 'Medicaid', 'Mixed'] as const).map(pop => (
                  <button
                    key={pop}
                    type="button"
                    onClick={() => onChange({ primaryPopulation: pop })}
                    style={{
                      padding: '12px 16px',
                      background: formData.primaryPopulation === pop ? 'rgba(78, 205, 196, 0.08)' : '#FFFFFF',
                      border: `1.5px solid ${formData.primaryPopulation === pop ? 'var(--accent)' : 'var(--border)'}`,
                      borderRadius: '8px',
                      cursor: 'pointer',
                      textAlign: 'left' as const,
                      transition: 'all 0.15s',
                      boxShadow: formData.primaryPopulation === pop ? '0 0 0 1px var(--accent)' : 'none',
                    }}
                  >
                    <span style={{
                      fontSize: '14px',
                      fontWeight: '500',
                      color: formData.primaryPopulation === pop ? '#0D1B2A' : 'var(--text-secondary)',
                      fontFamily: 'DM Sans, sans-serif',
                    }}>
                      {pop}
                    </span>
                  </button>
                ))}
              </div>
            )}

            {formData.orgType === 'Physician Group' && (
              <div>
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
                  gap: '10px',
                  maxWidth: '660px',
                }}>
                  {(['Cardiology', 'Gastroenterology', 'Primary Care', 'Oncology', 'Multi-specialty', 'Other'] as const).map(spec => (
                    <button
                      key={spec}
                      type="button"
                      onClick={() => onChange({ specialty: spec, otherSpecialty: spec !== 'Other' ? '' : formData.otherSpecialty })}
                      style={{
                        padding: '10px 14px',
                        background: formData.specialty === spec ? 'rgba(78, 205, 196, 0.08)' : '#FFFFFF',
                        border: `1.5px solid ${formData.specialty === spec ? 'var(--accent)' : 'var(--border)'}`,
                        borderRadius: '8px',
                        cursor: 'pointer',
                        textAlign: 'left' as const,
                        transition: 'all 0.15s',
                        boxShadow: formData.specialty === spec ? '0 0 0 1px var(--accent)' : 'none',
                        fontFamily: 'DM Sans, sans-serif',
                      }}
                    >
                      <span style={{
                        fontSize: '14px',
                        fontWeight: '500',
                        color: formData.specialty === spec ? '#0D1B2A' : 'var(--text-secondary)',
                      }}>
                        {spec}
                      </span>
                    </button>
                  ))}
                </div>

                {/* "Other" text reveal */}
                {formData.specialty === 'Other' && (
                  <div style={{ marginTop: '12px', maxWidth: '400px' }}>
                    <label style={{ ...labelStyle, marginBottom: '6px' }}>Please specify your specialty</label>
                    <input
                      type="text"
                      value={formData.otherSpecialty}
                      placeholder="e.g. Rheumatology, Nephrology..."
                      style={getInputStyle('otherSpecialty')}
                      onFocus={() => focus('otherSpecialty')}
                      onBlur={blur}
                      onChange={e => onChange({ otherSpecialty: e.target.value })}
                      autoFocus
                    />
                  </div>
                )}
              </div>
            )}
          </Section>
        )}

        {/* ── Care program details ── */}
        <Section title="Care Program">
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
            gap: '16px',
          }}>
            {/* Staffing */}
            <Field label="Care Management Staffing">
              <div style={{ position: 'relative' }}>
                <select
                  value={formData.staffing}
                  style={getInputStyle('staffing')}
                  onFocus={() => focus('staffing')}
                  onBlur={blur}
                  onChange={e => onChange({ staffing: e.target.value })}
                >
                  <option value="">Select staffing level...</option>
                  <option value="None">None</option>
                  <option value="1-2 FTEs">1–2 FTEs</option>
                  <option value="3-10 FTEs">3–10 FTEs</option>
                  <option value="10-25 FTEs">10–25 FTEs</option>
                  <option value="25+ FTEs">25+ FTEs</option>
                </select>
                <SelectArrow />
              </div>
            </Field>

            {/* Spacer for grid alignment */}
            <div />
          </div>

          {/* VBC Toggle — hidden for Health Plan (auto-yes) */}
          {formData.orgType !== 'Health Plan Care Team' && <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '14px 16px',
            background: 'var(--bg)',
            border: '1px solid var(--border)',
            borderRadius: '8px',
            marginTop: '16px',
            gap: '16px',
          }}>
            <div>
              <p style={{ fontSize: '14px', fontWeight: '500', color: 'var(--text)', marginBottom: '2px' }}>
                Active VBC or Quality Contracts?
              </p>
              <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                e.g. ACO, MSSP, HEDIS-based arrangements
              </p>
            </div>
            <button
              type="button"
              onClick={() => onChange({ vbcContracts: !formData.vbcContracts })}
              style={{
                width: '46px',
                height: '26px',
                borderRadius: '13px',
                border: 'none',
                cursor: 'pointer',
                position: 'relative',
                transition: 'background 0.2s',
                background: formData.vbcContracts ? 'var(--accent)' : '#CBD5E0',
                flexShrink: 0,
              }}
            >
              <div style={{
                position: 'absolute',
                top: '3px',
                left: formData.vbcContracts ? '23px' : '3px',
                width: '20px',
                height: '20px',
                borderRadius: '50%',
                background: 'white',
                transition: 'left 0.2s',
                boxShadow: '0 1px 3px rgba(0,0,0,0.2)',
              }} />
            </button>
          </div>}
        </Section>

        {/* ── Pain point two-step selector ── */}
        <Section title="Operational Focus">
          {/* Step A: Category cards */}
          <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '12px' }}>
            Where is the biggest operational gap?
          </p>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
            gap: '10px',
            marginBottom: formData.painCategory ? '20px' : '0',
          }}>
            {(['Care Management', 'Care Delivery', 'Clinical Operations'] as const).map(cat => {
              const selected = formData.painCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => onChange({ painCategory: cat })}
                  style={{
                    padding: '16px',
                    background: selected ? 'rgba(78, 205, 196, 0.08)' : '#FFFFFF',
                    border: `1.5px solid ${selected ? 'var(--accent)' : 'var(--border)'}`,
                    borderRadius: '10px',
                    cursor: 'pointer',
                    textAlign: 'left' as const,
                    transition: 'all 0.15s',
                    boxShadow: selected ? '0 0 0 1px var(--accent)' : 'var(--shadow-card)',
                    fontFamily: 'DM Sans, sans-serif',
                  }}
                >
                  <div style={{
                    color: selected ? 'var(--accent)' : 'var(--text-muted)',
                    marginBottom: '8px',
                    transition: 'color 0.15s',
                  }}>
                    {CATEGORY_ICONS[cat]}
                  </div>
                  <p style={{
                    fontSize: '13px',
                    fontWeight: '600',
                    color: selected ? '#0D1B2A' : 'var(--text)',
                    marginBottom: '4px',
                    lineHeight: '1.3',
                  }}>
                    {cat}
                  </p>
                  <p style={{
                    fontSize: '11px',
                    color: 'var(--text-muted)',
                    lineHeight: '1.4',
                  }}>
                    {CATEGORY_SUBTEXTS[cat]}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Step B: Chips + free text */}
          {formData.painCategory && (
            <div style={{ animation: 'fadeInUp 0.25s ease' }}>
              {/* Chip hint */}
              <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '10px' }}>
                Select all that apply — or add your own below
              </p>

              {/* Chip list */}
              {availableChips.length > 0 && (
                <div style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: '8px',
                  marginBottom: '16px',
                }}>
                  {availableChips.map(chip => {
                    const selected = formData.selectedPainChips.includes(chip);
                    return (
                      <button
                        key={chip}
                        type="button"
                        onClick={() => toggleChip(chip)}
                        style={{
                          padding: '6px 12px',
                          borderRadius: '20px',
                          border: `1.5px solid ${selected ? 'var(--accent)' : 'var(--border)'}`,
                          background: selected ? 'rgba(78, 205, 196, 0.12)' : '#FFFFFF',
                          color: selected ? '#0D1B2A' : 'var(--text-secondary)',
                          fontSize: '13px',
                          fontWeight: selected ? '500' : '400',
                          fontFamily: 'DM Sans, sans-serif',
                          cursor: 'pointer',
                          transition: 'all 0.15s',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '5px',
                        }}
                      >
                        {selected && (
                          <svg width="10" height="10" viewBox="0 0 10 10" fill="none" style={{ flexShrink: 0 }}>
                            <path d="M1.5 5L3.8 7.5L8.5 2.5" stroke="var(--accent)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                        )}
                        {chip}
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Free text */}
              <div>
                <label style={{ ...labelStyle, textTransform: 'none', letterSpacing: 0, fontSize: '12px', color: 'var(--text-muted)' }}>
                  Other / additional context
                </label>
                <textarea
                  value={formData.painPointText}
                  placeholder="Any additional detail about the workflow challenges or goals..."
                  style={{
                    ...getInputStyle('painText'),
                    minHeight: '80px',
                    resize: 'vertical',
                    lineHeight: '1.6',
                  }}
                  onFocus={() => focus('painText')}
                  onBlur={blur}
                  onChange={e => onChange({ painPointText: e.target.value })}
                />
              </div>
            </div>
          )}
        </Section>
      </div>

      {/* Next */}
      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
        <button
          onClick={onNext}
          disabled={!isValid}
          style={{
            background: isValid ? 'var(--accent)' : '#E2E8F0',
            color: isValid ? '#0D1B2A' : '#A0AEC0',
            border: 'none',
            borderRadius: '8px',
            padding: '12px 28px',
            fontSize: '14px',
            fontWeight: '600',
            fontFamily: 'DM Sans, sans-serif',
            cursor: isValid ? 'pointer' : 'not-allowed',
            transition: 'all 0.2s',
            letterSpacing: '0.01em',
            boxShadow: isValid ? '0 2px 6px rgba(78, 205, 196, 0.3)' : 'none',
          }}
        >
          Generate Scorecard →
        </button>
      </div>
    </div>
  );
}
