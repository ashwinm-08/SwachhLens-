import React from 'react';
import { 
  Smartphone, 
  LayoutDashboard, 
  Sliders, 
  BarChart3, 
  RotateCcw,
  PlusCircle,
  AlertOctagon,
  Globe2,
  Sparkles
} from 'lucide-react';

interface NavbarProps {
  currentTab: 'citizen' | 'dashboard' | 'rules' | 'analytics';
  setCurrentTab: (tab: 'citizen' | 'dashboard' | 'rules' | 'analytics') => void;
  criticalCount: number;
  totalIncidents: number;
  onResetData: () => void;
  onQuickReport: () => void;
  onInjectEmergency: () => void;
  apiConnected: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentTab,
  setCurrentTab,
  criticalCount,
  totalIncidents,
  onResetData,
  onQuickReport,
  onInjectEmergency,
  apiConnected,
}) => {
  return (
    <header className="sticky top-0 z-40 bg-slate-950/90 backdrop-blur-xl border-b border-slate-800/80 text-slate-100 px-4 py-3 shadow-2xl">
      <div className="max-w-7xl mx-auto flex flex-col lg:flex-row items-center justify-between gap-3">
        {/* Brand & Tagline */}
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-emerald-500 via-teal-500 to-cyan-500 flex items-center justify-center text-slate-950 font-bold shadow-lg shadow-emerald-500/25 ring-2 ring-emerald-500/30">
            <span className="text-2xl animate-pulse">🌍</span>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-black tracking-tight bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400 bg-clip-text text-transparent font-heading">
                SwachhLens
              </h1>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 font-mono font-bold uppercase tracking-wider flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-emerald-400" />
                AI Decision Engine v2.4
              </span>
            </div>
            <p className="text-xs text-slate-400 font-medium">
              Every Waste Report Becomes an Intelligent Action
            </p>
          </div>
        </div>

        {/* View Switcher Tabs */}
        <nav className="flex items-center p-1.5 bg-slate-900/90 border border-slate-800/80 rounded-2xl shadow-inner">
          <button
            onClick={() => setCurrentTab('citizen')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              currentTab === 'citizen'
                ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 shadow-lg shadow-emerald-500/30 scale-105'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
            }`}
          >
            <Smartphone className="w-4 h-4" />
            <span>Citizen App (SEE)</span>
          </button>

          <button
            onClick={() => setCurrentTab('dashboard')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer relative ${
              currentTab === 'dashboard'
                ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 shadow-lg shadow-emerald-500/30 scale-105'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
            }`}
          >
            <LayoutDashboard className="w-4 h-4" />
            <span>Command Center (ACT)</span>
            {criticalCount > 0 && (
              <span className="ml-1 px-1.5 py-0.5 text-[10px] bg-red-500 text-white rounded-full font-extrabold font-mono animate-pulse">
                {criticalCount}
              </span>
            )}
          </button>

          <button
            onClick={() => setCurrentTab('rules')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              currentTab === 'rules'
                ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 shadow-lg shadow-emerald-500/30 scale-105'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
            }`}
          >
            <Sliders className="w-4 h-4" />
            <span>Rule Engine</span>
          </button>

          <button
            onClick={() => setCurrentTab('analytics')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              currentTab === 'analytics'
                ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 shadow-lg shadow-emerald-500/30 scale-105'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
            }`}
          >
            <BarChart3 className="w-4 h-4" />
            <span>Analytics</span>
          </button>
        </nav>

        {/* Status & Quick Actions */}
        <div className="flex items-center gap-2 flex-wrap">
          {/* Inject Emergency Trigger */}
          <button
            onClick={onInjectEmergency}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-red-500/20 hover:bg-red-500/30 border border-red-500/40 text-red-300 text-xs font-bold transition cursor-pointer"
            title="Simulate immediate emergency chemical hazard report"
          >
            <AlertOctagon className="w-3.5 h-3.5 text-red-400 animate-pulse" />
            <span className="hidden sm:inline">Simulate Hazard</span>
          </button>

          {/* Quick New Report Button */}
          <button
            onClick={onQuickReport}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-teal-500/20 hover:bg-teal-500/30 border border-teal-500/40 text-teal-300 text-xs font-bold transition cursor-pointer"
            title="Open Citizen Report Form"
          >
            <PlusCircle className="w-3.5 h-3.5 text-teal-400" />
            <span>New Report</span>
          </button>

          {/* Reset Demo Data */}
          <button
            onClick={onResetData}
            className="p-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-slate-200 transition border border-slate-800 cursor-pointer"
            title="Reset Mock Dataset"
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          {/* API Backend Connection Indicator */}
          <div className="hidden xl:flex items-center gap-2 pl-3 border-l border-slate-800 text-[11px]">
            <span className={`flex items-center gap-1.5 font-mono px-2 py-1 rounded-lg border ${
              apiConnected 
                ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30' 
                : 'bg-slate-900 text-slate-400 border-slate-800'
            }`}>
              <Globe2 className="w-3.5 h-3.5" />
              REST API: {apiConnected ? 'ONLINE (5000)' : 'STANDALONE'}
            </span>
            <span className="text-slate-400 font-mono">
              <strong className="text-slate-200">{totalIncidents}</strong> Incidents
            </span>
          </div>
        </div>
      </div>
    </header>
  );
};
