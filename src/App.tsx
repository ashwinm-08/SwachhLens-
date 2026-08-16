import { useState, useMemo, useEffect } from 'react';
import type { 
  IncidentCluster, 
  PriorityWeights, 
  FieldCrew, 
  CitizenReport,
  WasteCategory,
  WasteVolumeCategory
} from './types';
import { 
  MOCK_INCIDENT_CLUSTERS, 
  INITIAL_PRIORITY_WEIGHTS, 
  MOCK_FIELD_CREWS 
} from './data/mockData';
import { 
  calculatePriorityScore, 
  generateSmartRecommendation, 
  simulateAIVisionAnalysis,
  getDistanceMeters
} from './services/aiEngine';

import { Navbar } from './components/layout/Navbar';
import { CitizenApp } from './components/citizen/CitizenApp';
import { MunicipalDashboard } from './components/dashboard/MunicipalDashboard';
import { IncidentDetailModal } from './components/dashboard/IncidentDetailModal';
import { LiveTrackingModal } from './components/dashboard/LiveTrackingModal';
import { VerificationModal } from './components/verification/VerificationModal';
import { RuleEngineConfig } from './components/admin/RuleEngineConfig';
import { AnalyticsView } from './components/analytics/AnalyticsView';

export function App() {
  const [currentTab, setCurrentTab] = useState<'citizen' | 'dashboard' | 'rules' | 'analytics'>('dashboard');
  const [weights, setWeights] = useState<PriorityWeights>(INITIAL_PRIORITY_WEIGHTS);
  const [crews, setCrews] = useState<FieldCrew[]>(MOCK_FIELD_CREWS);
  const [incidents, setIncidents] = useState<IncidentCluster[]>(MOCK_INCIDENT_CLUSTERS);
  const [apiConnected, setApiConnected] = useState<boolean>(false);

  // Modals state
  const [selectedIncidentId, setSelectedIncidentId] = useState<string | undefined>(undefined);
  const [trackingIncident, setTrackingIncident] = useState<IncidentCluster | null>(null);
  const [verificationIncident, setVerificationIncident] = useState<IncidentCluster | null>(null);

  // Check live API Backend connectivity on mount
  useEffect(() => {
    fetch('http://localhost:5000/api/v1/health')
      .then(res => res.json())
      .then(data => {
        if (data.status === 'ONLINE') {
          setApiConnected(true);
        }
      })
      .catch(() => {
        setApiConnected(false);
      });
  }, []);

  // Dynamically recalculate priority scores across all incidents whenever weights change!
  const calculatedIncidents = useMemo(() => {
    return incidents.map((inc) => {
      const updatedPriority = calculatePriorityScore(
        inc.aiDetection.volumeCategory,
        inc.primaryReport.location.sensitivityScore,
        inc.duplicateCount,
        Math.max(1, (Date.now() - new Date(inc.createdAt).getTime()) / (1000 * 60 * 60)),
        [inc.aiDetection.primaryCategory, ...inc.aiDetection.secondaryCategories],
        weights
      );

      return {
        ...inc,
        priority: updatedPriority,
      };
    });
  }, [incidents, weights]);

  const selectedIncident = useMemo(() => {
    return calculatedIncidents.find(i => i.id === selectedIncidentId);
  }, [calculatedIncidents, selectedIncidentId]);

  // Citizen submission handler with AI analysis & Vector Deduplication Engine
  const handleNewCitizenReport = (
    newReportData: Partial<CitizenReport>,
    presetCategory?: WasteCategory,
    presetVolume?: WasteVolumeCategory
  ) => {
    const imageUrl = newReportData.imageUrl || 'https://images.unsplash.com/photo-1503596476-1c12a8ba09a9?w=800&auto=format&fit=crop&q=80';
    const loc = newReportData.location || {
      address: 'Central Zone Road',
      neighborhood: 'Ward 14',
      latitude: 28.6140,
      longitude: 77.2100,
      sensitivity: 'SCHOOL_ZONE',
      sensitivityScore: 90,
    };

    // 1. Run simulated AI Vision model
    const aiResult = simulateAIVisionAnalysis(imageUrl, presetCategory, presetVolume);

    // 2. Vector Deduplication & Spatial Similarity Matcher (500m radius threshold)
    const existingMatch = incidents.find((inc) => {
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
      imageUrl: imageUrl,
      userComment: newReportData.userComment || 'Waste reported via mobile app',
      status: 'CLUSTERED',
      upvotes: 1,
      location: loc,
    };

    if (existingMatch) {
      // Merge into existing incident cluster
      setIncidents((prev) =>
        prev.map((inc) => {
          if (inc.id === existingMatch.id) {
            const updatedDupCount = inc.duplicateCount + 1;
            const updatedPriority = calculatePriorityScore(
              inc.aiDetection.volumeCategory,
              inc.primaryReport.location.sensitivityScore,
              updatedDupCount,
              1,
              [inc.aiDetection.primaryCategory],
              weights
            );

            return {
              ...inc,
              updatedAt: new Date().toISOString(),
              duplicateCount: updatedDupCount,
              linkedReports: [newReport, ...inc.linkedReports],
              priority: updatedPriority,
            };
          }
          return inc;
        })
      );
    } else {
      // Create brand new Incident Cluster
      const clusterCode = `SW-${Math.floor(1000 + Math.random() * 9000)}`;
      const priority = calculatePriorityScore(
        aiResult.volumeCategory,
        loc.sensitivityScore,
        1,
        0.5,
        [aiResult.primaryCategory],
        weights
      );

      const recommendation = generateSmartRecommendation(
        aiResult.primaryCategory,
        aiResult.volumeCategory,
        aiResult.hazardFlag,
        aiResult.biohazardFlag,
        aiResult.drainageBlockageFlag
      );

      const newCluster: IncidentCluster = {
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
        priority: priority,
        recommendation: recommendation,
      };

      setIncidents((prev) => [newCluster, ...prev]);
    }
  };

  // Inject Emergency Hazard Simulator
  const handleInjectEmergency = () => {
    handleNewCitizenReport(
      {
        userComment: '🚨 EMERGENCY: Chemical tank leaking toxic yellow liquid near Yamuna Canal Siphon!',
        location: {
          address: 'Gate 4, Okhla Chemical Industrial Hub',
          neighborhood: 'Okhla Belt',
          latitude: 28.6150,
          longitude: 77.2110,
          sensitivity: 'WATERWAY_DRAIN',
          sensitivityScore: 95,
        },
        imageUrl: 'https://images.unsplash.com/photo-1611284446314-60a58ac0deb9?w=800&auto=format&fit=crop&q=80',
      },
      'HAZARDOUS',
      'VERY_LARGE'
    );

    // Switch view to Command Dashboard immediately
    setCurrentTab('dashboard');
  };

  // Dispatch Crew Handler
  const handleDispatchCrew = (incidentId: string, crewId: string) => {
    const crew = crews.find(c => c.id === crewId);
    setIncidents((prev) =>
      prev.map((inc) => {
        if (inc.id === incidentId) {
          return {
            ...inc,
            status: 'DISPATCHED',
            assignedCrew: crew,
            updatedAt: new Date().toISOString(),
          };
        }
        return inc;
      })
    );

    // Mark crew busy
    setCrews((prev) =>
      prev.map((c) => (c.id === crewId ? { ...c, available: false } : c))
    );

    // Trigger tracking modal for quick feedback
    const targetInc = calculatedIncidents.find(i => i.id === incidentId);
    if (targetInc) {
      setTrackingIncident({ ...targetInc, status: 'DISPATCHED', assignedCrew: crew });
    }
  };

  // Confirm Verification Handler
  const handleConfirmVerification = (
    incidentId: string,
    cleanlinessScore: number,
    notes: string
  ) => {
    setIncidents((prev) =>
      prev.map((inc) => {
        if (inc.id === incidentId) {
          return {
            ...inc,
            status: 'RESOLVED',
            verification: {
              afterImageUrl: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?w=800&auto=format&fit=crop&q=80',
              verifiedAt: new Date().toISOString(),
              cleanlinessScore,
              aiVerified: true,
              verifierName: 'Sanitation Inspector Deepa V.',
              notes,
            },
          };
        }
        return inc;
      })
    );
  };

  // Crew Arrived Handler
  const handleCrewArrived = (incidentId: string) => {
    setIncidents((prev) =>
      prev.map((inc) => {
        if (inc.id === incidentId) {
          return {
            ...inc,
            status: 'VERIFICATION_PENDING',
          };
        }
        return inc;
      })
    );
  };

  const criticalCount = calculatedIncidents.filter(i => i.priority.tier === 'CRITICAL').length;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col selection:bg-emerald-500 selection:text-slate-950">
      {/* Top Navbar */}
      <Navbar
        currentTab={currentTab}
        setCurrentTab={setCurrentTab}
        criticalCount={criticalCount}
        totalIncidents={calculatedIncidents.length}
        onResetData={() => {
          setIncidents(MOCK_INCIDENT_CLUSTERS);
          setWeights(INITIAL_PRIORITY_WEIGHTS);
          setCrews(MOCK_FIELD_CREWS);
        }}
        onQuickReport={() => setCurrentTab('citizen')}
        onInjectEmergency={handleInjectEmergency}
        apiConnected={apiConnected}
      />

      {/* Main Content Area */}
      <main className="flex-1 pb-10">
        {currentTab === 'citizen' && (
          <CitizenApp
            weights={weights}
            onSubmitNewReport={handleNewCitizenReport}
            userReports={calculatedIncidents}
          />
        )}

        {currentTab === 'dashboard' && (
          <MunicipalDashboard
            incidents={calculatedIncidents}
            crews={crews}
            selectedIncidentId={selectedIncidentId}
            onSelectIncident={(id) => setSelectedIncidentId(id)}
            onOpenTracking={(inc) => setTrackingIncident(inc)}
            onOpenVerification={(inc) => setVerificationIncident(inc)}
          />
        )}

        {currentTab === 'rules' && (
          <RuleEngineConfig
            weights={weights}
            onUpdateWeights={(w) => setWeights(w)}
            onResetWeights={() => setWeights(INITIAL_PRIORITY_WEIGHTS)}
            totalIncidentsCount={calculatedIncidents.length}
          />
        )}

        {currentTab === 'analytics' && (
          <AnalyticsView incidents={calculatedIncidents} />
        )}
      </main>

      {/* MODALS */}
      {selectedIncident && (
        <IncidentDetailModal
          incident={selectedIncident}
          crews={crews}
          onClose={() => setSelectedIncidentId(undefined)}
          onDispatchCrew={handleDispatchCrew}
          onOpenVerification={(inc) => setVerificationIncident(inc)}
          onOpenTracking={(inc) => setTrackingIncident(inc)}
        />
      )}

      {trackingIncident && (
        <LiveTrackingModal
          incident={trackingIncident}
          onClose={() => setTrackingIncident(null)}
          onArrived={handleCrewArrived}
        />
      )}

      {verificationIncident && (
        <VerificationModal
          incident={verificationIncident}
          onClose={() => setVerificationIncident(null)}
          onConfirmVerification={handleConfirmVerification}
        />
      )}

      {/* Footer */}
      <footer className="border-t border-slate-900 bg-slate-950 py-4 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between px-4 gap-2">
          <div>
            <strong className="text-slate-300 font-heading">SwachhLens</strong> • Decision Support System for Smarter Cities
          </div>
          <div className="font-mono text-[11px] text-slate-600">
            PostgreSQL + PostGIS • Vector Clustering • Rule Engine v2.4 • Express API (5000)
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
