import React, { useState, useCallback } from 'react';
import ProgressIndicator from './components/ProgressIndicator';
import Step1CustomerIntake from './components/Step1CustomerIntake';
import Step2Scorecard from './components/Step2Scorecard';
import Step3AgentRecommendations from './components/Step3AgentRecommendations';
import Step4DeploymentRoadmap from './components/Step4DeploymentRoadmap';
import { FormData, Scores, calculateScores } from './utils/scoring';
import {
  callClaude,
  buildAgentPrompt,
  buildRoadmapPrompt,
  parseAgentResponse,
  parseRoadmapResponse,
  AgentRecommendation,
  Roadmap,
} from './utils/api';

const INITIAL_FORM: FormData = {
  orgName: '',
  orgType: '',
  specialty: '',
  otherSpecialty: '',
  primaryPopulation: '',
  ehr: '',
  panelSize: '',
  vbcContracts: false,
  staffing: '',
  painCategory: '',
  selectedPainChips: [],
  painPointText: '',
};

export default function App() {
  const [step, setStep] = useState(1);
  const [stepKey, setStepKey] = useState(0);
  const [formData, setFormData] = useState<FormData>(INITIAL_FORM);
  const [scores, setScores] = useState<Scores | null>(null);

  const [agentRecs, setAgentRecs] = useState<AgentRecommendation[] | null>(null);
  const [agentLoading, setAgentLoading] = useState(false);
  const [agentError, setAgentError] = useState<string | null>(null);

  const [roadmap, setRoadmap] = useState<Roadmap | null>(null);
  const [roadmapLoading, setRoadmapLoading] = useState(false);
  const [roadmapError, setRoadmapError] = useState<string | null>(null);

  const goToStep = (s: number) => {
    setStep(s);
    setStepKey(k => k + 1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleFormChange = useCallback((partial: Partial<FormData>) => {
    setFormData(prev => {
      const updated = { ...prev, ...partial };

      // Auto-handle org type changes
      if (partial.orgType !== undefined && partial.orgType !== prev.orgType) {
        if (partial.orgType === 'Health System') {
          updated.specialty = 'Multi-specialty';
          updated.primaryPopulation = '';
          updated.vbcContracts = false;
        } else if (partial.orgType === 'Health Plan Care Team') {
          updated.specialty = '';
          updated.primaryPopulation = '';
          updated.vbcContracts = true; // always yes for health plans
        } else {
          // Physician Group
          updated.specialty = '';
          updated.primaryPopulation = '';
          updated.vbcContracts = false;
        }
        // Reset fields whose options change by org type
        updated.ehr = '';
        updated.panelSize = '';
        updated.painCategory = '';
        updated.selectedPainChips = [];
      }

      // Reset chips when pain category changes
      if (partial.painCategory !== undefined && partial.painCategory !== prev.painCategory) {
        updated.selectedPainChips = [];
      }

      return updated;
    });
  }, []);

  const handleStep1Next = () => {
    const s = calculateScores(formData);
    setScores(s);
    goToStep(2);
  };

  const handleStep2Next = () => {
    goToStep(3);
    fetchAgentRecs();
  };

  const fetchAgentRecs = async () => {
    if (!scores) return;
    setAgentLoading(true);
    setAgentError(null);
    setAgentRecs(null);
    try {
      const prompt = buildAgentPrompt({ ...formData, tier: scores.tier });
      const text = await callClaude(prompt);
      const recs = parseAgentResponse(text);
      setAgentRecs(recs);
    } catch (err) {
      setAgentError(err instanceof Error ? err.message : 'Failed to generate recommendations');
    } finally {
      setAgentLoading(false);
    }
  };

  const handleStep3Next = () => {
    goToStep(4);
    fetchRoadmap();
  };

  const fetchRoadmap = async () => {
    if (!scores || !agentRecs) return;
    setRoadmapLoading(true);
    setRoadmapError(null);
    setRoadmap(null);
    try {
      const prompt = buildRoadmapPrompt({
        ...formData,
        tier: scores.tier,
        firstAgent: agentRecs[0]?.name ?? 'First Agent',
      });
      const text = await callClaude(prompt);
      const rm = parseRoadmapResponse(text);
      setRoadmap(rm);
    } catch (err) {
      setRoadmapError(err instanceof Error ? err.message : 'Failed to generate roadmap');
    } finally {
      setRoadmapLoading(false);
    }
  };

  const handleReset = () => {
    setFormData(INITIAL_FORM);
    setScores(null);
    setAgentRecs(null);
    setAgentError(null);
    setRoadmap(null);
    setRoadmapError(null);
    goToStep(1);
  };

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)' }}>
      {/* Nav bar */}
      <header style={{
        background: '#FFFFFF',
        borderBottom: '1px solid var(--border)',
        position: 'sticky',
        top: 0,
        zIndex: 50,
        boxShadow: '0 1px 3px rgba(13,27,42,0.05)',
      }}>
        <div style={{
          maxWidth: '900px',
          margin: '0 auto',
          padding: '0 24px',
          height: '60px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            {/* Thesis logo: navy rounded diamond + white rounded square */}
            <svg width="36" height="36" viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
              <rect
                x="5" y="5" width="26" height="26" rx="7"
                transform="rotate(45 18 18)"
                fill="#0D1B2A"
              />
              <rect x="13" y="13" width="10" height="10" rx="2.5" fill="white" />
            </svg>
            <div>
              <span style={{
                fontFamily: 'Playfair Display, Georgia, serif',
                fontSize: '17px',
                fontWeight: '400',
                fontStyle: 'italic',
                color: '#0D1B2A',
                letterSpacing: '-0.01em',
              }}>
                thesis
              </span>
              <span style={{
                marginLeft: '8px',
                fontSize: '12px',
                color: 'var(--text-muted)',
                fontWeight: '400',
                fontFamily: 'DM Sans, sans-serif',
              }}>
                Deployment Planner
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* Main */}
      <main style={{
        maxWidth: '900px',
        margin: '0 auto',
        padding: '40px 24px 80px',
      }}>
        <ProgressIndicator currentStep={step} totalSteps={4} />

        <div key={stepKey}>
          {step === 1 && (
            <Step1CustomerIntake
              formData={formData}
              onChange={handleFormChange}
              onNext={handleStep1Next}
            />
          )}
          {step === 2 && scores && (
            <Step2Scorecard
              scores={scores}
              orgName={formData.orgName}
              onNext={handleStep2Next}
              onBack={() => goToStep(1)}
            />
          )}
          {step === 3 && scores && (
            <Step3AgentRecommendations
              recommendations={agentRecs}
              loading={agentLoading}
              error={agentError}
              orgName={formData.orgName}
              tier={scores.tier}
              onNext={handleStep3Next}
              onBack={() => goToStep(2)}
              onRetry={fetchAgentRecs}
            />
          )}
          {step === 4 && scores && (
            <Step4DeploymentRoadmap
              roadmap={roadmap}
              loading={roadmapLoading}
              error={roadmapError}
              orgName={formData.orgName}
              tier={scores.tier}
              onBack={() => goToStep(3)}
              onRetry={fetchRoadmap}
              onReset={handleReset}
            />
          )}
        </div>
      </main>
    </div>
  );
}
