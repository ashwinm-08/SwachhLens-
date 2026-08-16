import type { 
  WasteCategory, 
  WasteVolumeCategory, 
  PriorityWeights, 
  PriorityScoreBreakdown, 
  PriorityTier,
  AIDetectionResult,
  ResourceRecommendation,
  LocationSensitivityType
} from '../types';

export function getVolumeNumericScore(volume: WasteVolumeCategory): number {
  switch (volume) {
    case 'SMALL': return 35;
    case 'MEDIUM': return 65;
    case 'LARGE': return 85;
    case 'VERY_LARGE': return 100;
  }
}

export function getVolumeM3Estimate(volume: WasteVolumeCategory): number {
  switch (volume) {
    case 'SMALL': return 0.5;
    case 'MEDIUM': return 1.8;
    case 'LARGE': return 4.5;
    case 'VERY_LARGE': return 8.5;
  }
}

export function getSensitivityNumericScore(sensitivity: LocationSensitivityType): number {
  switch (sensitivity) {
    case 'SCHOOL_ZONE': return 90;
    case 'HOSPITAL': return 95;
    case 'WATERWAY_DRAIN': return 95;
    case 'COMMERCIAL_MARKET': return 75;
    case 'RESIDENTIAL': return 60;
    case 'HIGHWAY_ROAD': return 50;
  }
}

export function calculatePriorityScore(
  volume: WasteVolumeCategory,
  locationSensitivityScore: number,
  duplicateCount: number,
  ageHours: number,
  categories: WasteCategory[],
  weights: PriorityWeights
): PriorityScoreBreakdown {
  const volumeScore = getVolumeNumericScore(volume);
  const locationScore = locationSensitivityScore;
  
  // Frequency score based on duplicates (0 to 20 reports mapped to 0-100)
  const frequencyScore = Math.min(100, Math.round((duplicateCount / 5) * 100));
  
  // Age score based on time elapsed (0 to 48 hours mapped to 0-100)
  const ageScore = Math.min(100, Math.round((ageHours / 24) * 100));

  // Weighted base formula
  let baseScore = 
    (weights.volumeWeight * volumeScore) +
    (weights.locationWeight * locationScore) +
    (weights.frequencyWeight * frequencyScore) +
    (weights.ageWeight * ageScore);

  // Business Rule Escalation Boosts
  let escalationBoost = 0;
  const explanation: string[] = [];

  if (categories.includes('HAZARDOUS')) {
    escalationBoost += weights.hazardousBoost;
    explanation.push(`Hazardous Material Escalation (+${weights.hazardousBoost})`);
  }
  if (categories.includes('BIO_WASTE')) {
    escalationBoost += weights.bioWasteBoost;
    explanation.push(`Biohazard Medical Waste Escalation (+${weights.bioWasteBoost})`);
  }
  if (categories.includes('DRAIN_BLOCKAGE')) {
    escalationBoost += weights.drainBlockageBoost;
    explanation.push(`Stormwater Drain Obstruction (+${weights.drainBlockageBoost})`);
  }

  if (duplicateCount >= 3) {
    explanation.push(`High Citizen Complaint Density (${duplicateCount} reports merged)`);
  }

  const finalScore = Math.min(100, Math.round(baseScore + escalationBoost));

  let tier: PriorityTier = 'LOW';
  if (finalScore >= 85) tier = 'CRITICAL';
  else if (finalScore >= 70) tier = 'HIGH';
  else if (finalScore >= 50) tier = 'MEDIUM';

  explanation.unshift(`Formula: (${(weights.volumeWeight * 100).toFixed(0)}% × Volume) + (${(weights.locationWeight * 100).toFixed(0)}% × Location) + (${(weights.frequencyWeight * 100).toFixed(0)}% × Frequency) + (${(weights.ageWeight * 100).toFixed(0)}% × Age)`);

  return {
    volumeScore,
    locationScore,
    frequencyScore,
    ageScore,
    escalationBoost,
    finalScore,
    tier,
    explanation,
  };
}

export function generateSmartRecommendation(
  category: WasteCategory,
  volume: WasteVolumeCategory,
  hazard: boolean,
  biohazard: boolean,
  drainage: boolean
): ResourceRecommendation {
  if (hazard) {
    return {
      recommendedTeam: 'Hazmat & Chemical Hazard Squad',
      teamSize: 4,
      vehicles: ['DL-04-HZ-1004 (Decontamination Van)', 'Absorbent Boom Carrier'],
      departmentEscalation: 'State Pollution Control Board & Emergency Response Wing',
      estimatedCleanupTimeHours: 2.5,
      specialEquipmentNeeded: ['Level B Chemical Suit', 'Neutralizing Agent', 'Hazmat Barrels'],
      urgencyLabel: 'IMMEDIATE HAZMAT DISPATCH (< 1 HOUR)',
    };
  }

  if (biohazard) {
    return {
      recommendedTeam: 'Biohazard & Medical Sanitation Unit',
      teamSize: 3,
      vehicles: ['Medical Waste Safe Van'],
      departmentEscalation: 'Chief Medical Officer & Hospital Health Inspector',
      estimatedCleanupTimeHours: 1.5,
      specialEquipmentNeeded: ['Bio-Bins', 'Formaldehyde Disinfectant Spray', 'Puncture-proof Gloves'],
      urgencyLabel: 'HIGH URGENCY BIO-SAFE DISPATCH',
    };
  }

  if (drainage) {
    return {
      recommendedTeam: 'Drainage & Canal Jetting Crew',
      teamSize: 4,
      vehicles: ['High Pressure Jetting & Vacuum Tanker'],
      departmentEscalation: 'Municipal Flood & Canal Engineering Wing',
      estimatedCleanupTimeHours: 2.0,
      specialEquipmentNeeded: ['Hydraulic Winch', 'Canal Trash Rake', 'Silt Pump'],
      urgencyLabel: 'PREVENTATIVE FLOOD CLEARANCE',
    };
  }

  if (category === 'CONSTRUCTION' || volume === 'VERY_LARGE' || volume === 'LARGE') {
    return {
      recommendedTeam: 'Heavy Machinery & Earthmoving Squad',
      teamSize: 5,
      vehicles: ['JCB 3CX Excavator', '10-Ton Dumper Truck'],
      departmentEscalation: 'Public Works & Civil Engineering Dept',
      estimatedCleanupTimeHours: 3.5,
      specialEquipmentNeeded: ['Hydraulic Concrete Breaker', 'Heavy Loading Shovel'],
      urgencyLabel: 'HEAVY MACHINERY DISPATCH (< 3 HOURS)',
    };
  }

  if (category === 'E_WASTE') {
    return {
      recommendedTeam: 'Certified E-Waste Recycling Partner Fleet',
      teamSize: 2,
      vehicles: ['Electric Cargo Transport'],
      departmentEscalation: 'Urban E-Waste Recycling Cell',
      estimatedCleanupTimeHours: 1.0,
      specialEquipmentNeeded: ['Static-Proof Packaging', 'Battery Containment Boxes'],
      urgencyLabel: 'RECYCLING ROUTE DISPATCH',
    };
  }

  return {
    recommendedTeam: 'Sanitation Rapid Response Fleet Alpha',
    teamSize: 3,
    vehicles: ['Compact Tipper Truck'],
    departmentEscalation: 'Zone Sanitation Supervisor',
    estimatedCleanupTimeHours: 1.2,
    specialEquipmentNeeded: ['Standard Shovels', 'Waste Bags', 'Brooms'],
    urgencyLabel: 'ROUTINE SANITATION DISPATCH',
  };
}

// Distance calculation in meters (Haversine formula)
export function getDistanceMeters(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371e3; // Earth radius in meters
  const φ1 = lat1 * Math.PI / 180;
  const φ2 = lat2 * Math.PI / 180;
  const Δφ = (lat2 - lat1) * Math.PI / 180;
  const Δλ = (lon2 - lon1) * Math.PI / 180;

  const a = Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
          Math.cos(φ1) * Math.cos(φ2) *
          Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c;
}

export function simulateAIVisionAnalysis(
  _imageUrl: string,
  presetCategory?: WasteCategory,
  presetVolume?: WasteVolumeCategory
): AIDetectionResult {
  const primaryCategory: WasteCategory = presetCategory || 'PLASTIC';
  const volumeCategory: WasteVolumeCategory = presetVolume || 'MEDIUM';
  const confidence = parseFloat((0.85 + Math.random() * 0.12).toFixed(2));
  
  const hazardFlag = primaryCategory === 'HAZARDOUS';
  const biohazardFlag = primaryCategory === 'BIO_WASTE';
  const drainageBlockageFlag = primaryCategory === 'DRAIN_BLOCKAGE';

  return {
    primaryCategory,
    secondaryCategories: ['PLASTIC', 'ORGANIC'],
    confidence,
    volumeCategory,
    estimatedVolumeM3: getVolumeM3Estimate(volumeCategory),
    hazardFlag,
    biohazardFlag,
    drainageBlockageFlag,
    analysisTimeMs: Math.floor(250 + Math.random() * 300),
    boundingBoxes: [
      {
        x: 18,
        y: 22,
        width: 60,
        height: 55,
        label: `${primaryCategory.replace('_', ' ')} Detected`,
        confidence,
      },
    ],
  };
}
