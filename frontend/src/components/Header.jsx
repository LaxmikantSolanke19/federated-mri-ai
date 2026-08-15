import React from 'react';
import { Menu, RefreshCw, Sparkles, ShieldCheck, Activity } from 'lucide-react';
import PrivacyBadge from './PrivacyBadge';
import StatusBadge from './StatusBadge';

export default function Header({ 
  activeTab, 
  onRefresh, 
  isRefreshing, 
  setSidebarOpen,
  healthStatus 
}) {
  const pageTitles = {
    overview: {
      title: "Executive Overview",
      subtitle: "Multi-Hospital Collaborative Neuroimaging Dashboard"
    },
    mri: {
      title: "MRI AI Segmentation",
      subtitle: "Synthetic Multi-Modal 3D Brain Scan Analysis (T1, T1Gd, T2, FLAIR)"
    },
    hospitals: {
      title: "Hospital Node Network",
      subtitle: "On-Premise Private Cluster Nodes (Hospital A, B & C)"
    },
    training: {
      title: "Federated Training Control Center",
      subtitle: "FedAvg Parameter Aggregation & Real-Time Convergence Metrics"
    },
    zk: {
      title: "Zero-Knowledge Verification",
      subtitle: "Poseidon Commitment & Groth16 SnarkJS Cryptographic Proofs"
    },
    audit: {
      title: "Security & Privacy Audit",
      subtitle: "Immutable Cryptographic Provenance & Zero Data Egress Logs"
    }
  };

  const current = pageTitles[activeTab] || pageTitles.overview;

  return (
    <header className="sticky top-0 z-30 bg-navy-900/80 backdrop-blur-xl border-b border-slate-800/80 px-4 lg:px-8 py-4">
      <div className="flex items-center justify-between gap-4">
        
        {/* Left Side: Mobile Menu Button & Page Titles */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setSidebarOpen(true)}
            className="lg:hidden p-2 rounded-lg bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white"
            aria-label="Open Navigation Menu"
          >
            <Menu className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-xl lg:text-2xl font-bold font-heading text-white tracking-tight">
              {current.title}
            </h1>
            <p className="text-xs text-slate-400 font-medium hidden sm:block">
              {current.subtitle}
            </p>
          </div>
        </div>

        {/* Right Side: Badges & Controls */}
        <div className="flex items-center gap-2.5 sm:gap-4">
          
          {/* Research Prototype Badge */}
          <div className="hidden md:flex items-center gap-1.5 px-3 py-1 rounded-full bg-violet-950/70 border border-violet-800/80 text-violet-300 text-xs font-semibold shadow-sm tracking-wide uppercase">
            <Sparkles className="w-3.5 h-3.5 text-violet-400" />
            <span>Research Prototype</span>
          </div>

          {/* Synthetic Data Badge */}
          <PrivacyBadge 
            text="SYNTHETIC DATA" 
            variant="cyan" 
            icon="shield" 
            size="sm" 
          />

          {/* System Online Status */}
          <StatusBadge status={healthStatus?.status || "online"} size="sm" />

          {/* Refresh Action Button */}
          <button
            onClick={onRefresh}
            disabled={isRefreshing}
            className="p-2 rounded-xl bg-slate-800/80 hover:bg-cyan-500/20 text-slate-300 hover:text-cyan-300 border border-slate-700 hover:border-cyan-500/40 transition-all duration-200 shadow-sm disabled:opacity-50"
            title="Refresh Network Status & Metrics"
          >
            <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin text-cyan-400' : ''}`} />
          </button>
        </div>
      </div>
    </header>
  );
}
