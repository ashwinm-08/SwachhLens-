import React from 'react';
import { 
  PieChart, 
  Pie, 
  Cell, 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  CartesianGrid, 
  Legend 
} from 'recharts';
import { BarChart3, TrendingUp, ShieldCheck, Leaf, DollarSign } from 'lucide-react';
import type { IncidentCluster } from '../../types';

interface AnalyticsViewProps {
  incidents: IncidentCluster[];
}

export const AnalyticsView: React.FC<AnalyticsViewProps> = ({ incidents }) => {
  // Category data breakdown
  const categoryCounts: Record<string, number> = {};
  incidents.forEach(inc => {
    const cat = inc.aiDetection.primaryCategory;
    categoryCounts[cat] = (categoryCounts[cat] || 0) + 1;
  });

  const categoryData = Object.keys(categoryCounts).map(cat => ({
    name: cat.replace('_', ' '),
    count: categoryCounts[cat],
  }));

  const COLORS = ['#ef4444', '#f97316', '#eab308', '#38bdf8', '#a855f7', '#22c55e', '#64748b'];



  // Simulated Weekly Response Time Trend (Hours)
  const responseTrend = [
    { day: 'Mon', avgHours: 3.8, target: 4.0 },
    { day: 'Tue', avgHours: 3.2, target: 4.0 },
    { day: 'Wed', avgHours: 2.5, target: 4.0 },
    { day: 'Thu', avgHours: 2.1, target: 4.0 },
    { day: 'Fri', avgHours: 1.8, target: 4.0 },
    { day: 'Sat', avgHours: 1.5, target: 4.0 },
    { day: 'Sun', avgHours: 1.4, target: 4.0 },
  ];

  // Hotspot ward density
  const wardDensity = [
    { ward: 'Okhla Industrial', count: 12 },
    { ward: 'Sector 14 Educational', count: 9 },
    { ward: 'Ward 8 Central', count: 7 },
    { ward: 'Civil Lines', count: 5 },
    { ward: 'Nehru Complex', count: 4 },
  ];

  return (
    <div className="max-w-7xl mx-auto py-4 px-2 sm:px-4 space-y-6">
      {/* High-level KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-xl">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Duplicate Reports Filtered</span>
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-extrabold text-slate-100 font-mono mt-1">42%</div>
          <div className="text-[11px] text-emerald-400 mt-0.5">Vector deduplication saved ~18 redundant dispatches</div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-xl">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Avg Critical Response Time</span>
            <TrendingUp className="w-4 h-4 text-teal-400" />
          </div>
          <div className="text-2xl font-extrabold text-teal-400 font-mono mt-1">45 mins</div>
          <div className="text-[11px] text-slate-400 mt-0.5">Down from 4.2 hours pre-SwachhLens</div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-xl">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Waste Volume Recovered</span>
            <Leaf className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-extrabold text-emerald-400 font-mono mt-1">142 m³</div>
          <div className="text-[11px] text-slate-400 mt-0.5">~18.5 Tons CO2 emissions offset</div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-xl">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Municipal Cost Efficiency</span>
            <DollarSign className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-extrabold text-amber-400 font-mono mt-1">₹ 3.4 Lakhs</div>
          <div className="text-[11px] text-slate-400 mt-0.5">Saved in fuel & optimized crew routing</div>
        </div>
      </div>

      {/* Recharts Analytics Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Category Breakdown Pie Chart */}
        <div className="lg:col-span-6 bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl">
          <h3 className="text-sm font-bold text-slate-100 font-heading mb-4 flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-emerald-400" />
            Waste Category Distribution (AI Classified)
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={90}
                  paddingAngle={4}
                  dataKey="count"
                >
                  {categoryData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '0.5rem', color: '#fff' }}
                />
                <Legend wrapperStyle={{ color: '#94a3b8', fontSize: '11px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Weekly Response Time Bar Chart */}
        <div className="lg:col-span-6 bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl">
          <h3 className="text-sm font-bold text-slate-100 font-heading mb-4 flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-teal-400" />
            Weekly Average Cleanup Resolution Time (Hours)
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={responseTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="day" stroke="#94a3b8" fontSize={11} />
                <YAxis stroke="#94a3b8" fontSize={11} />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '0.5rem', color: '#fff' }} />
                <Bar dataKey="avgHours" fill="#10b981" radius={[4, 4, 0, 0]} name="Avg Resolution Time (h)" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Hotspot Ward Density */}
        <div className="lg:col-span-12 bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl">
          <h3 className="text-sm font-bold text-slate-100 font-heading mb-4 flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-amber-400" />
            Top Municipal Hotspot Zones (Incident Clustering Density)
          </h3>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={wardDensity} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis type="number" stroke="#94a3b8" fontSize={11} />
                <YAxis dataKey="ward" type="category" stroke="#94a3b8" fontSize={11} width={130} />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '0.5rem', color: '#fff' }} />
                <Bar dataKey="count" fill="#38bdf8" radius={[0, 4, 4, 0]} name="Incident Density" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};
