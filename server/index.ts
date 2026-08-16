import express, { Request, Response } from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import { 
  MOCK_INCIDENT_CLUSTERS, 
  INITIAL_PRIORITY_WEIGHTS, 
  MOCK_FIELD_CREWS 
} from '../src/data/mockData.ts';
import { 
  calculatePriorityScore, 
  generateSmartRecommendation, 
  simulateAIVisionAnalysis,
  getDistanceMeters
} from '../src/services/aiEngine.ts';
import type { 
  IncidentCluster, 
  PriorityWeights, 
  FieldCrew, 
  CitizenReport,
  WasteCategory,
  WasteVolumeCategory
} from '../src/types/index.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json({ limit: '10mb' }));

// In-Memory Database Store initialized with realistic mock data
let incidentsDB: IncidentCluster[] = [...MOCK_INCIDENT_CLUSTERS];
let crewsDB: FieldCrew[] = [...MOCK_FIELD_CREWS];
let weightsDB: PriorityWeights = { ...INITIAL_PRIORITY_WEIGHTS };

// Helper to recalculate priorities with current weights
function refreshPriorities() {
  incidentsDB = incidentsDB.map((inc) => ({
    ...inc,
    priority: calculatePriorityScore(
      inc.aiDetection.volumeCategory,
      inc.primaryReport.location.sensitivityScore,
      inc.duplicateCount,
      Math.max(1, (Date.now() - new Date(inc.createdAt).getTime()) / (1000 * 60 * 60)),
      [inc.aiDetection.primaryCategory, ...inc.aiDetection.secondaryCategories],
      weightsDB
    ),
  }));
}

// REST API Endpoints

// 1. Health Check
app.get('/api/v1/health', (_req: Request, res: Response) => {
  res.json({
    status: 'ONLINE',
    system: 'SwachhLens Unified AI Decision Support Platform',
    version: '2.4.0',
    timestamp: new Date().toISOString(),
    incidentsCount: incidentsDB.length,
    activeCrews: crewsDB.filter(c => c.available).length,
  });
});

// 2. Submit Citizen Waste Report (POST /api/v1/reports)
app.post('/api/v1/reports', (req: Request, res: Response) => {
  const { imageUrl, userComment, location, presetCategory, presetVolume } = req.body;

  const loc = location || {
    address: 'Central Zone Road',
    neighborhood: 'Ward 14',
    latitude: 28.6140,
    longitude: 77.2100,
    sensitivity: 'SCHOOL_ZONE',
    sensitivityScore: 90,
  };

  // Run AI Vision Scanner
  const aiResult = simulateAIVisionAnalysis(imageUrl || '', presetCategory as WasteCategory, presetVolume as WasteVolumeCategory);

  // Vector Deduplication Similarity Matcher (500m radius threshold)
  const existingMatch = incidentsDB.find((inc) => {
    const dist = getDistanceMeters(
      loc.latitude,
      loc.longitude,
      inc.primaryReport.location.latitude,
      inc.primaryReport.location.longitude
    );
    return dist <= 600 && inc.aiDetection.primaryCategory === aiResult.primaryCategory;
  });

  const newReport: CitizenReport = {
    id: `rep-${Math.floor(1000 + Math.random() * 9000)}`,
    citizenName: 'Aarav Patel',
    citizenAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    timestamp: new Date().toISOString(),
    imageUrl: imageUrl || 'https://images.unsplash.com/photo-1503596476-1c12a8ba09a9?w=800&auto=format&fit=crop&q=80',
    userComment: userComment || 'Waste report submitted via mobile app',
    status: 'CLUSTERED',
    upvotes: 1,
    location: loc,
  };

  let targetCluster: IncidentCluster;

  if (existingMatch) {
    // Merge report into existing cluster
    const updatedDupCount = existingMatch.duplicateCount + 1;
    const updatedPriority = calculatePriorityScore(
      existingMatch.aiDetection.volumeCategory,
      existingMatch.primaryReport.location.sensitivityScore,
      updatedDupCount,
      1,
      [existingMatch.aiDetection.primaryCategory],
      weightsDB
    );

    targetCluster = {
      ...existingMatch,
      updatedAt: new Date().toISOString(),
      duplicateCount: updatedDupCount,
      linkedReports: [newReport, ...existingMatch.linkedReports],
      priority: updatedPriority,
    };

    incidentsDB = incidentsDB.map(inc => inc.id === existingMatch.id ? targetCluster : inc);
  } else {
    // Create new incident cluster
    const clusterCode = `SW-${Math.floor(1000 + Math.random() * 9000)}`;
    const priority = calculatePriorityScore(
      aiResult.volumeCategory,
      loc.sensitivityScore,
      1,
      0.5,
      [aiResult.primaryCategory],
      weightsDB
    );

    const recommendation = generateSmartRecommendation(
      aiResult.primaryCategory,
      aiResult.volumeCategory,
      aiResult.hazardFlag,
      aiResult.biohazardFlag,
      aiResult.drainageBlockageFlag
    );

    targetCluster = {
      id: `inc-${Date.now()}`,
      clusterCode,
      title: `${aiResult.primaryCategory.replace('_', ' ')} Incident Dump`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      status: 'CLUSTERED',
      duplicateCount: 1,
      primaryReport: newReport,
      linkedReports: [],
      aiDetection: aiResult,
      priority,
      recommendation,
    };

    incidentsDB.unshift(targetCluster);
  }

  res.status(201).json({
    success: true,
    message: existingMatch ? 'Report merged into existing incident cluster' : 'New incident cluster created',
    report: newReport,
    cluster: targetCluster,
  });
});

// 3. List Incidents (GET /api/v1/incidents)
app.get('/api/v1/incidents', (req: Request, res: Response) => {
  refreshPriorities();

  const { tier, category, status } = req.query;

  let result = [...incidentsDB];
  if (tier) result = result.filter(i => i.priority.tier === tier);
  if (category) result = result.filter(i => i.aiDetection.primaryCategory === category);
  if (status) result = result.filter(i => i.status === status);

  // Sort by priority final score descending
  result.sort((a, b) => b.priority.finalScore - a.priority.finalScore);

  res.json({
    total: result.length,
    incidents: result,
    crews: crewsDB,
    weights: weightsDB,
  });
});

// 4. Get Incident Details (GET /api/v1/incidents/:id)
app.get('/api/v1/incidents/:id', (req: Request, res: Response) => {
  const incident = incidentsDB.find(i => i.id === req.params.id);
  if (!incident) {
    return res.status(404).json({ error: 'Incident cluster not found' });
  }
  res.json(incident);
});

// 5. Assign Team to Incident (PATCH /api/v1/incidents/:id/assign)
app.patch('/api/v1/incidents/:id/assign', (req: Request, res: Response) => {
  const { crewId } = req.body;
  const incident = incidentsDB.find(i => i.id === req.params.id);
  const crew = crewsDB.find(c => c.id === crewId);

  if (!incident) return res.status(404).json({ error: 'Incident not found' });
  if (!crew) return res.status(404).json({ error: 'Crew not found' });

  incident.status = 'DISPATCHED';
  incident.assignedCrew = crew;
  incident.updatedAt = new Date().toISOString();

  // Mark crew as assigned
  crewsDB = crewsDB.map(c => c.id === crewId ? { ...c, available: false } : c);

  res.json({
    success: true,
    message: `Dispatched ${crew.name} to ${incident.clusterCode}`,
    incident,
  });
});

// 6. Upload Cleanup Verification (POST /api/v1/incidents/:id/verify)
app.post('/api/v1/incidents/:id/verify', (req: Request, res: Response) => {
  const { afterImageUrl, cleanlinessScore, notes } = req.body;
  const incident = incidentsDB.find(i => i.id === req.params.id);

  if (!incident) return res.status(404).json({ error: 'Incident not found' });

  incident.status = 'RESOLVED';
  incident.verification = {
    afterImageUrl: afterImageUrl || 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?w=800&auto=format&fit=crop&q=80',
    verifiedAt: new Date().toISOString(),
    cleanlinessScore: cleanlinessScore || 98.4,
    aiVerified: true,
    verifierName: 'Sanitation Inspector Deepa V.',
    notes: notes || 'Verified 100% waste clearance',
  };

  res.json({
    success: true,
    message: 'Cleanup verified and incident resolved',
    incident,
  });
});

// 7. Analytics Hotspots (GET /api/v1/analytics/hotspots)
app.get('/api/v1/analytics/hotspots', (_req: Request, res: Response) => {
  const hotspots = [
    { ward: 'Okhla Industrial Belt', density: 12, criticalCount: 3 },
    { ward: 'Sector 14 Educational Hub', density: 9, criticalCount: 2 },
    { ward: 'Ward 8 Central Commercial', density: 7, criticalCount: 1 },
    { ward: 'Civil Lines Sector 2', density: 5, criticalCount: 1 },
    { ward: 'Nehru Complex', density: 4, criticalCount: 0 },
  ];
  res.json({ hotspots });
});

// 8. Update Rule Engine Weights (POST /api/v1/rules/recalculate)
app.post('/api/v1/rules/recalculate', (req: Request, res: Response) => {
  const newWeights = req.body;
  weightsDB = { ...weightsDB, ...newWeights };
  refreshPriorities();

  res.json({
    success: true,
    message: 'Rules updated and all incident priorities recalculated across city',
    weights: weightsDB,
  });
});

// Serve Production Frontend Static Bundle
const distPath = path.join(__dirname, '../dist');
app.use(express.static(distPath));

// Catch-all SPA fallback route for Express 5
app.use((_req: Request, res: Response) => {
  res.sendFile(path.join(distPath, 'index.html'));
});

app.listen(PORT, () => {
  console.log(`🌍 SwachhLens Unified Single Website & API Server running on http://localhost:${PORT}`);
});
