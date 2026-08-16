import React, { useState } from 'react';
import type { IncidentCluster } from '../../types';
import { 
  Layers, 
  MapPin, 
  Clock, 
  ChevronRight, 
  Search, 
  CheckCircle2,
  Navigation
} from 'lucide-react';

interface IncidentQueueProps {
  incidents: IncidentCluster[];
  selectedIncidentId?: string;
  onSelectIncident: (id: string) => void;
  onOpenTracking: (incident: IncidentCluster) => void;
  onOpenVerification: (incident: IncidentCluster) => void;
}

export const IncidentQueue: React.FC<IncidentQueueProps> = ({
  incidents,
  selectedIncidentId,
  onSelectIncident,
  onOpenTracking,
  onOpenVerification,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [tierFilter, setTierFilter] = useState<string>('ALL');
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [sortBy, setSortBy] = useState<'priority' | 'duplicates' | 'newest'>('priority');

  // Filter & Sort Logic
  const filteredIncidents = incidents
    .filter(inc => {
      const matchesSearch = inc.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            inc.clusterCode.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            inc.primaryReport.location.address.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesTier = tierFilter === 'ALL' || inc.priority.tier === tierFilter;
      const matchesCategory = categoryFilter === 'ALL' || inc.aiDetection.primaryCategory === categoryFilter;
      const matchesStatus = statusFilter === 'ALL' || inc.status === statusFilter;
      return matchesSearch && matchesTier && matchesCategory && matchesStatus;
    })
    .sort((a, b) => {
      if (sortBy === 'priority') return b.priority.finalScore - a.priority.finalScore;
      if (sortBy === 'duplicates') return b.duplicateCount - a.duplicateCount;
      if (sortBy === 'newest') return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      return 0;
    });

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-xl flex flex-col h-full">
      {/* Header & Filter Controls */}
      <div className="space-y-3 mb-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-bold text-slate-100 font-heading">
              Priority Incident Queue
            </h3>
            <span className="px-2 py-0.5 rounded-full bg-slate-800 border border-slate-700 text-slate-300 text-xs font-mono font-bold">
              {filteredIncidents.length}
            </span>
          </div>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="bg-slate-950 border border-slate-800 rounded-xl px-2.5 py-1 text-xs text-slate-200 focus:outline-none font-medium"
          >
            <option value="priority">Sort: Highest Priority</option>
            <option value="duplicates">Sort: Most Duplicates</option>
            <option value="newest">Sort: Newest First</option>
          </select>
        </div>

        {/* Search Bar */}
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search incident, location, code..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-1.5 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500"
          />
        </div>

        {/* Filter Pills */}
        <div className="flex flex-wrap gap-1.5 text-[11px]">
          <select
            value={tierFilter}
            onChange={(e) => setTierFilter(e.target.value)}
            className="bg-slate-950 border border-slate-800 rounded-lg px-2 py-1 text-slate-300 focus:outline-none font-mono"
          >
            <option value="ALL">All Tiers</option>
            <option value="CRITICAL">🔴 Critical</option>
            <option value="HIGH">🟠 High</option>
            <option value="MEDIUM">🟡 Medium</option>
          </select>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="bg-slate-950 border border-slate-800 rounded-lg px-2 py-1 text-slate-300 focus:outline-none"
          >
            <option value="ALL">All Categories</option>
            <option value="HAZARDOUS">Hazardous</option>
            <option value="BIO_WASTE">Bio-Waste</option>
            <option value="CONSTRUCTION">Construction</option>
            <option value="DRAIN_BLOCKAGE">Drain Blockage</option>
            <option value="E_WASTE">E-Waste</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-slate-950 border border-slate-800 rounded-lg px-2 py-1 text-slate-300 focus:outline-none"
          >
            <option value="ALL">All Statuses</option>
            <option value="CLUSTERED">Clustered</option>
            <option value="DISPATCHED">Dispatched</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="VERIFICATION_PENDING">Verification Pending</option>
            <option value="RESOLVED">Resolved</option>
          </select>
        </div>
      </div>

      {/* Incident Queue List */}
      <div className="flex-1 overflow-y-auto space-y-3 pr-1">
        {filteredIncidents.length === 0 ? (
          <div className="text-center py-10 text-slate-500 text-xs">
            No incidents matching filters.
          </div>
        ) : (
          filteredIncidents.map((inc) => {
            const isSelected = inc.id === selectedIncidentId;
            const isCritical = inc.priority.tier === 'CRITICAL';
            const isHigh = inc.priority.tier === 'HIGH';

            return (
              <div
                key={inc.id}
                onClick={() => onSelectIncident(inc.id)}
                className={`p-3.5 rounded-2xl border transition-all cursor-pointer relative ${
                  isSelected
                    ? 'bg-slate-800/90 border-emerald-500 ring-2 ring-emerald-500/20 shadow-xl'
                    : isCritical
                    ? 'bg-slate-950 border-red-500/30 hover:border-red-500/60'
                    : 'bg-slate-950 border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-emerald-400">
                      {inc.clusterCode}
                    </span>
                    {inc.duplicateCount > 1 && (
                      <span className="px-1.5 py-0.5 rounded bg-teal-500/20 text-teal-300 text-[10px] font-mono font-semibold flex items-center gap-1 border border-teal-500/30">
                        <Layers className="w-3 h-3" />
                        {inc.duplicateCount} merged
                      </span>
                    )}
                  </div>

                  {/* Priority Score Pill */}
                  <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold font-mono ${
                    isCritical ? 'bg-red-500/20 text-red-400 border border-red-500/40 animate-pulse' :
                    isHigh ? 'bg-orange-500/20 text-orange-400 border border-orange-500/40' :
                    'bg-yellow-500/20 text-yellow-400 border border-yellow-500/40'
                  }`}>
                    {inc.priority.tier} ({inc.priority.finalScore}/100)
                  </span>
                </div>

                {/* Title & Category */}
                <h4 className="text-xs font-bold text-slate-100 line-clamp-1 mb-1">
                  {inc.title}
                </h4>

                <p className="text-[11px] text-slate-400 flex items-center gap-1 mb-2 line-clamp-1">
                  <MapPin className="w-3 h-3 text-slate-500 shrink-0" />
                  {inc.primaryReport.location.address}
                </p>

                {/* AI Detection Summary Badges */}
                <div className="flex flex-wrap items-center gap-1.5 text-[10px] mb-3">
                  <span className="px-2 py-0.5 rounded bg-slate-900 text-slate-300 font-mono border border-slate-800">
                    {inc.aiDetection.primaryCategory}
                  </span>

                  <span className="px-2 py-0.5 rounded bg-slate-900 text-slate-400 border border-slate-800">
                    Vol: {inc.aiDetection.volumeCategory}
                  </span>

                  <span className="px-2 py-0.5 rounded bg-slate-900 text-slate-400 border border-slate-800">
                    {inc.primaryReport.location.sensitivity.replace('_', ' ')}
                  </span>
                </div>

                {/* Action Buttons Bar */}
                <div className="flex items-center justify-between pt-2 border-t border-slate-800/80 text-xs">
                  <div className="text-[10px] text-slate-500 flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {new Date(inc.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </div>

                  <div className="flex items-center gap-2">
                    {inc.status === 'DISPATCHED' && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onOpenTracking(inc);
                        }}
                        className="px-2.5 py-1 rounded-lg bg-teal-500/20 hover:bg-teal-500/30 text-teal-300 text-[11px] font-bold border border-teal-500/40 flex items-center gap-1 transition"
                      >
                        <Navigation className="w-3 h-3" />
                        Live Track
                      </button>
                    )}

                    {inc.status === 'VERIFICATION_PENDING' && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onOpenVerification(inc);
                        }}
                        className="px-2.5 py-1 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 text-[11px] font-bold border border-emerald-500/40 flex items-center gap-1 transition"
                      >
                        <CheckCircle2 className="w-3 h-3" />
                        Verify Clean
                      </button>
                    )}

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectIncident(inc.id);
                      }}
                      className="px-2.5 py-1 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-[11px] font-extrabold flex items-center gap-1 transition shadow"
                    >
                      Inspect AI
                      <ChevronRight className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
