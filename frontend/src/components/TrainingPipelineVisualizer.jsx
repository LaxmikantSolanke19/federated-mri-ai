import React from 'react';
import { Network, Server, Cpu, CheckCircle2, ArrowRight, Activity, ShieldCheck } from 'lucide-react';

export default function TrainingPipelineVisualizer({ currentRound, isTraining, trainingStage }) {
  const stages = [
    { id: 1, name: 'Local 3D U-Net Training', desc: 'Private hospital backpropagation' },
    { id: 2, name: 'Poseidon & ZK Proving', desc: 'Commitment & witness generation' },
    { id: 3, name: 'FedAvg Weight Aggregation', desc: 'Sample-weighted tensor fusion' },
    { id: 4, name: 'Global Model Broadcast', desc: 'Updated 3D U-Net state distributed' },
  ];

  return (
    <div className="p-6 rounded-2xl bg-navy-850/80 backdrop-blur-xl border border-slate-800/80 space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-cyan-500/15 text-cyan-400 border border-cyan-500/30">
            <Network className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white font-heading">
              Federated Averaging Execution Flow
            </h3>
            <p className="text-xs text-slate-400 font-mono">
              Round {currentRound || 1} • Privacy-Preserving Synchronous Training
            </p>
          </div>
        </div>

        {isTraining ? (
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-950/80 border border-cyan-500/40 text-cyan-300 text-xs font-semibold animate-pulse">
            <Activity className="w-3.5 h-3.5 animate-spin" />
            <span>Training Active...</span>
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-950/80 border border-emerald-800/60 text-emerald-400 text-xs font-semibold">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Convergence Stable</span>
          </span>
        )}
      </div>

      {/* Stage Flow Timeline */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 relative">
        {stages.map((stage, idx) => {
          const isCurrent = isTraining && (trainingStage === idx + 1);
          const isPast = !isTraining || (trainingStage > idx + 1);

          return (
            <div 
              key={stage.id}
              className={`
                p-4 rounded-xl border transition-all duration-300 relative overflow-hidden flex flex-col justify-between
                ${isCurrent 
                  ? 'bg-cyan-950/40 border-cyan-500/80 shadow-lg shadow-cyan-950/50 -translate-y-1' 
                  : isPast 
                    ? 'bg-slate-900/80 border-slate-700/60' 
                    : 'bg-navy-950/40 border-slate-800/60 opacity-60'
                }
              `}
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className={`text-[10px] font-bold uppercase tracking-wider font-mono ${isCurrent ? 'text-cyan-400' : 'text-slate-400'}`}>
                    Step 0{stage.id}
                  </span>
                  {isPast ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  ) : isCurrent ? (
                    <Activity className="w-4 h-4 text-cyan-400 animate-spin" />
                  ) : (
                    <div className="w-2 h-2 rounded-full bg-slate-700" />
                  )}
                </div>
                <h4 className="text-xs font-bold text-white tracking-tight">{stage.name}</h4>
                <p className="text-[11px] text-slate-400 mt-1 leading-snug">{stage.desc}</p>
              </div>

              {isCurrent && (
                <div className="mt-3 w-full bg-slate-800 h-1 rounded-full overflow-hidden">
                  <div className="bg-cyan-400 h-full w-2/3 animate-pulse" />
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Architectural Formula Diagram */}
      <div className="p-4 rounded-xl bg-navy-950/90 border border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-mono text-slate-300">
        <div className="flex items-center gap-2">
          <Server className="w-4 h-4 text-cyan-400 shrink-0" />
          <span className="text-slate-400">FedAvg Rule:</span>
          <span className="text-cyan-300 font-semibold">W_global = Σ ( (n_k / N) · W_k )</span>
        </div>
        <div className="flex items-center gap-4 text-[11px] text-slate-400">
          <span>Hosp A: 40.0%</span>
          <span>Hosp B: 33.3%</span>
          <span>Hosp C: 26.7%</span>
        </div>
      </div>

    </div>
  );
}
