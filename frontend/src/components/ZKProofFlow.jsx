import React from 'react';
import { Lock, Hash, ShieldCheck, Server, ArrowRight, CheckCircle2 } from 'lucide-react';

export default function ZKProofFlow() {
  const steps = [
    {
      title: 'Private Model Update',
      subtitle: 'Trained 3D U-Net Weights',
      privacy: 'STRICTLY PRIVATE',
      color: 'border-emerald-500/40 bg-emerald-950/20 text-emerald-400',
      icon: Lock,
    },
    {
      title: 'Poseidon Hasher',
      subtitle: 'BN254 Scalar Commitment',
      privacy: 'ONE-WAY HASH',
      color: 'border-cyan-500/40 bg-cyan-950/20 text-cyan-400',
      icon: Hash,
    },
    {
      title: 'Groth16 Prover',
      subtitle: 'Circom R1CS Circuit',
      privacy: 'ZERO-KNOWLEDGE',
      color: 'border-violet-500/40 bg-violet-950/20 text-violet-400',
      icon: ShieldCheck,
    },
    {
      title: 'Central Verifier',
      subtitle: 'Proof Validation & Merge',
      privacy: 'PUBLIC SIGNAL',
      color: 'border-blue-500/40 bg-blue-950/20 text-blue-400',
      icon: Server,
    },
  ];

  return (
    <div className="p-6 rounded-2xl bg-navy-850/80 backdrop-blur-xl border border-slate-800/80 space-y-4">
      <div className="flex items-center justify-between pb-3 border-b border-slate-800">
        <div>
          <h3 className="text-sm font-bold text-white font-heading">
            Zero-Knowledge Cryptographic Proving Architecture
          </h3>
          <p className="text-xs text-slate-400 font-mono">
            Proves knowledge of valid model update without disclosing weights or patient data
          </p>
        </div>
        <span className="text-[10px] font-mono uppercase px-2.5 py-1 rounded bg-emerald-950 text-emerald-400 border border-emerald-800 flex items-center gap-1">
          <CheckCircle2 className="w-3.5 h-3.5" />
          <span>No Data Egress</span>
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
        {steps.map((step, idx) => {
          const Icon = step.icon;
          return (
            <div key={idx} className={`p-4 rounded-xl border ${step.color} relative flex flex-col justify-between`}>
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] font-mono font-bold uppercase tracking-wider">
                    {step.privacy}
                  </span>
                  <Icon className="w-4 h-4" />
                </div>
                <h4 className="text-xs font-bold text-white tracking-tight">{step.title}</h4>
                <p className="text-[11px] text-slate-400 mt-0.5">{step.subtitle}</p>
              </div>

              {idx < steps.length - 1 && (
                <div className="hidden lg:block absolute -right-3 top-1/2 -translate-y-1/2 z-10 p-1 rounded-full bg-navy-950 border border-slate-700 text-slate-400">
                  <ArrowRight className="w-3 h-3" />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
