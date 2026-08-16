import React, { useState } from 'react';
import type { 
  IncidentCluster, 
  FieldCrew 
} from '../../types';
import { 
  X, 
  Sparkles, 
  MapPin, 
  Layers, 
  Truck, 
  CheckCircle2, 
  Send, 
  AlertTriangle
} from 'lucide-react';

interface IncidentDetailModalProps {
  incident: IncidentCluster;
  crews: FieldCrew[];
  onClose: () => void;
  onDispatchCrew: (incidentId: string, crewId: string) => void;
  onOpenVerification: (incident: IncidentCluster) => void;
  onOpenTracking: (incident: IncidentCluster) => void;
}

export const IncidentDetailModal: React.FC<IncidentDetailModalProps> = ({
  incident,
  crews,
  onClose,
  onDispatchCrew,
  onOpenVerification,
  onOpenTracking,
}) => {
  const [selectedCrewId, setSelectedCrewId] = useState<string>(
    incident.assignedCrew?.id || crews.find(c => c.available)?.id || crews[0].id
  );

  const isCritical = incident.priority.tier === 'CRITICAL';

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-5 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-5xl max-h-[90vh] overflow-y-auto shadow-2xl flex flex-col">
        {/* Modal Header */}
        <div className="p-4 sm:p-5 border-b border-slate-800 flex items-center justify-between sticky top-0 bg-slate-900/95 z-10">
          <div className="flex items-center gap-3">
            <span className="font-mono text-sm font-extrabold text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-2.5 py-1 rounded-lg">
              {incident.clusterCode}
            </span>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-slate-100 font-heading">
                {incident.title}
              </h2>
              <p className="text-xs text-slate-400 flex items-center gap-1 mt-0.5">
                <MapPin className="w-3.5 h-3.5 text-slate-500" />
                {incident.primaryReport.location.address} • Ward 14
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className={`px-3 py-1 rounded-full text-xs font-bold font-mono ${
              isCritical ? 'bg-red-500/20 text-red-400 border border-red-500/40 animate-pulse' :
              incident.priority.tier === 'HIGH' ? 'bg-orange-500/20 text-orange-400 border border-orange-500/40' :
              'bg-yellow-500/20 text-yellow-400 border border-yellow-500/40'
            }`}>
              Priority Score: {incident.priority.finalScore}/100 ({incident.priority.tier})
            </span>

            <button 
              onClick={onClose}
              className="p-1.5 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-slate-200 transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Content Body */}
        <div className="p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: Visual Evidence & Vector Deduplication Cluster */}
          <div className="lg:col-span-6 space-y-5">
            {/* AI Vision Overlay Card */}
            <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-emerald-400" />
                  Layer 2: AI Vision Bounding Box Analysis
                </span>
                <span className="text-xs text-slate-400 font-mono">
                  Confidence: <strong className="text-emerald-400">{Math.round(incident.aiDetection.confidence * 100)}%</strong>
                </span>
              </div>

              <div className="relative rounded-xl overflow-hidden bg-slate-900 aspect-[4/3] border border-slate-800">
                <img 
                  src={incident.primaryReport.imageUrl} 
                  alt={incident.title}
                  className="w-full h-full object-cover"
                />

                {/* Render Bounding Boxes */}
                {incident.aiDetection.boundingBoxes.map((bbox, idx) => (
                  <div 
                    key={idx}
                    className="absolute border-2 border-emerald-400/90 rounded-lg animate-bbox p-2 backdrop-blur-[2px]"
                    style={{
                      left: `${bbox.x}%`,
                      top: `${bbox.y}%`,
                      width: `${bbox.width}%`,
                      height: `${bbox.height}%`,
                    }}
                  >
                    <div className="absolute -top-7 left-0 bg-slate-950/90 border border-emerald-500/50 text-emerald-300 text-[10px] font-mono font-bold px-2 py-0.5 rounded shadow">
                      {bbox.label} ({Math.round(bbox.confidence * 100)}%)
                    </div>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-3 gap-2 text-center text-xs mt-3">
                <div className="bg-slate-900 p-2 rounded-xl border border-slate-800">
                  <div className="text-[10px] text-slate-500 uppercase">Category</div>
                  <div className="font-mono font-bold text-emerald-400">{incident.aiDetection.primaryCategory}</div>
                </div>

                <div className="bg-slate-900 p-2 rounded-xl border border-slate-800">
                  <div className="text-[10px] text-slate-500 uppercase">Volume Class</div>
                  <div className="font-mono font-bold text-slate-200">{incident.aiDetection.volumeCategory} (~{incident.aiDetection.estimatedVolumeM3} m³)</div>
                </div>

                <div className="bg-slate-900 p-2 rounded-xl border border-slate-800">
                  <div className="text-[10px] text-slate-500 uppercase">Hazard Status</div>
                  <div className="font-mono font-bold text-amber-400">
                    {incident.aiDetection.hazardFlag ? 'HAZARDOUS' : incident.aiDetection.biohazardFlag ? 'BIOHAZARD' : 'NON-HAZARD'}
                  </div>
                </div>
              </div>
            </div>

            {/* Vector Deduplication Incident Cluster Box */}
            <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                  <Layers className="w-4 h-4 text-teal-400" />
                  Vector Deduplication Cluster ({incident.duplicateCount} Reports Merged)
                </span>
                <span className="text-[11px] text-teal-400 font-mono">
                  Similarity &gt; 0.85 (500m radius)
                </span>
              </div>

              <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                {/* Primary Report */}
                <div className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 flex items-start gap-3">
                  <img src={incident.primaryReport.citizenAvatar} alt="Avatar" className="w-8 h-8 rounded-full object-cover mt-0.5" />
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-200">{incident.primaryReport.citizenName} (Primary)</span>
                      <span className="text-[10px] text-slate-500 font-mono">
                        {new Date(incident.primaryReport.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    <p className="text-xs text-slate-300 mt-1 italic">"{incident.primaryReport.userComment}"</p>
                  </div>
                </div>

                {/* Linked Merged Reports */}
                {incident.linkedReports.map((linkedRep) => (
                  <div key={linkedRep.id} className="p-2.5 rounded-xl bg-slate-900/60 border border-slate-800 flex items-start gap-3">
                    <img src={linkedRep.citizenAvatar} alt="Avatar" className="w-8 h-8 rounded-full object-cover mt-0.5" />
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-slate-300">{linkedRep.citizenName}</span>
                        <span className="text-[10px] text-slate-500 font-mono">
                          {new Date(linkedRep.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 mt-0.5 italic">"{linkedRep.userComment}"</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Priority Math Breakdown & Smart Decision Engine */}
          <div className="lg:col-span-6 space-y-5">
            {/* Priority Math Formula Card */}
            <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4">
              <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-3 flex items-center justify-between">
                <span>Explainable Priority Math Breakdown</span>
                <span className="text-[10px] text-slate-500 font-mono font-normal">Layer 2 Engine</span>
              </h3>

              <div className="grid grid-cols-4 gap-2 text-center text-xs mb-3">
                <div className="bg-slate-900 p-2 rounded-xl border border-slate-800">
                  <div className="text-[10px] text-slate-500">Volume (35%)</div>
                  <div className="font-mono font-bold text-slate-200">{incident.priority.volumeScore}</div>
                </div>
                <div className="bg-slate-900 p-2 rounded-xl border border-slate-800">
                  <div className="text-[10px] text-slate-500">Location (25%)</div>
                  <div className="font-mono font-bold text-slate-200">{incident.priority.locationScore}</div>
                </div>
                <div className="bg-slate-900 p-2 rounded-xl border border-slate-800">
                  <div className="text-[10px] text-slate-500">Frequency (20%)</div>
                  <div className="font-mono font-bold text-slate-200">{incident.priority.frequencyScore}</div>
                </div>
                <div className="bg-slate-900 p-2 rounded-xl border border-slate-800">
                  <div className="text-[10px] text-slate-500">Age (20%)</div>
                  <div className="font-mono font-bold text-slate-200">{incident.priority.ageScore}</div>
                </div>
              </div>

              {/* Explanations List */}
              <div className="space-y-1.5 text-xs text-slate-300">
                {incident.priority.explanation.map((exp, idx) => (
                  <div key={idx} className="flex items-center gap-2 bg-slate-900/80 px-2.5 py-1 rounded-lg border border-slate-800">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                    <span>{exp}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Smart Decision Engine Recommendations (Layer 3: ACT) */}
            <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                  <Truck className="w-4 h-4 text-emerald-400" />
                  Layer 3: Smart Resource Recommendation
                </h3>
                <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-mono text-[10px] font-bold">
                  AI DECISION ENGINE
                </span>
              </div>

              <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 space-y-2 text-xs">
                <div>
                  <span className="text-slate-400">Recommended Team:</span>
                  <div className="font-bold text-emerald-300 text-sm mt-0.5">
                    {incident.recommendation.recommendedTeam} ({incident.recommendation.teamSize} Personnel)
                  </div>
                </div>

                <div>
                  <span className="text-slate-400">Vehicle Fleet:</span>
                  <div className="text-slate-200 font-medium mt-0.5">
                    {incident.recommendation.vehicles.join(' + ')}
                  </div>
                </div>

                {incident.recommendation.departmentEscalation && (
                  <div>
                    <span className="text-slate-400">Department Escalation:</span>
                    <div className="text-amber-400 font-semibold mt-0.5 flex items-center gap-1">
                      <AlertTriangle className="w-3.5 h-3.5" />
                      {incident.recommendation.departmentEscalation}
                    </div>
                  </div>
                )}
              </div>

              {/* Assign & Dispatch Control */}
              <div className="pt-2 space-y-3">
                <label className="text-xs font-semibold text-slate-300 block">
                  Select Field Crew to Assign:
                </label>
                <select
                  value={selectedCrewId}
                  onChange={(e) => setSelectedCrewId(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-100 focus:outline-none font-medium"
                >
                  {crews.map(crew => (
                    <option key={crew.id} value={crew.id}>
                      🚜 {crew.name} - Leader: {crew.leader} ({crew.available ? '🟢 AVAILABLE' : '🔴 ON TASK'})
                    </option>
                  ))}
                </select>

                <div className="flex items-center gap-2 pt-2">
                  {incident.status === 'DISPATCHED' ? (
                    <button
                      onClick={() => onOpenTracking(incident)}
                      className="flex-1 py-3 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-extrabold text-xs shadow-lg transition flex items-center justify-center gap-2"
                    >
                      <Truck className="w-4 h-4" />
                      <span>Live Track Dispatched Crew</span>
                    </button>
                  ) : (
                    <button
                      onClick={() => {
                        onDispatchCrew(incident.id, selectedCrewId);
                        onClose();
                      }}
                      className="flex-1 py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-extrabold text-xs shadow-lg transition flex items-center justify-center gap-2"
                    >
                      <Send className="w-4 h-4" />
                      <span>Dispatch Field Crew Now</span>
                    </button>
                  )}

                  {incident.status === 'VERIFICATION_PENDING' && (
                    <button
                      onClick={() => {
                        onOpenVerification(incident);
                        onClose();
                      }}
                      className="px-4 py-3 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 font-bold text-xs border border-emerald-500/40 flex items-center gap-1.5 transition"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Verify Cleanliness</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
