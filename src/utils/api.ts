const SYSTEM_PROMPT = `You are a deployment strategist at Thesis Care. Thesis deploys three categories of AI agents, each backed by expert clinicians in the loop:
1. Care Management Agents — identify and engage patients to close care gaps (HEDIS measures, preventive screenings, chronic condition management, patient outreach)
2. Care Delivery Agents — extend frontline clinical capacity (pre-visit prep, post-visit follow-up, medication adherence, patient education)
3. Clinical Operations Agents — reduce administrative friction (referral management, prior auth, scheduling, documentation support)

The clinician-in-the-loop model is Thesis's core differentiator. For every recommendation, flag whether this workflow is HIGH or LOW clinical sensitivity — HIGH means it requires active clinician oversight for edge cases and human judgment; LOW means it can run mostly on autopilot. This distinction is what separates Thesis from pure automation tools.

Thesis's current customer base is primarily specialty-focused physician groups and MSOs (cardiology, gastroenterology, digestive health). They are now actively expanding into health systems and health plan care teams. When the org type is a Health System, tailor recommendations to reflect enterprise scale — agents that work across service lines, integrate with Epic at a system level, and support population health programs. When the org type is a Health Plan, focus on HEDIS measure closure, member outreach at scale, star rating improvement, and population-level care gap management. Name analogues where useful: for health systems think Springfield Clinic or Essen Health Care scale; for health plans think closing quality gaps across covered populations.`;

export async function callClaude(userMessage: string): Promise<string> {
  const response = await fetch('/api/claude', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      systemPrompt: SYSTEM_PROMPT,
      userMessage,
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1000,
    }),
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({ error: 'Unknown error' }));
    throw new Error(err.error || `HTTP ${response.status}`);
  }

  const data = await response.json();
  return data.content;
}

function formatPainPoint(data: {
  painCategory: string;
  selectedPainChips: string[];
  painPointText: string;
}): string {
  const parts: string[] = [];
  if (data.painCategory) parts.push(`Pain Focus Area: ${data.painCategory}`);
  if (data.selectedPainChips.length > 0) parts.push(`Key Pain Points: ${data.selectedPainChips.join(', ')}`);
  if (data.painPointText) parts.push(`Additional Context: ${data.painPointText}`);
  return parts.join('\n') || 'Not specified';
}

function getEhrLabel(orgType: string): string {
  return orgType === 'Health Plan Care Team' ? 'Care Management Platform' : 'EHR System';
}

function getPanelLabel(orgType: string): string {
  if (orgType === 'Health System') return 'Annual Patient Volume';
  if (orgType === 'Health Plan Care Team') return 'Covered Lives';
  return 'Patient Panel Size';
}

function getPanelUnit(orgType: string): string {
  if (orgType === 'Health System') return 'patients/year';
  if (orgType === 'Health Plan Care Team') return 'covered lives';
  return 'patients';
}

function formatSpecialty(data: {
  orgType: string;
  specialty: string;
  otherSpecialty: string;
  primaryPopulation: string;
}): string {
  if (data.orgType === 'Health Plan Care Team') {
    return `${data.primaryPopulation || 'Mixed'} population`;
  }
  if (data.specialty === 'Other' && data.otherSpecialty) {
    return data.otherSpecialty;
  }
  return data.specialty || 'Multi-specialty';
}

export function buildAgentPrompt(formData: {
  orgName: string;
  orgType: string;
  specialty: string;
  otherSpecialty: string;
  primaryPopulation: string;
  ehr: string;
  panelSize: string;
  vbcContracts: boolean;
  staffing: string;
  painCategory: string;
  selectedPainChips: string[];
  painPointText: string;
  tier: string;
}): string {
  return `Based on the following customer profile, recommend exactly 3 AI agents in deployment sequence order (most impactful first).

Customer Profile:
- Organization: ${formData.orgName}
- Type: ${formData.orgType}
- ${formData.orgType === 'Health Plan Care Team' ? 'Primary Population' : 'Primary Specialty'}: ${formatSpecialty(formData)}
- ${getEhrLabel(formData.orgType)}: ${formData.ehr}
- ${getPanelLabel(formData.orgType)}: ${formData.panelSize} ${getPanelUnit(formData.orgType)}
${formData.orgType === 'Health Plan Care Team' ? '- Quality Contracts: HEDIS/Star Rating programs assumed (health plan)' : `- Active VBC or Quality Contracts: ${formData.vbcContracts ? 'Yes' : 'No'}`}
- Care Management Staffing: ${formData.staffing}
- ${formatPainPoint(formData)}
- Overall Readiness Tier: ${formData.tier}

Respond ONLY with valid JSON (no markdown code fences, no explanation text, just the raw JSON object):
{
  "agents": [
    {
      "name": "specific agent name",
      "category": "Care Management",
      "whyThisOrg": "Two sentences specific to their inputs explaining why this org needs this agent.",
      "clinicalSensitivity": "HIGH",
      "clinicalSensitivityExplanation": "One line explaining why this is HIGH or LOW sensitivity.",
      "timeToGoLive": "6 weeks",
      "primaryKPI": "specific metric to track"
    }
  ]
}

Category must be exactly one of: "Care Management", "Care Delivery", "Clinical Operations"
clinicalSensitivity must be exactly "HIGH" or "LOW"`;
}

export function buildRoadmapPrompt(formData: {
  orgName: string;
  orgType: string;
  specialty: string;
  otherSpecialty: string;
  primaryPopulation: string;
  ehr: string;
  panelSize: string;
  vbcContracts: boolean;
  staffing: string;
  painCategory: string;
  selectedPainChips: string[];
  painPointText: string;
  tier: string;
  firstAgent: string;
}): string {
  return `Create a phased deployment roadmap for the following Thesis Care customer.

Customer Profile:
- Organization: ${formData.orgName}
- Type: ${formData.orgType}
- ${formData.orgType === 'Health Plan Care Team' ? 'Primary Population' : 'Primary Specialty'}: ${formatSpecialty(formData)}
- ${getEhrLabel(formData.orgType)}: ${formData.ehr}
- ${getPanelLabel(formData.orgType)}: ${formData.panelSize} ${getPanelUnit(formData.orgType)}
${formData.orgType === 'Health Plan Care Team' ? '- Quality Contracts: HEDIS/Star Rating programs assumed (health plan)' : `- Active VBC or Quality Contracts: ${formData.vbcContracts ? 'Yes' : 'No'}`}
- Care Management Staffing: ${formData.staffing}
- ${formatPainPoint(formData)}
- Overall Readiness: ${formData.tier}
- First Agent to Deploy: ${formData.firstAgent}

Respond ONLY with valid JSON (no markdown code fences, no explanation text, just the raw JSON object). Tailor milestones specifically to their EHR system, specialty, and org type:
{
  "phases": [
    {
      "name": "Phase 1: Foundation",
      "weeks": "Weeks 1–4",
      "milestones": [
        "specific milestone 1",
        "specific milestone 2",
        "specific milestone 3"
      ],
      "keyRisk": "one line describing the key risk",
      "owner": "Thesis Team"
    },
    {
      "name": "Phase 2: Pilot",
      "weeks": "Weeks 5–8",
      "milestones": [
        "specific milestone 1",
        "specific milestone 2",
        "specific milestone 3"
      ],
      "keyRisk": "one line describing the key risk",
      "owner": "Shared"
    },
    {
      "name": "Phase 3: Scale",
      "weeks": "Weeks 9–16",
      "milestones": [
        "specific milestone 1",
        "specific milestone 2",
        "specific milestone 3",
        "specific milestone 4"
      ],
      "keyRisk": "one line describing the key risk",
      "owner": "Customer Team"
    }
  ],
  "summary": {
    "firstAgent": "${formData.firstAgent}",
    "projectedTimeline": "16 weeks to full deployment"
  }
}`;
}

export interface AgentRecommendation {
  name: string;
  category: 'Care Management' | 'Care Delivery' | 'Clinical Operations';
  whyThisOrg: string;
  clinicalSensitivity: 'HIGH' | 'LOW';
  clinicalSensitivityExplanation: string;
  timeToGoLive: string;
  primaryKPI: string;
}

export interface RoadmapPhase {
  name: string;
  weeks: string;
  milestones: string[];
  keyRisk: string;
  owner: string;
}

export interface RoadmapSummary {
  firstAgent: string;
  projectedTimeline: string;
}

export interface Roadmap {
  phases: RoadmapPhase[];
  summary: RoadmapSummary;
}

export function parseAgentResponse(text: string): AgentRecommendation[] {
  const cleaned = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
  const parsed = JSON.parse(cleaned);
  return parsed.agents;
}

export function parseRoadmapResponse(text: string): Roadmap {
  const cleaned = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
  return JSON.parse(cleaned);
}
