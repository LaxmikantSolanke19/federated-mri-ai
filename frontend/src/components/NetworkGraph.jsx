import React from 'react';
import { Building2, Server, ShieldCheck, ArrowRight, Lock, Activity } from 'lucide-react';
import PrivacyBadge from './PrivacyBadge';

export default function NetworkGraph({ hospitals = [], onSelectHospital }) {
  const defaultHospitals = [
    { id: 'hosp_a', name: 'Hospital A', sample_count: 120, status: 'registered', color: 'from-cyan-500 to-blue-600' },
    { id: 'hosp_b', name: 'Hospital B', sample_count: 100, status: 'registered', color: 'from-blue-500 to-indigo-600' },
    { id: 'hosp_c', name: 'Hospital C', sample_count: 80, status: 'registered', color: 'from-indigo-500 to-violet-600' },
  ];

  const displayHospitals = hospitals.length > 0 ? hospitals : defaultHospitals;

  return (
    <div className="relative rounded-2xl bg-navy-850/80 backdrop-blur-xl border border-slate-800/80 p-6 overflow-hidden">
      
      {/* Top Header & Privacy Badge */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-6 border-b border-slate-800/80">
        <div>
          <h2 className="text-lg font-bold font-heading text-white tracking-tight flex items-center gap-2">
            <Building2 className="w-5 h-5 text-cyan-400" />
            <span>Federated Network Topology</span>
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Decentralized On-Premise Nodes connected via Cryptographic Model Update Channels
          </p>
        </div>
        <PrivacyBadge 
          text="RAW MRI DATA REMAINS LOCAL" 
          variant="emerald" 
          icon="shield" 
          size="sm" 
        />
      </div>

      {/* Network Topology Visualization Area */}
      <div className="py-8 px-2 flex flex-col lg:flex-row items-center justify-between gap-8 lg:gap-4 relative">
        
        {/* Left Side: 3 Hospital Nodes */}
        <div className="w-full lg:w-5/12 space-y-4">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2 flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5 text-emerald-400" />
            <span>Private Hospital Enclaves</span>
          </div>

          {displayHospitals.map((hosp, idx) => (
            <div
              key={hosp.hospital_id || hosp.id || idx}
              onClick={() => onSelectHospital && onSelectHospital(hosp)}
              className="p-4 rounded-xl bg-slate-900/90 border border-slate-700/70 hover:border-cyan-500/50 transition-all duration-200 cursor-pointer group hover:shadow-lg hover:shadow-cyan-950/40 relative overflow-hidden"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-cyan-500/20 to-blue-600/20 border border-cyan-500/30 flex items-center justify-center text-cyan-400 group-hover:scale-105 transition-transform">
                    <Building2 className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-white group-hover:text-cyan-300 transition-colors">
                      {hosp.hospital_name || hosp.name}
                    </h3>
                    <p className="text-xs text-slate-400 font-mono">
                      {hosp.sample_count} Private Scans
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-400 bg-emerald-950/80 px-2 py-0.5 rounded border border-emerald-800/60">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    Local Only
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Center: Animated Data Channels */}
        <div className="w-full lg:w-2/12 flex flex-col items-center justify-center py-2 text-center">
          <div className="px-3 py-1.5 rounded-full bg-navy-950 border border-cyan-500/30 text-cyan-300 text-[11px] font-mono font-medium shadow-md shadow-cyan-950/50 mb-3 flex items-center gap-1.5">
            <Activity className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
            <span>Model Updates / Proofs</span>
          </div>

          <div className="hidden lg:flex flex-col items-center gap-1 text-slate-500">
            <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Zero Raw Data Egress</span>
            <div className="w-32 h-0.5 bg-gradient-to-r from-cyan-500 via-electric-500 to-violet-500 relative">
              <span className="absolute -top-1 right-0 w-2.5 h-2.5 bg-cyan-400 rounded-full animate-ping" />
            </div>
            <span className="text-[10px] font-mono text-cyan-400/80 mt-1">ZKP Encrypted</span>
          </div>
        </div>

        {/* Right Side: Central FedAvg Coordinator */}
        <div className="w-full lg:w-5/12">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2 flex items-center gap-1.5">
            <Server className="w-3.5 h-3.5 text-cyan-400" />
            <span>Central Aggregation Hub</span>
          </div>

          <div className="p-6 rounded-2xl bg-gradient-to-br from-slate-900/95 via-navy-850 to-navy-900 border border-cyan-500/30 shadow-xl shadow-cyan-950/40 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-28 h-28 bg-cyan-500/10 rounded-full blur-xl pointer-events-none" />
            
            <div className="flex items-center gap-3.5 mb-4">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-cyan-500 to-violet-600 p-0.5 shadow-lg shadow-cyan-500/20 flex items-center justify-center">
                <div className="w-full h-full bg-navy-900 rounded-[10px] flex items-center justify-center">
                  <Server className="w-6 h-6 text-cyan-300 animate-pulse-slow" />
                </div>
              </div>
              <div>
                <h3 className="text-base font-bold text-white font-heading">FedAvg Coordinator</h3>
                <p className="text-xs text-slate-400 font-mono">Global 3D U-Net Model (35k Params)</p>
              </div>
            </div>

            <div className="space-y-2 text-xs text-slate-300">
              <div className="flex justify-between py-1 border-b border-slate-800">
                <span className="text-slate-400">Aggregation Strategy:</span>
                <span className="font-semibold text-cyan-300">Sample-Weighted FedAvg</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-800">
                <span className="text-slate-400">ZK Proof Verification:</span>
                <span className="font-semibold text-emerald-400">Groth16 / BN254</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-slate-400">Raw Data Stored:</span>
                <span className="font-semibold text-emerald-400 font-mono">0 Bytes (Zero-Knowledge)</span>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
