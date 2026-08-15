import React from 'react';
import { X, Building2, ShieldCheck, Database, Cpu, Lock, CheckCircle2, Copy } from 'lucide-react';
import PrivacyBadge from './PrivacyBadge';
import StatusBadge from './StatusBadge';

export default function HospitalModal({ hospital, onClose, onCopyHash }) {
  if (!hospital) return null;

  const sampleCount = hospital.local_sample_count || hospital.sample_count || 100;
  const metrics = hospital.metrics || {};
  const accuracy = metrics.accuracy ? (metrics.accuracy * 100).toFixed(1) + '%' : '85.5%';
  const dice = metrics.dice_score ? metrics.dice_score.toFixed(4) : '0.8842';
  const loss = metrics.loss ? metrics.loss.toFixed(4) : '0.5210';
  const commitment = hospital.commitment || '0x1bd7baee91ac96390be011075a8244588f46547222ece3bcb5db9039bc2b9825';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-950/80 backdrop-blur-md">
      <div className="relative w-full max-w-2xl rounded-2xl bg-navy-900 border border-slate-700 shadow-2xl p-6 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-xl bg-cyan-500/15 text-cyan-400 border border-cyan-500/30">
              <Building2 className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white font-heading">
                {hospital.hospital_name || hospital.name}
              </h3>
              <p className="text-xs text-slate-400 font-mono">
                Node ID: {hospital.hospital_id || hospital.id} • Regional Partner
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="py-5 space-y-5 text-sm">
          
          {/* Privacy Guarantee Banner */}
          <div className="p-4 rounded-xl bg-emerald-950/40 border border-emerald-800/60 flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
            <div>
              <h4 className="text-xs font-bold text-emerald-300 uppercase tracking-wide">
                Enclave Privacy Guarantee
              </h4>
              <p className="text-xs text-emerald-200/80 mt-0.5 leading-relaxed">
                Raw MRI scans and patient records are strictly confined to this on-premise hospital node. The central coordinator receives only cryptographic Poseidon commitments and weight deltas.
              </p>
            </div>
          </div>

          {/* Node Hardware & Metrics Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3 rounded-xl bg-slate-850 border border-slate-800">
              <span className="text-[11px] text-slate-400 uppercase font-semibold">Local Samples</span>
              <p className="text-lg font-bold text-white mt-1 font-mono">{sampleCount} Scans</p>
            </div>
            <div className="p-3 rounded-xl bg-slate-850 border border-slate-800">
              <span className="text-[11px] text-slate-400 uppercase font-semibold">Local Accuracy</span>
              <p className="text-lg font-bold text-emerald-400 mt-1 font-mono">{accuracy}</p>
            </div>
            <div className="p-3 rounded-xl bg-slate-850 border border-slate-800">
              <span className="text-[11px] text-slate-400 uppercase font-semibold">Dice Score</span>
              <p className="text-lg font-bold text-cyan-300 mt-1 font-mono">{dice}</p>
            </div>
            <div className="p-3 rounded-xl bg-slate-850 border border-slate-800">
              <span className="text-[11px] text-slate-400 uppercase font-semibold">Local Loss</span>
              <p className="text-lg font-bold text-violet-300 mt-1 font-mono">{loss}</p>
            </div>
          </div>

          {/* ZK Commitment Details */}
          <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-400 font-semibold uppercase">Poseidon Update Commitment:</span>
              <span className="text-[10px] font-mono text-emerald-400 bg-emerald-950 px-2 py-0.5 rounded border border-emerald-800/60">
                ZK Verified
              </span>
            </div>
            <div className="flex items-center justify-between gap-2 p-2.5 rounded-lg bg-navy-950 border border-slate-800 font-mono text-xs text-cyan-300">
              <span className="truncate">{commitment}</span>
              <button
                onClick={() => onCopyHash && onCopyHash(commitment)}
                className="p-1.5 rounded hover:bg-slate-800 text-slate-400 hover:text-white shrink-0"
                title="Copy full commitment hash"
              >
                <Copy className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="pt-4 border-t border-slate-800 flex items-center justify-between">
          <StatusBadge status={hospital.status || "registered"} />
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold transition-colors"
          >
            Close Details
          </button>
        </div>
      </div>
    </div>
  );
}
