export interface FormData {
  orgName: string;
  orgType: string;
  specialty: string;
  otherSpecialty: string;
  primaryPopulation: string; // for Health Plan Care Team
  ehr: string;
  panelSize: string;
  vbcContracts: boolean;
  staffing: string;
  painCategory: string;
  selectedPainChips: string[];
  painPointText: string;
}

export interface Scores {
  technical: number;
  operational: number;
  clinical: number;
  clinicalSensitivity: number;
  overall: number;
  tier: 'Ready to Deploy' | 'Deploy with Support' | 'Discovery Required';
}

function getEffectiveSpecialtyScore(data: FormData): number {
  if (data.orgType === 'Health Plan Care Team') {
    const pop: Record<string, number> = {
      'Medicare': 68,
      'Medicaid': 72,
      'Commercial': 78,
      'Mixed': 70,
    };
    return pop[data.primaryPopulation] ?? 70;
  }
  const base: Record<string, number> = {
    'Primary Care': 82,
    'Multi-specialty': 76,
    'Cardiology': 78,
    'Gastroenterology': 70,
    'Oncology': 65,
    'Other': 62,
  };
  return base[data.specialty] ?? 62;
}

function getEffectiveSensitivityBase(data: FormData): number {
  if (data.orgType === 'Health Plan Care Team') {
    const pop: Record<string, number> = {
      'Medicare': 82,
      'Medicaid': 78,
      'Commercial': 60,
      'Mixed': 84,
    };
    return pop[data.primaryPopulation] ?? 72;
  }
  const base: Record<string, number> = {
    'Oncology': 88,
    'Cardiology': 78,
    'Gastroenterology': 70,
    'Multi-specialty': 72,
    'Primary Care': 60,
    'Other': 65,
  };
  return base[data.specialty] ?? 65;
}

// Maps any panel size value (across all org types) to a readiness bonus (0–20)
function getPanelBonus(panelSize: string): number {
  const map: Record<string, number> = {
    // Physician Group
    '<5k': 0, '5k-25k': 8, '25k-100k': 15, '100k+': 20,
    // Health System
    '<50k': 0, '50k-250k': 8, '250k-500k': 15, '500k+': 20,
    // Health Plan
    '250k-1M': 15, '1M+': 20,
  };
  return map[panelSize] ?? 0;
}

function getPanelSensitivity(panelSize: string): number {
  const map: Record<string, number> = {
    // Physician Group
    '<5k': -5, '5k-25k': 0, '25k-100k': 5, '100k+': 10,
    // Health System
    '<50k': -5, '50k-250k': 0, '250k-500k': 5, '500k+': 10,
    // Health Plan
    '250k-1M': 5, '1M+': 10,
  };
  return map[panelSize] ?? 0;
}

export function calculateScores(data: FormData): Scores {
  // Technical Readiness — EHR / care management platform
  const ehrBase: Record<string, number> = {
    // Standard EHRs
    'Epic': 90, 'Cerner': 82, 'Athena': 78, 'eClinicalWorks': 62,
    // Health Plan platforms
    'Salesforce Health Cloud': 82, 'HealthEdge': 72, 'Jiva': 70, 'Icario': 65,
    'Other': 55,
  };
  const orgModifier: Record<string, number> = {
    'Health System': 8,
    'Health Plan Care Team': 5,
    'Physician Group': 0,
  };
  const technical = Math.min(
    100,
    (ehrBase[data.ehr] ?? 55) + (orgModifier[data.orgType] ?? 0)
  );

  // Operational Readiness
  const staffingBase: Record<string, number> = {
    'None': 22,
    '1-2 FTEs': 52,
    '3-10 FTEs': 70,
    '10-25 FTEs': 84,
    '25+ FTEs': 95,
  };
  let operational = staffingBase[data.staffing] ?? 22;
  if (data.vbcContracts) operational += 8;
  if (data.painCategory) operational += 4;
  if (data.selectedPainChips.length > 0) operational += 3;
  if (data.painPointText && data.painPointText.length > 30) operational += 3;
  operational = Math.min(100, operational);

  // Clinical Readiness
  const specialtyScore = getEffectiveSpecialtyScore(data);
  let clinical = specialtyScore + getPanelBonus(data.panelSize);
  if (data.vbcContracts) clinical += 12;
  clinical = Math.min(100, clinical);

  // Clinical Sensitivity Index
  const sensitivityBase = getEffectiveSensitivityBase(data);
  const staffingSensitivity: Record<string, number> = {
    'None': 15,
    '1-2 FTEs': 8,
    '3-10 FTEs': 2,
    '10-25 FTEs': -3,
    '25+ FTEs': -8,
  };
  let clinicalSensitivity =
    sensitivityBase +
    getPanelSensitivity(data.panelSize) +
    (staffingSensitivity[data.staffing] ?? 0);
  if (data.vbcContracts) clinicalSensitivity += 5;
  clinicalSensitivity = Math.min(100, Math.max(0, clinicalSensitivity));

  // Overall tier
  const overall = Math.round((technical + operational + clinical) / 3);
  let tier: Scores['tier'];
  if (overall >= 72) {
    tier = 'Ready to Deploy';
  } else if (overall >= 55) {
    tier = 'Deploy with Support';
  } else {
    tier = 'Discovery Required';
  }

  return {
    technical: Math.round(technical),
    operational: Math.round(operational),
    clinical: Math.round(clinical),
    clinicalSensitivity: Math.round(clinicalSensitivity),
    overall,
    tier,
  };
}

export const TIER_COLORS: Record<string, string> = {
  'Ready to Deploy': '#38A169',
  'Deploy with Support': '#DD6B20',
  'Discovery Required': '#E53E3E',
};

export const TIER_BG: Record<string, string> = {
  'Ready to Deploy': 'rgba(56, 161, 105, 0.08)',
  'Deploy with Support': 'rgba(221, 107, 32, 0.08)',
  'Discovery Required': 'rgba(229, 62, 62, 0.08)',
};

export const TIER_BORDER: Record<string, string> = {
  'Ready to Deploy': 'rgba(56, 161, 105, 0.25)',
  'Deploy with Support': 'rgba(221, 107, 32, 0.25)',
  'Discovery Required': 'rgba(229, 62, 62, 0.25)',
};
