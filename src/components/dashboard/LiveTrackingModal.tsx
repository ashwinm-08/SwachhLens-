import React, { useState, useEffect } from 'react';
import type { IncidentCluster } from '../../types';
import { X, Navigation, Truck, MapPin, CheckCircle2 } from 'lucide-react';

interface LiveTrackingModalProps {
  incident: IncidentCluster;
  onClose: () => void;
  onArrived: (incidentId: string) => void;
}

export const LiveTrackingModal: React.FC<LiveTrackingModalProps> = ({
  incident,
  onClose,
  onArrived,
}) => {
  const [distanceMeters, setDistanceMeters] = useState(850);
  const [etaMinutes, setEtaMinutes] = useState(6);
  const speedKmh = 38;

  // Live countdown simulator
  useEffect(() => {
    const timer = setInterval(() => {
      setDistanceMeters(prev => {
        if (prev <= 50) {
          clearInterval(timer);
          return 0;
        }
        return prev - 40;
      });

      setEtaMinutes(Math.max(1, Math.ceil(distanceMeters / 150)));
    }, 1500);

    return () => clearInterval(timer);
  }, [distanceMeters]);

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-xl shadow-2xl overflow-hidden flex flex-col">
        {/* Header */}
        <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-900">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-teal-500/20 border border-teal-500/40 flex items-center justify-center text-teal-400">
              <Navigation className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-100 font-heading">
                Live GPS Field Telemetry
              </h3>
              <p className="text-xs text-slate-400 font-mono">
                Cluster {incident.clusterCode} • Crew: {incident.assignedCrew?.name || 'Sanitation Team'}
              </p>
            </div>
          </div>

          <button onClick={onClose} className="p-1.5 rounded-full bg-slate-800 text-slate-400 hover:text-slate-200">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Telemetry Display Grid */}
        <div className="p-5 space-y-5">
          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="bg-slate-950 p-3 rounded-2xl border border-slate-800">
              <div className="text-[10px] text-slate-500 uppercase font-semibold">ETA Arrival</div>
              <div className="text-xl font-extrabold text-teal-400 font-mono mt-1">
                {distanceMeters === 0 ? 'ARRIVED 🎯' : `${etaMinutes} mins`}
              </div>
            </div>

            <div className="bg-slate-950 p-3 rounded-2xl border border-slate-800">
              <div className="text-[10px] text-slate-500 uppercase font-semibold">Distance</div>
              <div className="text-xl font-extrabold text-slate-200 font-mono mt-1">
                {distanceMeters} m
              </div>
            </div>

            <div className="bg-slate-950 p-3 rounded-2xl border border-slate-800">
              <div className="text-[10px] text-slate-500 uppercase font-semibold">Speed</div>
              <div className="text-xl font-extrabold text-emerald-400 font-mono mt-1">
                {speedKmh} km/h
              </div>
            </div>
          </div>

          {/* Simulated Map Visualizer */}
          <div className="relative rounded-2xl overflow-hidden bg-slate-950 border border-slate-800 h-48 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:16px_16px] opacity-40"></div>
            
            {/* Route Vector Line */}
            <div className="relative w-full max-w-sm flex items-center justify-between px-6">
              {/* Vehicle Marker */}
              <div className="flex flex-col items-center gap-1 z-10">
                <div className="w-10 h-10 rounded-full bg-teal-500 text-slate-950 flex items-center justify-center font-bold shadow-lg shadow-teal-500/50 animate-bounce">
                  <Truck className="w-5 h-5" />
                </div>
                <span className="text-[10px] font-mono font-bold text-teal-300 bg-slate-900 px-2 py-0.5 rounded border border-slate-800">
                  {incident.assignedCrew?.leader || 'Crew Leader'}
                </span>
              </div>

              {/* Dotted Connection Line */}
              <div className="flex-1 mx-4 h-0.5 border-b-2 border-dashed border-teal-500/60 relative">
                <div 
                  className="absolute -top-1 h-2.5 w-2.5 rounded-full bg-teal-400 animate-ping"
                  style={{ left: `${Math.max(0, 100 - (distanceMeters / 8.5))}%` }}
                />
              </div>

              {/* Target Location Pin */}
              <div className="flex flex-col items-center gap-1 z-10">
                <div className="w-10 h-10 rounded-full bg-red-500 text-white flex items-center justify-center font-bold shadow-lg shadow-red-500/50">
                  <MapPin className="w-5 h-5" />
                </div>
                <span className="text-[10px] font-mono font-bold text-red-400 bg-slate-900 px-2 py-0.5 rounded border border-slate-800">
                  Incident Site
                </span>
              </div>
            </div>
          </div>

          {/* Action to Mark Arrived */}
          <button
            onClick={() => {
              onArrived(incident.id);
              onClose();
            }}
            className="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs shadow-lg transition flex items-center justify-center gap-2"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>Confirm Crew Arrival & Ready for Verification</span>
          </button>
        </div>
      </div>
    </div>
  );
};
