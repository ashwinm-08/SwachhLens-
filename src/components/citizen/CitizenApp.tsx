import React, { useState } from 'react';
import { 
  Camera, 
  Upload, 
  MapPin, 
  Sparkles, 
  CheckCircle2, 
  Clock, 
  Trophy, 
  ShieldAlert, 
  Send,
  Zap,
  Mic
} from 'lucide-react';
import type { 
  WasteCategory, 
  WasteVolumeCategory, 
  LocationSensitivityType, 
  PriorityWeights, 
  CitizenReport,
  IncidentCluster
} from '../../types';
import { 
  PRESET_WASTE_PHOTOS, 
  MOCK_LEADERBOARD 
} from '../../data/mockData';
import { 
  calculatePriorityScore, 
  simulateAIVisionAnalysis,
  getSensitivityNumericScore
} from '../../services/aiEngine';
import confetti from 'canvas-confetti';

interface CitizenAppProps {
  weights: PriorityWeights;
  onSubmitNewReport: (newReport: Partial<CitizenReport>, presetCategory?: WasteCategory, presetVolume?: WasteVolumeCategory) => void;
  userReports: IncidentCluster[];
}

export const CitizenApp: React.FC<CitizenAppProps> = ({
  weights,
  onSubmitNewReport,
  userReports,
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'report' | 'my-reports' | 'leaderboard'>('report');
  
  // Form State
  const [selectedPresetIndex, setSelectedPresetIndex] = useState<number>(0);
  const [customImage, setCustomImage] = useState<string | null>(null);
  const [comment, setComment] = useState<string>(PRESET_WASTE_PHOTOS[0].comment);
  const [sensitivity, setSensitivity] = useState<LocationSensitivityType>(PRESET_WASTE_PHOTOS[0].sensitivity);
  const [address, setAddress] = useState<string>(PRESET_WASTE_PHOTOS[0].address);
  const [isScanning, setIsScanning] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [submittedMessage, setSubmittedMessage] = useState<string | null>(null);

  const activePhoto = customImage || PRESET_WASTE_PHOTOS[selectedPresetIndex].url;
  const activeCategory = PRESET_WASTE_PHOTOS[selectedPresetIndex]?.category || 'PLASTIC';
  const activeVolume = PRESET_WASTE_PHOTOS[selectedPresetIndex]?.volume || 'MEDIUM';

  // Real-time AI preview computation
  const aiDetection = simulateAIVisionAnalysis(activePhoto, activeCategory, activeVolume);
  const sensScore = getSensitivityNumericScore(sensitivity);
  const priorityPreview = calculatePriorityScore(
    activeVolume,
    sensScore,
    3, // simulated near reports
    1,
    [activeCategory],
    weights
  );

  const handleSelectPreset = (idx: number) => {
    setSelectedPresetIndex(idx);
    setCustomImage(null);
    const preset = PRESET_WASTE_PHOTOS[idx];
    setComment(preset.comment);
    setAddress(preset.address);
    setSensitivity(preset.sensitivity);
    
    // Trigger brief scanning effect
    setIsScanning(true);
    setTimeout(() => setIsScanning(false), 900);
  };

  const handleCustomImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onload = (uploadEvent) => {
        setCustomImage(uploadEvent.target?.result as string);
        setIsScanning(true);
        setTimeout(() => setIsScanning(false), 1200);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    setTimeout(() => {
      setIsSubmitting(false);
      
      onSubmitNewReport(
        {
          userComment: comment,
          location: {
            address: address,
            neighborhood: 'Central Zone',
            latitude: 28.6140 + (Math.random() - 0.5) * 0.04,
            longitude: 77.2100 + (Math.random() - 0.5) * 0.04,
            sensitivity: sensitivity,
            sensitivityScore: sensScore,
          },
          imageUrl: activePhoto,
        },
        activeCategory,
        activeVolume
      );

      // Trigger celebratory confetti for civic action
      confetti({
        particleCount: 80,
        spread: 60,
        origin: { y: 0.8 },
      });

      setSubmittedMessage(`🎉 Report Submitted! SwachhLens AI detected nearby complaints and assigned Incident Cluster #${Math.floor(1000 + Math.random() * 9000)}. +50 Eco Points awarded!`);
      
      setTimeout(() => {
        setSubmittedMessage(null);
        setActiveSubTab('my-reports');
      }, 3000);
    }, 1200);
  };

  return (
    <div className="max-w-4xl mx-auto py-4 px-2 sm:px-4">
      {/* Citizen Header Profile */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 mb-6 shadow-xl flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="relative">
            <img 
              src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80" 
              alt="Citizen Avatar"
              className="w-12 h-12 rounded-full object-cover ring-2 ring-emerald-500/50"
            />
            <span className="absolute -bottom-1 -right-1 bg-emerald-500 text-slate-950 text-[10px] font-bold px-1.5 py-0.5 rounded-full border border-slate-900">
              #1
            </span>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold text-slate-100 font-heading">Aarav Patel</h2>
              <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-semibold">
                Eco Sentinel
              </span>
            </div>
            <p className="text-xs text-slate-400">Delhi Ward 14 Resident • 28 Reports Cleaned</p>
          </div>
        </div>

        <div className="flex items-center gap-4 text-xs">
          <div className="bg-slate-950/80 px-3 py-2 rounded-xl border border-slate-800 flex items-center gap-2">
            <Trophy className="w-4 h-4 text-amber-400" />
            <div>
              <div className="text-slate-400 text-[10px]">Eco Points</div>
              <div className="text-slate-100 font-bold font-mono text-sm">1,250 XP</div>
            </div>
          </div>

          <div className="bg-slate-950/80 px-3 py-2 rounded-xl border border-slate-800 flex items-center gap-2">
            <Zap className="w-4 h-4 text-emerald-400" />
            <div>
              <div className="text-slate-400 text-[10px]">Active Streak</div>
              <div className="text-emerald-400 font-bold font-mono text-sm">7 Days 🔥</div>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex items-center justify-between border-b border-slate-800 mb-6">
        <div className="flex gap-2">
          <button
            onClick={() => setActiveSubTab('report')}
            className={`flex items-center gap-2 px-4 py-2.5 font-semibold text-sm border-b-2 transition-all ${
              activeSubTab === 'report'
                ? 'border-emerald-500 text-emerald-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Camera className="w-4 h-4" />
            <span>1-Tap Report (SEE)</span>
          </button>

          <button
            onClick={() => setActiveSubTab('my-reports')}
            className={`flex items-center gap-2 px-4 py-2.5 font-semibold text-sm border-b-2 transition-all ${
              activeSubTab === 'my-reports'
                ? 'border-emerald-500 text-emerald-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Clock className="w-4 h-4" />
            <span>My Incident Track ({userReports.length})</span>
          </button>

          <button
            onClick={() => setActiveSubTab('leaderboard')}
            className={`flex items-center gap-2 px-4 py-2.5 font-semibold text-sm border-b-2 transition-all ${
              activeSubTab === 'leaderboard'
                ? 'border-emerald-500 text-emerald-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Trophy className="w-4 h-4" />
            <span>Civic Leaderboard</span>
          </button>
        </div>
      </div>

      {/* SUB-TAB 1: REPORT WASTE */}
      {activeSubTab === 'report' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: Photo Capture & Preset Samples */}
          <div className="lg:col-span-7 space-y-5">
            {/* Success Alert Banner */}
            {submittedMessage && (
              <div className="p-4 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 text-sm flex items-start gap-3 animate-bounce">
                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                <div>{submittedMessage}</div>
              </div>
            )}

            {/* Photo Capture Preview Box with AI Scan Overlay */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-xl">
              <div className="flex items-center justify-between mb-3">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
                  <Camera className="w-4 h-4 text-emerald-400" />
                  Visual Evidence Capture
                </label>
                <span className="text-[11px] text-emerald-400 flex items-center gap-1 font-mono">
                  <Sparkles className="w-3.5 h-3.5 animate-spin" />
                  AI Vision Active
                </span>
              </div>

              <div className="relative rounded-xl overflow-hidden bg-slate-950 aspect-[4/3] border border-slate-800 group">
                <img 
                  src={activePhoto} 
                  alt="Waste capture"
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />

                {/* Animated AI Scanning Line */}
                {isScanning && (
                  <div className="absolute inset-x-0 h-1 bg-gradient-to-r from-transparent via-emerald-400 to-transparent animate-scanline shadow-lg shadow-emerald-400/50" />
                )}

                {/* Simulated AI Bounding Box Overlay */}
                <div 
                  className="absolute border-2 border-emerald-400/90 rounded-lg animate-bbox p-2 backdrop-blur-[2px]"
                  style={{
                    left: `${aiDetection.boundingBoxes[0].x}%`,
                    top: `${aiDetection.boundingBoxes[0].y}%`,
                    width: `${aiDetection.boundingBoxes[0].width}%`,
                    height: `${aiDetection.boundingBoxes[0].height}%`,
                  }}
                >
                  <div className="absolute -top-7 left-0 bg-slate-950/90 border border-emerald-500/50 text-emerald-300 text-[10px] font-mono font-bold px-2 py-0.5 rounded shadow flex items-center gap-1">
                    <Sparkles className="w-3 h-3 text-emerald-400" />
                    {aiDetection.boundingBoxes[0].label} ({Math.round(aiDetection.confidence * 100)}%)
                  </div>
                </div>

                {/* AI Detection Info Badge Bar */}
                <div className="absolute bottom-3 inset-x-3 bg-slate-950/90 backdrop-blur-md border border-slate-800 rounded-xl p-2.5 flex items-center justify-between text-xs text-slate-200 shadow-xl">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-semibold font-mono text-[11px]">
                      {aiDetection.primaryCategory}
                    </span>
                    <span className="text-slate-400 text-[11px]">
                      Vol: <strong className="text-slate-200">{aiDetection.volumeCategory}</strong> (~{aiDetection.estimatedVolumeM3} m³)
                    </span>
                  </div>

                  <div className="text-[11px] font-mono text-slate-400">
                    Confidence: <span className="text-emerald-400 font-bold">{Math.round(aiDetection.confidence * 100)}%</span>
                  </div>
                </div>
              </div>

              {/* Upload Custom File option */}
              <div className="mt-3 flex items-center justify-between">
                <label className="cursor-pointer flex items-center gap-2 text-xs font-semibold text-slate-300 bg-slate-800 hover:bg-slate-700 px-3 py-2 rounded-xl transition border border-slate-700">
                  <Upload className="w-4 h-4 text-emerald-400" />
                  <span>Upload Custom Photo</span>
                  <input 
                    type="file" 
                    accept="image/*" 
                    className="hidden" 
                    onChange={handleCustomImageUpload}
                  />
                </label>
                <span className="text-[11px] text-slate-500">Auto GPS metadata enabled</span>
              </div>
            </div>

            {/* Presets Gallery Quick Selector */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-xl">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 mb-3 flex items-center justify-between">
                <span>Select Demo Scenario Photo:</span>
                <span className="text-[11px] text-slate-500 font-normal">Click to test different waste types</span>
              </h3>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {PRESET_WASTE_PHOTOS.map((preset, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleSelectPreset(idx)}
                    className={`relative rounded-xl overflow-hidden border text-left transition-all p-1.5 flex flex-col ${
                      selectedPresetIndex === idx && !customImage
                        ? 'border-emerald-500 bg-emerald-500/10 ring-2 ring-emerald-500/30'
                        : 'border-slate-800 bg-slate-950 hover:border-slate-700'
                    }`}
                  >
                    <img 
                      src={preset.url} 
                      alt={preset.title}
                      className="w-full h-20 object-cover rounded-lg mb-1.5"
                    />
                    <div className="text-[11px] font-semibold text-slate-200 truncate">{preset.title}</div>
                    <div className="text-[10px] text-slate-400 font-mono mt-0.5">{preset.category}</div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Incident Data, Priority Calculation & Submit */}
          <div className="lg:col-span-5 space-y-5">
            <form onSubmit={handleSubmit} className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-xl space-y-4">
              <h3 className="text-sm font-bold text-slate-100 font-heading flex items-center justify-between">
                <span>Incident Metadata</span>
                <span className="text-xs text-slate-400 font-normal">Layer 1: SEE</span>
              </h3>

              {/* Address / Location Tagging */}
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1.5 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-emerald-400" />
                  GPS Location & Address
                </label>
                <input 
                  type="text" 
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-emerald-500"
                  required
                />
              </div>

              {/* Location Sensitivity Category */}
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1.5 flex items-center gap-1.5">
                  <ShieldAlert className="w-3.5 h-3.5 text-amber-400" />
                  Location Sensitivity Zone
                </label>
                <select 
                  value={sensitivity}
                  onChange={(e) => setSensitivity(e.target.value as LocationSensitivityType)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-emerald-500 font-medium"
                >
                  <option value="SCHOOL_ZONE">🏫 School Zone (High Sensitivity: 90)</option>
                  <option value="HOSPITAL">🏥 Hospital / Healthcare (High Sensitivity: 95)</option>
                  <option value="WATERWAY_DRAIN">🌊 Stormwater Drain / Canal (High Sensitivity: 95)</option>
                  <option value="COMMERCIAL_MARKET">🏬 Commercial Market (Sensitivity: 75)</option>
                  <option value="RESIDENTIAL">🏡 Residential Area (Sensitivity: 60)</option>
                  <option value="HIGHWAY_ROAD">🛣️ Main Highway / Arterial (Sensitivity: 50)</option>
                </select>
              </div>

              {/* Comment / Annotation */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-semibold text-slate-300">Description & Comment</label>
                  <button 
                    type="button" 
                    className="text-[11px] text-teal-400 hover:text-teal-300 flex items-center gap-1 font-medium"
                    onClick={() => setComment(prev => prev + ' [Audio annotation recorded]')}
                  >
                    <Mic className="w-3 h-3" /> Voice Note
                  </button>
                </div>
                <textarea 
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  rows={3}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-emerald-500"
                  placeholder="Describe the waste situation, access notes, or hazards..."
                />
              </div>

              {/* Instant Explainable AI Priority Score Card */}
              <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                    Layer 2: AI Priority Preview
                  </span>
                  <span className={`px-2 py-0.5 rounded-full text-xs font-bold font-mono ${
                    priorityPreview.tier === 'CRITICAL' 
                      ? 'bg-red-500/20 text-red-400 border border-red-500/40 animate-pulse'
                      : priorityPreview.tier === 'HIGH'
                      ? 'bg-orange-500/20 text-orange-400 border border-orange-500/40'
                      : 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/40'
                  }`}>
                    {priorityPreview.tier} ({priorityPreview.finalScore}/100)
                  </span>
                </div>

                <div className="grid grid-cols-4 gap-1.5 text-center text-[10px] pt-1">
                  <div className="bg-slate-900 p-1.5 rounded-lg border border-slate-800">
                    <div className="text-slate-500">Volume</div>
                    <div className="font-mono font-bold text-slate-200">{priorityPreview.volumeScore}</div>
                  </div>
                  <div className="bg-slate-900 p-1.5 rounded-lg border border-slate-800">
                    <div className="text-slate-500">Location</div>
                    <div className="font-mono font-bold text-slate-200">{priorityPreview.locationScore}</div>
                  </div>
                  <div className="bg-slate-900 p-1.5 rounded-lg border border-slate-800">
                    <div className="text-slate-500">Clusters</div>
                    <div className="font-mono font-bold text-slate-200">{priorityPreview.frequencyScore}</div>
                  </div>
                  <div className="bg-slate-900 p-1.5 rounded-lg border border-slate-800">
                    <div className="text-slate-500">Rule Boost</div>
                    <div className="font-mono font-bold text-emerald-400">+{priorityPreview.escalationBoost}</div>
                  </div>
                </div>
              </div>

              {/* One-Tap Submit Button */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-extrabold text-sm shadow-lg shadow-emerald-500/25 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {isSubmitting ? (
                  <>
                    <Sparkles className="w-4 h-4 animate-spin" />
                    <span>Analyzing & Deduplicating...</span>
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    <span>Submit Waste Report (+50 XP)</span>
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* SUB-TAB 2: MY INCIDENT TRACKING */}
      {activeSubTab === 'my-reports' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-100 font-heading">
              Track My Incident Reports ({userReports.length})
            </h3>
            <span className="text-xs text-slate-400">Real-time status updates from city command</span>
          </div>

          <div className="space-y-3">
            {userReports.map((inc) => (
              <div 
                key={inc.id}
                className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-xl hover:border-slate-700 transition"
              >
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-3">
                  <div className="flex items-center gap-3">
                    <img 
                      src={inc.primaryReport.imageUrl} 
                      alt={inc.title} 
                      className="w-14 h-14 rounded-xl object-cover border border-slate-800"
                    />
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs text-emerald-400 font-bold">{inc.clusterCode}</span>
                        <h4 className="text-sm font-bold text-slate-100">{inc.title}</h4>
                      </div>
                      <p className="text-xs text-slate-400 flex items-center gap-1 mt-0.5">
                        <MapPin className="w-3 h-3 text-slate-500" />
                        {inc.primaryReport.location.address}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-bold font-mono ${
                      inc.priority.tier === 'CRITICAL' ? 'bg-red-500/20 text-red-400 border border-red-500/40' :
                      inc.priority.tier === 'HIGH' ? 'bg-orange-500/20 text-orange-400 border border-orange-500/40' :
                      'bg-yellow-500/20 text-yellow-400 border border-yellow-500/40'
                    }`}>
                      Priority: {inc.priority.finalScore}/100
                    </span>

                    <span className="px-2.5 py-1 rounded-full bg-slate-800 border border-slate-700 text-slate-300 text-xs font-semibold">
                      {inc.status}
                    </span>
                  </div>
                </div>

                {/* Incident Status Timeline */}
                <div className="mt-4 pt-3 border-t border-slate-800/80">
                  <div className="grid grid-cols-4 text-center text-[11px] gap-2">
                    <div className="flex flex-col items-center">
                      <div className="w-6 h-6 rounded-full bg-emerald-500/20 border border-emerald-500 text-emerald-400 flex items-center justify-center font-bold text-[10px] mb-1">
                        1
                      </div>
                      <span className="font-semibold text-emerald-400">Submitted</span>
                    </div>

                    <div className="flex flex-col items-center">
                      <div className={`w-6 h-6 rounded-full flex items-center justify-center font-bold text-[10px] mb-1 border ${
                        ['CLUSTERED', 'DISPATCHED', 'IN_PROGRESS', 'VERIFICATION_PENDING', 'RESOLVED'].includes(inc.status)
                          ? 'bg-emerald-500/20 border-emerald-500 text-emerald-400'
                          : 'bg-slate-800 border-slate-700 text-slate-500'
                      }`}>
                        2
                      </div>
                      <span className={['CLUSTERED', 'DISPATCHED', 'IN_PROGRESS', 'VERIFICATION_PENDING', 'RESOLVED'].includes(inc.status) ? 'font-semibold text-emerald-400' : 'text-slate-500'}>
                        AI Clustered ({inc.duplicateCount} merged)
                      </span>
                    </div>

                    <div className="flex flex-col items-center">
                      <div className={`w-6 h-6 rounded-full flex items-center justify-center font-bold text-[10px] mb-1 border ${
                        ['DISPATCHED', 'IN_PROGRESS', 'VERIFICATION_PENDING', 'RESOLVED'].includes(inc.status)
                          ? 'bg-emerald-500/20 border-emerald-500 text-emerald-400'
                          : 'bg-slate-800 border-slate-700 text-slate-500'
                      }`}>
                        3
                      </div>
                      <span className={['DISPATCHED', 'IN_PROGRESS', 'VERIFICATION_PENDING', 'RESOLVED'].includes(inc.status) ? 'font-semibold text-emerald-400' : 'text-slate-500'}>
                        Crew Dispatched
                      </span>
                    </div>

                    <div className="flex flex-col items-center">
                      <div className={`w-6 h-6 rounded-full flex items-center justify-center font-bold text-[10px] mb-1 border ${
                        inc.status === 'RESOLVED'
                          ? 'bg-emerald-500 text-slate-950 font-bold'
                          : 'bg-slate-800 border-slate-700 text-slate-500'
                      }`}>
                        4
                      </div>
                      <span className={inc.status === 'RESOLVED' ? 'font-bold text-emerald-400' : 'text-slate-500'}>
                        Clean Verified
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SUB-TAB 3: CIVIC LEADERBOARD */}
      {activeSubTab === 'leaderboard' && (
        <div className="space-y-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl">
            <h3 className="text-base font-bold text-slate-100 font-heading mb-1 flex items-center gap-2">
              <Trophy className="w-5 h-5 text-amber-400" />
              Community Civic Leaderboard
            </h3>
            <p className="text-xs text-slate-400 mb-4">
              Top citizens recognized for helping SwachhLens convert raw reports into clean neighborhoods.
            </p>

            <div className="space-y-2.5">
              {MOCK_LEADERBOARD.map((user) => (
                <div 
                  key={user.id}
                  className={`p-3 rounded-xl border flex items-center justify-between transition ${
                    user.rank === 1 
                      ? 'bg-amber-500/10 border-amber-500/40' 
                      : user.rank === 2
                      ? 'bg-slate-800/80 border-slate-700'
                      : 'bg-slate-950 border-slate-800'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-7 h-7 rounded-full flex items-center justify-center font-extrabold text-xs font-mono ${
                      user.rank === 1 ? 'bg-amber-400 text-slate-950' :
                      user.rank === 2 ? 'bg-slate-300 text-slate-950' :
                      user.rank === 3 ? 'bg-amber-700 text-white' :
                      'bg-slate-800 text-slate-400'
                    }`}>
                      #{user.rank}
                    </div>

                    <img src={user.avatar} alt={user.name} className="w-10 h-10 rounded-full object-cover" />

                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-slate-100">{user.name}</span>
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-semibold">
                          {user.badge}
                        </span>
                      </div>
                      <div className="text-xs text-slate-400">
                        {user.reportsSubmitted} Reports • {user.verifiedCleanups} Verified Cleanups
                      </div>
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="text-sm font-extrabold text-amber-400 font-mono">{user.points} XP</div>
                    <div className="text-[10px] text-slate-500">Clean City Credits</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
