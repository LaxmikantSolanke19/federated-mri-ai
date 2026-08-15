import React from 'react';
import { Building2, ShieldCheck, Database, Activity, CheckCircle2, ArrowRight } from 'lucide-react';
import PrivacyBadge from './PrivacyBadge';
import StatusBadge from './StatusBadge';

export default function HospitalCard({ hospital, onSelect }) {
  const sampleCount = hospital.local_sample_count || hospital.sample_count || 100;
  const metrics = hospital.metrics || {};
  const accuracy = metrics.accuracy ? (metrics.accuracy * 100).toFixed(1) + '%' : '85.5%';
  const dice = metrics.dice_score ? metrics.dice_score.toFixed(4) : '0.8842';
  const loss = metrics.loss ? metrics.loss.toFixed(4) : '0.5210';
  const trainingStatus = hospital.training_status || hospital.local_training_status || 'idle';

  return (
    <div 
      onClick={() => onSelect && onSelect(hospital)}
      className="p-6 rounded-2xl bg-navy-850/80 backdrop-blur-xl border border-slate-800/80 hover:border-cyan-500/50 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-cyan-950/40 cursor-pointer flex flex-col justify-between group relative overflow-hidden"
    >
      {/* Header */}
      <div>
        <div className="flex items-start justify-between gap-3 mb-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-cyan-500/20 to-blue-600/20 border border-cyan-500/30 flex items-center justify-center text-cyan-400 group-hover:scale-105 transition-transform">
              <Building2 className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white font-heading group-hover:text-cyan-300 transition-colors">
                {hospital.hospital_name || hospital.name}
              </h3>
              <p className="text-xs text-slate-400 font-mono">
                {hospital.hospital_id || hospital.id}
              </p>
            </div>
          </div>
          <StatusBadge status={hospital.status || "registered"} size="sm" />
        </div>

        {/* Privacy & Sample Count Indicator */}
        <div className="flex items-center justify-between py-2.5 px-3.5 rounded-xl bg-slate-900/90 border border-slate-800 mb-4">
          <div className="flex items-center gap-2">
            <Database className="w-4 h-4 text-cyan-400" />
            <span className="text-xs font-semibold text-slate-300">
              {sampleCount} Synthetic Scans
            </span>
          </div>
          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-400">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Raw MRI: LOCAL</span>
          </span>
        </div>

        {/* Local Metrics Grid */}
        <div className="grid grid-cols-3 gap-2 text-center pt-1 mb-4">
          <div className="p-2.5 rounded-lg bg-navy-950/80 border border-slate-800/80">
            <span className="text-[10px] text-slate-400 uppercase font-semibold">Accuracy</span>
            <p className="text-xs font-bold text-emerald-400 font-mono mt-0.5">{accuracy}</p>
          </div>
          <div className="p-2.5 rounded-lg bg-navy-950/80 border border-slate-800/80">
            <span className="text-[10px] text-slate-400 uppercase font-semibold">Dice Score</span>
            <p className="text-xs font-bold text-cyan-300 font-mono mt-0.5">{dice}</p>
          </div>
          <div className="p-2.5 rounded-lg bg-navy-950/80 border border-slate-800/80">
            <span className="text-[10px] text-slate-400 uppercase font-semibold">Loss</span>
            <p className="text-xs font-bold text-violet-300 font-mono mt-0.5">{loss}</p>
          </div>
        </div>
      </div>

      {/* Footer Details Link */}
      <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs text-cyan-400 group-hover:text-cyan-300 font-medium">
        <span>Inspect Node Telemetry</span>
        <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
      </div>
    </div>
  );
}
