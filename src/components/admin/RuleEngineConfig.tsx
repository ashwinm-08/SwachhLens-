import React from 'react';
import type { PriorityWeights } from '../../types';
import { Sliders, RotateCcw, Sparkles, AlertTriangle } from 'lucide-react';


interface RuleEngineConfigProps {
  weights: PriorityWeights;
  onUpdateWeights: (newWeights: PriorityWeights) => void;
  onResetWeights: () => void;
  totalIncidentsCount: number;
}

export const RuleEngineConfig: React.FC<RuleEngineConfigProps> = ({
  weights,
  onUpdateWeights,
  onResetWeights,
  totalIncidentsCount,
}) => {
  const handleSliderChange = (key: keyof PriorityWeights, value: number) => {
    onUpdateWeights({
      ...weights,
      [key]: value,
    });
  };

  const weightSum = Math.round(
    (weights.volumeWeight + weights.locationWeight + weights.frequencyWeight + weights.ageWeight) * 100
  );

  return (
    <div className="max-w-4xl mx-auto py-4 px-2 sm:px-4 space-y-6">
      {/* Header Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
              <Sliders className="w-5 h-5" />
            </div>
            <h2 className="text-lg font-bold text-slate-100 font-heading">
              Rule Engine & Multi-Factor Scoring Configurator
            </h2>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Adjust the weights and escalation rules below to dynamically re-prioritize all {totalIncidentsCount} active city incidents in real time.
          </p>
        </div>

        <button
          onClick={onResetWeights}
          className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold transition border border-slate-700"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset Defaults</span>
        </button>
      </div>

      {/* Main Priority Weights Formula Card */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-6">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <h3 className="text-sm font-bold text-slate-100 font-heading flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-emerald-400" />
            Base Priority Scoring Weights ({weightSum}% Total Weight)
          </h3>
          <span className="font-mono text-xs text-slate-400">
            P = (W₁×Vol) + (W₂×Loc) + (W₃×Freq) + (W₄×Age)
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* 1. Volume Weight Slider */}
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-200">
                1. Waste Volume Weight (W₁)
              </label>
              <span className="font-mono font-bold text-emerald-400 text-sm">
                {Math.round(weights.volumeWeight * 100)}%
              </span>
            </div>
            <input
              type="range"
              min="0.05"
              max="0.60"
              step="0.05"
              value={weights.volumeWeight}
              onChange={(e) => handleSliderChange('volumeWeight', parseFloat(e.target.value))}
              className="w-full accent-emerald-500 cursor-pointer"
            />
            <p className="text-[11px] text-slate-400">
              Evaluates estimated cubic meters ($m^3$) of waste accumulation.
            </p>
          </div>

          {/* 2. Location Sensitivity Weight Slider */}
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-200">
                2. Location Sensitivity Weight (W₂)
              </label>
              <span className="font-mono font-bold text-emerald-400 text-sm">
                {Math.round(weights.locationWeight * 100)}%
              </span>
            </div>
            <input
              type="range"
              min="0.05"
              max="0.60"
              step="0.05"
              value={weights.locationWeight}
              onChange={(e) => handleSliderChange('locationWeight', parseFloat(e.target.value))}
              className="w-full accent-emerald-500 cursor-pointer"
            />
            <p className="text-[11px] text-slate-400">
              Evaluates proximity to schools, hospitals, and water drainage infrastructure.
            </p>
          </div>

          {/* 3. Frequency / Deduplication Weight Slider */}
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-200">
                3. Citizen Complaint Frequency Weight (W₃)
              </label>
              <span className="font-mono font-bold text-emerald-400 text-sm">
                {Math.round(weights.frequencyWeight * 100)}%
              </span>
            </div>
            <input
              type="range"
              min="0.05"
              max="0.60"
              step="0.05"
              value={weights.frequencyWeight}
              onChange={(e) => handleSliderChange('frequencyWeight', parseFloat(e.target.value))}
              className="w-full accent-emerald-500 cursor-pointer"
            />
            <p className="text-[11px] text-slate-400">
              Evaluates vector-deduplicated citizen report clusters in 500m radius.
            </p>
          </div>

          {/* 4. Age Weight Slider */}
          <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-200">
                4. Report Elapsed Age Weight (W₄)
              </label>
              <span className="font-mono font-bold text-emerald-400 text-sm">
                {Math.round(weights.ageWeight * 100)}%
              </span>
            </div>
            <input
              type="range"
              min="0.05"
              max="0.60"
              step="0.05"
              value={weights.ageWeight}
              onChange={(e) => handleSliderChange('ageWeight', parseFloat(e.target.value))}
              className="w-full accent-emerald-500 cursor-pointer"
            />
            <p className="text-[11px] text-slate-400">
              Gradually escalates unhandled complaints over a 48-hour window.
            </p>
          </div>
        </div>
      </div>

      {/* Business Rule Escalation Boosts Card */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4">
        <h3 className="text-sm font-bold text-slate-100 font-heading flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-amber-400" />
          Business Rule Escalation Boosts (Point Additions)
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-200">Hazardous Chemical</span>
              <span className="text-xs font-mono font-bold text-red-400">+{weights.hazardousBoost} pts</span>
            </div>
            <input
              type="range"
              min="0"
              max="50"
              step="5"
              value={weights.hazardousBoost}
              onChange={(e) => handleSliderChange('hazardousBoost', parseInt(e.target.value))}
              className="w-full accent-red-500 cursor-pointer"
            />
          </div>

          <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-200">Biohazard Medical</span>
              <span className="text-xs font-mono font-bold text-amber-400">+{weights.bioWasteBoost} pts</span>
            </div>
            <input
              type="range"
              min="0"
              max="50"
              step="5"
              value={weights.bioWasteBoost}
              onChange={(e) => handleSliderChange('bioWasteBoost', parseInt(e.target.value))}
              className="w-full accent-amber-500 cursor-pointer"
            />
          </div>

          <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-200">Drain Obstruction</span>
              <span className="text-xs font-mono font-bold text-teal-400">+{weights.drainBlockageBoost} pts</span>
            </div>
            <input
              type="range"
              min="0"
              max="50"
              step="5"
              value={weights.drainBlockageBoost}
              onChange={(e) => handleSliderChange('drainBlockageBoost', parseInt(e.target.value))}
              className="w-full accent-teal-500 cursor-pointer"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
