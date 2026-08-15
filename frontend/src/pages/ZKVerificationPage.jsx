import React from 'react';
import { ShieldAlert, ShieldCheck, Lock, Key, Cpu, CheckCircle2, FileCheck2 } from 'lucide-react';
import ZKProofFlow from '../components/ZKProofFlow';
import ZKProofCard from '../components/ZKProofCard';
import PrivacyBadge from '../components/PrivacyBadge';

export default function ZKVerificationPage({ 
  proofData, 
  onGenerateProof, 
  onVerifyProof, 
  loading 
}) {
  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-2xl bg-navy-850/80 backdrop-blur-xl border border-slate-800">
        <div>
          <h2 className="text-xl font-bold font-heading text-white tracking-tight flex items-center gap-2.5">
            <ShieldAlert className="w-6 h-6 text-violet-400" />
            <span>Zero-Knowledge Verification Hub</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Prove knowledge of valid on-premise model-update commitments without disclosing weights or patient information.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <PrivacyBadge text="GROTH16 • BN254" variant="violet" icon="lock" size="md" />
        </div>
      </div>

      {/* Visual Proving Architecture Flow */}
      <ZKProofFlow />

      {/* Interactive Cryptographic Prover & Verifier */}
      <ZKProofCard
        proofData={proofData}
        onGenerateProof={onGenerateProof}
        onVerifyProof={onVerifyProof}
        loading={loading}
      />

      {/* Cryptographic Proof Verification Explanation */}
      <div className="p-6 rounded-2xl bg-navy-850/80 backdrop-blur-xl border border-slate-800 space-y-4">
        <h3 className="text-sm font-bold text-white font-heading flex items-center gap-2">
          <FileCheck2 className="w-4 h-4 text-cyan-400" />
          <span>Zero-Knowledge Mathematical Guarantees</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 space-y-2">
            <span className="font-bold text-emerald-400 uppercase tracking-wide text-[10px]">
              What Is Cryptographically Guaranteed
            </span>
            <ul className="space-y-1.5 text-slate-300 list-disc list-inside leading-relaxed">
              <li>Hospital node possesses valid update parameters and salt for the published Poseidon hash.</li>
              <li>Verification completes in $O(1)$ constant time on the central server without inspecting raw weights.</li>
              <li>Commitment is strictly bound to the SnarkJS Groth16 cryptographic proof signature.</li>
            </ul>
          </div>

          <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 space-y-2">
            <span className="font-bold text-amber-400 uppercase tracking-wide text-[10px]">
              Academic Disclaimer
            </span>
            <p className="text-slate-300 leading-relaxed">
              This ZKP layer demonstrates privacy-preserving verification of knowledge of a committed demo value. It does not prove that a neural network is clinically correct, nor does it constitute a complete proof of correct neural-network training.
            </p>
          </div>
        </div>
      </div>

    </div>
  );
}
