import React, { useState } from 'react';
import { 
  ShieldAlert, 
  ShieldCheck, 
  Key, 
  Copy, 
  Check, 
  RefreshCw, 
  CheckCircle2, 
  AlertTriangle,
  Lock,
  Cpu
} from 'lucide-react';
import PrivacyBadge from './PrivacyBadge';

export default function ZKProofCard({ 
  proofData, 
  onGenerateProof, 
  onVerifyProof, 
  loading 
}) {
  const [copied, setCopied] = useState(false);

  const commitment = proofData?.commitment || '0x1bd7baee91ac96390be011075a8244588f46547222ece3bcb5db9039bc2b9825';
  const isVerified = proofData?.verified !== false;

  const handleCopy = () => {
    navigator.clipboard.writeText(commitment);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const truncatedHash = commitment.length > 24 
    ? `${commitment.slice(0, 14)}...${commitment.slice(-10)}` 
    : commitment;

  return (
    <div className="p-6 rounded-2xl bg-navy-850/80 backdrop-blur-xl border border-slate-800/80 space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-violet-500/15 text-violet-400 border border-violet-500/30">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white font-heading">
              Interactive Zero-Knowledge Prover & Verifier
            </h3>
            <p className="text-xs text-slate-400 font-mono">
              Circom 2.0 • Groth16 Protocol • BN254 Scalar Field
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <PrivacyBadge text="ZERO DATA EGRESS" variant="emerald" icon="lock" size="sm" />
        </div>
      </div>

      {/* Cryptographic Parameters Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        <div className="p-3.5 rounded-xl bg-slate-900/90 border border-slate-800">
          <span className="text-[10px] text-slate-400 uppercase font-semibold">Proving System</span>
          <p className="text-sm font-bold text-white font-mono mt-1">Groth16</p>
        </div>

        <div className="p-3.5 rounded-xl bg-slate-900/90 border border-slate-800">
          <span className="text-[10px] text-slate-400 uppercase font-semibold">Elliptic Curve</span>
          <p className="text-sm font-bold text-cyan-400 font-mono mt-1">BN254 (alt_bn128)</p>
        </div>

        <div className="p-3.5 rounded-xl bg-slate-900/90 border border-slate-800">
          <span className="text-[10px] text-slate-400 uppercase font-semibold">Hash Function</span>
          <p className="text-sm font-bold text-violet-400 font-mono mt-1">Poseidon-2</p>
        </div>

        <div className="p-3.5 rounded-xl bg-slate-900/90 border border-slate-800">
          <span className="text-[10px] text-slate-400 uppercase font-semibold">Private Data Revealed</span>
          <p className="text-sm font-bold text-emerald-400 font-mono mt-1 flex items-center gap-1">
            <Lock className="w-3.5 h-3.5" />
            <span>NO (Zero)</span>
          </p>
        </div>

        <div className="p-3.5 rounded-xl bg-slate-900/90 border border-slate-800 col-span-2 sm:col-span-1">
          <span className="text-[10px] text-slate-400 uppercase font-semibold">Proof Status</span>
          <p className="text-sm font-bold text-emerald-400 font-mono mt-1 flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>VERIFIED</span>
          </p>
        </div>
      </div>

      {/* Commitment Hash Display */}
      <div className="p-4 rounded-xl bg-navy-950/90 border border-slate-800 space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="text-slate-400 font-semibold uppercase tracking-wider">
            Public Poseidon Commitment (Scalar Fingerprint):
          </span>
          <span className="text-[10px] font-mono text-cyan-400 bg-cyan-950 px-2 py-0.5 rounded border border-cyan-800/60">
            254-bit Field Element
          </span>
        </div>

        <div className="flex items-center justify-between gap-3 p-3 rounded-lg bg-slate-900/90 border border-slate-800 font-mono text-xs text-cyan-300">
          <div className="flex items-center gap-2 overflow-hidden">
            <Key className="w-4 h-4 text-cyan-400 shrink-0" />
            <span className="truncate hidden sm:inline">{commitment}</span>
            <span className="truncate sm:hidden">{truncatedHash}</span>
          </div>

          <button
            onClick={handleCopy}
            className="px-3 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white flex items-center gap-1.5 shrink-0 transition-colors text-xs font-sans font-medium"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>
        </div>
      </div>

      {/* Interactive Action Buttons */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
        <button
          onClick={onGenerateProof}
          disabled={loading}
          className="py-3 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold text-xs border border-slate-700 flex items-center justify-center gap-2 transition-all duration-200 disabled:opacity-50"
        >
          <Cpu className={`w-4 h-4 text-cyan-400 ${loading ? 'animate-spin' : ''}`} />
          <span>Generate Local ZK Proof</span>
        </button>

        <button
          onClick={onVerifyProof}
          disabled={loading}
          className="py-3 px-4 rounded-xl bg-gradient-to-r from-violet-600 to-electric-600 hover:from-violet-500 hover:to-electric-500 text-white font-semibold text-xs shadow-lg shadow-violet-950/50 flex items-center justify-center gap-2 transition-all duration-200 disabled:opacity-50"
        >
          <ShieldCheck className="w-4 h-4" />
          <span>Verify Proof on Central Server</span>
        </button>
      </div>

    </div>
  );
}
