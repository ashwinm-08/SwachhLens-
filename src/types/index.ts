export type WasteCategory = 
  | 'HAZARDOUS'
  | 'BIO_WASTE'
  | 'CONSTRUCTION'
  | 'ORGANIC'
  | 'E_WASTE'
  | 'PLASTIC'
  | 'METAL'
  | 'TIRES'
  | 'DRAIN_BLOCKAGE';

export type WasteVolumeCategory = 'SMALL' | 'MEDIUM' | 'LARGE' | 'VERY_LARGE';

export type PriorityTier = 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';

export type IncidentStatus = 
  | 'REPORTED'
  | 'ANALYZED'
  | 'CLUSTERED'
  | 'DISPATCHED'
  | 'IN_PROGRESS'
  | 'VERIFICATION_PENDING'
  | 'RESOLVED';

export type LocationSensitivityType = 
  | 'SCHOOL_ZONE'
  | 'HOSPITAL'
  | 'WATERWAY_DRAIN'
  | 'RESIDENTIAL'
  | 'COMMERCIAL_MARKET'
  | 'HIGHWAY_ROAD';

export interface BoundingBox {
  x: number; // percentage 0-100
  y: number; // percentage 0-100
  width: number; // percentage
  height: number; // percentage
  label: string;
  confidence: number;
}

export interface AIDetectionResult {
  primaryCategory: WasteCategory;
  secondaryCategories: WasteCategory[];
  confidence: number; // 0 to 1
  volumeCategory: WasteVolumeCategory;
  estimatedVolumeM3: number;
  boundingBoxes: BoundingBox[];
  hazardFlag: boolean;
  biohazardFlag: boolean;
  drainageBlockageFlag: boolean;
  analysisTimeMs: number;
}

export interface LocationInfo {
  address: string;
  neighborhood: string;
  latitude: number;
  longitude: number;
  sensitivity: LocationSensitivityType;
  sensitivityScore: number; // 0-100
}

export interface CitizenReport {
  id: string;
  citizenName: string;
  citizenAvatar: string;
  timestamp: string;
  imageUrl: string;
  location: LocationInfo;
  userComment?: string;
  status: IncidentStatus;
  upvotes: number;
}

export interface PriorityScoreBreakdown {
  volumeScore: number; // 0-100
  locationScore: number; // 0-100
  frequencyScore: number; // 0-100
  ageScore: number; // 0-100
  escalationBoost: number; // extra points
  finalScore: number; // 0-100
  tier: PriorityTier;
  explanation: string[];
}

export interface ResourceRecommendation {
  recommendedTeam: string;
  teamSize: number;
  vehicles: string[];
  departmentEscalation?: string;
  estimatedCleanupTimeHours: number;
  specialEquipmentNeeded: string[];
  urgencyLabel: string;
}

export interface FieldCrew {
  id: string;
  name: string;
  leader: string;
  phone: string;
  vehiclePlate: string;
  currentLat: number;
  currentLng: number;
  available: boolean;
}

export interface VerificationResult {
  afterImageUrl: string;
  verifiedAt: string;
  cleanlinessScore: number; // 0-100%
  aiVerified: boolean;
  verifierName: string;
  notes: string;
}

export interface IncidentCluster {
  id: string;
  clusterCode: string; // e.g. SW-1041
  title: string;
  createdAt: string;
  updatedAt: string;
  status: IncidentStatus;
  primaryReport: CitizenReport;
  linkedReports: CitizenReport[];
  duplicateCount: number;
  aiDetection: AIDetectionResult;
  priority: PriorityScoreBreakdown;
  recommendation: ResourceRecommendation;
  assignedCrew?: FieldCrew;
  verification?: VerificationResult;
}

export interface PriorityWeights {
  volumeWeight: number; // default 0.35
  locationWeight: number; // default 0.25
  frequencyWeight: number; // default 0.20
  ageWeight: number; // default 0.20
  hazardousBoost: number; // +30
  bioWasteBoost: number; // +25
  drainBlockageBoost: number; // +20
}

export interface LeaderboardUser {
  id: string;
  name: string;
  avatar: string;
  points: number;
  reportsSubmitted: number;
  verifiedCleanups: number;
  badge: string;
  rank: number;
}
