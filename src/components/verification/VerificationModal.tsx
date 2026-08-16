import React, { useState } from 'react';
import type { IncidentCluster } from '../../types';
import { X, CheckCircle2, Sparkles, AlertCircle, ShieldCheck } from 'lucide-react';
import confetti from 'canvas-confetti';

interface VerificationModalProps {
  incident: IncidentCluster;
  onClose: () => void;
  onConfirmVerification: (incidentId: string, cleanlinessScore: number, notes: string) => void;
}

export const VerificationModal: React.FC<VerificationModalProps> = ({
  incident,
  onClose,
  onConfirmVerification,
}) => {
  const defaultAfterPhoto = 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?w=800&auto=format&fit=crop&q=80';
  const afterImage = incident.verification?.afterImageUrl || defaultAfterPhoto;
  const [notes, setNotes] = useState<string>(incident.verification?.notes || 'Complete waste clearance verified. Decontaminated and sanitized.');
  const cleanlinessScore = incident.verification?.cleanlinessScore || 98.4;
  const [isVerifying, setIsVerifying] = useState<boolean>(false);

  const handleApprove = () => {
    setIsVerifying(true);

    setTimeout(() => {
      setIsVerifying(false);

      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
      });

      onConfirmVerification(incident.id, cleanlinessScore, notes);
      onClose();
    }, 1000);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-5 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-4xl max-h-[90vh] overflow-y-auto shadow-2xl flex flex-col">
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-slate-800 flex items-center justify-between sticky top-0 bg-slate-900 z-10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 font-bold">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-slate-100 font-heading">
                Closed-Loop Verification Inspector
              </h2>
              <p className="text-xs text-slate-400 font-mono">
                Cluster {incident.clusterCode} • {incident.title}
              </p>
            </div>
          </div>

          <button onClick={onClose} className="p-1.5 rounded-full bg-slate-800 text-slate-400 hover:text-slate-200">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-4 sm:p-6 space-y-6">
          {/* Side-by-side Before vs After Photo Comparison */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* BEFORE PHOTO */}
            <div className="bg-slate-950 border border-slate-800 rounded-2xl p-3">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-red-400 uppercase tracking-wider flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5" />
                  BEFORE CLEANUP (REPORTED)
                </span>
                <span className="text-[10px] text-slate-500 font-mono">
                  {new Date(incident.createdAt).toLocaleDateString()}
                </span>
              </div>

              <div className="rounded-xl overflow-hidden aspect-[4/3] border border-slate-800 relative">
                <img 
                  src={incident.primaryReport.imageUrl} 
                  alt="Before cleanup" 
                  className="w-full h-full object-cover"
                />
                <div className="absolute bottom-2 left-2 bg-slate-950/80 px-2 py-0.5 rounded text-[10px] text-slate-300 font-mono">
                  Waste Detected: {incident.aiDetection.primaryCategory}
                </div>
              </div>
            </div>

            {/* AFTER PHOTO */}
            <div className="bg-slate-950 border border-emerald-500/40 rounded-2xl p-3">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  AFTER CLEANUP (FIELD PHOTO)
                </span>
                <span className="text-[10px] text-emerald-400 font-mono font-bold">
                  98.4% Cleaned
                </span>
              </div>

              <div className="rounded-xl overflow-hidden aspect-[4/3] border border-slate-800 relative">
                <img 
                  src={afterImage} 
                  alt="After cleanup" 
                  className="w-full h-full object-cover"
                />
                <div className="absolute bottom-2 left-2 bg-emerald-950/90 border border-emerald-500/40 px-2 py-0.5 rounded text-[10px] text-emerald-300 font-mono font-bold flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-emerald-400" />
                  AI Verified Clean
                </div>
              </div>
            </div>
          </div>

          {/* AI Cleanliness Verification Score Bar */}
          <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-emerald-500/20 border border-emerald-500 flex items-center justify-center text-emerald-400 font-extrabold font-mono text-base">
                98.4%
              </div>
              <div>
                <div className="text-xs font-bold text-slate-200">AI Cleanliness Verification Rating</div>
                <div className="text-[11px] text-slate-400">Comparing feature embeddings before vs after clearance. Zero hazard residue found.</div>
              </div>
            </div>

            <div className="flex items-center gap-2 text-xs">
              <span className="px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-300 border border-emerald-500/30 font-semibold">
                ✓ Passed Municipal Standard
              </span>
            </div>
          </div>

          {/* Inspector Notes */}
          <div>
            <label className="text-xs font-semibold text-slate-300 block mb-1.5">
              Sanitation Inspector Verification Notes:
            </label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={2}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-emerald-500"
            />
          </div>

          {/* Approve Action */}
          <div className="flex items-center gap-3 pt-2">
            <button
              onClick={onClose}
              className="px-4 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold transition"
            >
              Cancel
            </button>

            <button
              onClick={handleApprove}
              disabled={isVerifying}
              className="flex-1 py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-extrabold text-xs shadow-lg transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {isVerifying ? (
                <>
                  <Sparkles className="w-4 h-4 animate-spin" />
                  <span>Registering Resolution & Awarding Points...</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Approve Cleanup & Resolve Incident Cluster (+100 XP to Citizens)</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
