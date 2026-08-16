import React, { useState } from 'react';
import type { IncidentCluster, FieldCrew } from '../../types';
import { IncidentMap } from './IncidentMap';
import { IncidentQueue } from './IncidentQueue';
import { 
  AlertTriangle, 
  CheckCircle2, 
  Clock, 
  MapPin, 
  Layers, 
  ShieldAlert, 
  Flame
} from 'lucide-react';

interface MunicipalDashboardProps {
  incidents: IncidentCluster[];
  crews: FieldCrew[];
  selectedIncidentId?: string;
  onSelectIncident: (id: string) => void;
  onOpenTracking: (incident: IncidentCluster) => void;
  onOpenVerification: (incident: IncidentCluster) => void;
}

export const MunicipalDashboard: React.FC<MunicipalDashboardProps> = ({
  incidents,
  crews,
  selectedIncidentId,
  onSelectIncident,
  onOpenTracking,
  onOpenVerification,
}) => {
  const [showSensitiveZones, setShowSensitiveZones] = useState<boolean>(true);
  const [showHotspots, setShowHotspots] = useState<boolean>(true);

  // Key KPI stats
  const criticalCount = incidents.filter(i => i.priority.tier === 'CRITICAL').length;
  const resolvedCount = incidents.filter(i => i.status === 'RESOLVED').length;
  const dispatchedCount = incidents.filter(i => i.status === 'DISPATCHED' || i.status === 'IN_PROGRESS').length;

  return (
    <div className="max-w-7xl mx-auto py-4 px-2 sm:px-4 space-y-4">
      {/* Top Operational KPI Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-3.5 shadow-xl flex items-center justify-between">
          <div>
            <div className="text-[11px] font-semibold text-slate-400">Critical Incidents</div>
            <div className="text-xl font-extrabold text-red-400 font-mono mt-0.5 flex items-center gap-1.5">
              {criticalCount}
              {criticalCount > 0 && <span className="w-2 h-2 rounded-full bg-red-500 animate-ping" />}
            </div>
          </div>
          <div className="w-9 h-9 rounded-xl bg-red-500/20 border border-red-500/30 flex items-center justify-center text-red-400">
            <AlertTriangle className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-3.5 shadow-xl flex items-center justify-between">
          <div>
            <div className="text-[11px] font-semibold text-slate-400">Active Dispatches</div>
            <div className="text-xl font-extrabold text-teal-400 font-mono mt-0.5">
              {dispatchedCount} Crews
            </div>
          </div>
          <div className="w-9 h-9 rounded-xl bg-teal-500/20 border border-teal-500/30 flex items-center justify-center text-teal-400">
            <Clock className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-3.5 shadow-xl flex items-center justify-between">
          <div>
            <div className="text-[11px] font-semibold text-slate-400">Resolved Cleanups</div>
            <div className="text-xl font-extrabold text-emerald-400 font-mono mt-0.5">
              {resolvedCount}
            </div>
          </div>
          <div className="w-9 h-9 rounded-xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-3.5 shadow-xl flex items-center justify-between">
          <div>
            <div className="text-[11px] font-semibold text-slate-400">Available Fleets</div>
            <div className="text-xl font-extrabold text-slate-100 font-mono mt-0.5">
              {crews.filter(c => c.available).length} / {crews.length}
            </div>
          </div>
          <div className="w-9 h-9 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-300">
            <Layers className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Main Grid: Left Priority Queue, Right Map */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 h-[650px]">
        {/* Left Column: Priority Incident Queue (5 cols) */}
        <div className="lg:col-span-5 h-full">
          <IncidentQueue
            incidents={incidents}
            selectedIncidentId={selectedIncidentId}
            onSelectIncident={onSelectIncident}
            onOpenTracking={onOpenTracking}
            onOpenVerification={onOpenVerification}
          />
        </div>

        {/* Right Column: Leaflet Map & Layer Controls (7 cols) */}
        <div className="lg:col-span-7 h-full flex flex-col space-y-3">
          {/* Map Layer Controls Bar */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              <span className="font-bold text-slate-300 flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-emerald-400" />
                Live Geospatial Command Map
              </span>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => setShowSensitiveZones(!showSensitiveZones)}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px] font-semibold transition ${
                  showSensitiveZones
                    ? 'bg-sky-500/20 text-sky-300 border-sky-500/40'
                    : 'bg-slate-950 text-slate-500 border-slate-800'
                }`}
              >
                <ShieldAlert className="w-3.5 h-3.5" />
                <span>Sensitive Zones (Schools/Hospitals)</span>
              </button>

              <button
                onClick={() => setShowHotspots(!showHotspots)}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px] font-semibold transition ${
                  showHotspots
                    ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                    : 'bg-slate-950 text-slate-500 border-slate-800'
                }`}
              >
                <Flame className="w-3.5 h-3.5" />
                <span>Hotspot Rings</span>
              </button>
            </div>
          </div>

          {/* Leaflet Map View */}
          <div className="flex-1">
            <IncidentMap
              incidents={incidents}
              crews={crews}
              selectedIncidentId={selectedIncidentId}
              onSelectIncident={onSelectIncident}
              showSensitiveZones={showSensitiveZones}
              showHotspots={showHotspots}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
