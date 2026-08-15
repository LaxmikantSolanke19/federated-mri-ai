import React from 'react';
import { 
  LayoutDashboard, 
  BrainCircuit, 
  Building2, 
  Network, 
  ShieldAlert, 
  FileCheck2, 
  Activity, 
  CheckCircle2,
  Lock,
  Layers
} from 'lucide-react';

export const NAV_ITEMS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard, badge: null },
  { id: 'mri', label: 'MRI Analysis', icon: BrainCircuit, badge: '3D AI' },
  { id: 'hospitals', label: 'Hospital Network', icon: Building2, badge: '3 Nodes' },
  { id: 'training', label: 'Federated Training', icon: Network, badge: 'FedAvg' },
  { id: 'zk', label: 'ZK Verification', icon: ShieldAlert, badge: 'Groth16' },
  { id: 'audit', label: 'Audit & Privacy', icon: FileCheck2, badge: null },
];

export default function Sidebar({ activeTab, setActiveTab, isOpen, setIsOpen, networkStatus }) {
  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-navy-950/80 backdrop-blur-sm z-40 lg:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar Container */}
      <aside className={`
        fixed top-0 bottom-0 left-0 z-50 w-72 bg-navy-900/95 border-r border-slate-800/80
        flex flex-col transition-transform duration-300 ease-in-out backdrop-blur-xl
        ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        {/* Brand Header */}
        <div className="p-6 border-b border-slate-800/80 flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-gradient-to-tr from-cyan-500 via-electric-500 to-violet-600 p-0.5 shadow-lg shadow-cyan-500/20 flex items-center justify-center shrink-0">
            <div className="w-full h-full bg-navy-900 rounded-[10px] flex items-center justify-center">
              <BrainCircuit className="w-6 h-6 text-cyan-400 animate-pulse-slow" />
            </div>
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-heading font-bold text-lg text-white tracking-tight">Federated MRI</span>
            </div>
            <p className="text-[11px] text-slate-400 font-medium">Privacy-Preserving AI Network</p>
          </div>
        </div>

        {/* Live Network Health Strip */}
        <div className="px-6 py-3.5 bg-navy-850/60 border-b border-slate-800/60 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
            </span>
            <span className="text-xs font-semibold text-slate-300">Network Operational</span>
          </div>
          <span className="text-[11px] font-mono text-cyan-400 bg-cyan-950/80 px-2 py-0.5 rounded border border-cyan-800/50">
            3 Nodes
          </span>
        </div>

        {/* Navigation Menu */}
        <nav className="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto">
          <div className="px-3 pb-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Navigation
          </div>
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  setIsOpen(false);
                }}
                className={`
                  w-full flex items-center justify-between px-3.5 py-3 rounded-xl text-sm font-medium
                  transition-all duration-200 group relative
                  ${isActive 
                    ? 'bg-gradient-to-r from-cyan-500/15 to-electric-500/15 text-cyan-300 border border-cyan-500/30 shadow-lg shadow-cyan-950/40' 
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50 border border-transparent'
                  }
                `}
              >
                <div className="flex items-center gap-3">
                  <Icon className={`w-5 h-5 transition-colors ${isActive ? 'text-cyan-400' : 'text-slate-400 group-hover:text-slate-200'}`} />
                  <span className="tracking-tight">{item.label}</span>
                </div>
                {item.badge && (
                  <span className={`text-[10px] font-semibold uppercase px-2 py-0.5 rounded-full border ${
                    isActive 
                      ? 'bg-cyan-400/20 text-cyan-300 border-cyan-400/40' 
                      : 'bg-slate-800 text-slate-400 border-slate-700'
                  }`}>
                    {item.badge}
                  </span>
                )}
                {isActive && (
                  <span className="absolute left-0 top-2 bottom-2 w-1 bg-cyan-400 rounded-r-full shadow-sm shadow-cyan-400" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Footer Security Badge */}
        <div className="p-4 m-4 rounded-xl bg-gradient-to-b from-slate-900/90 to-navy-950 border border-slate-800/90">
          <div className="flex items-center gap-2 mb-1.5">
            <Lock className="w-4 h-4 text-emerald-400 shrink-0" />
            <span className="text-xs font-semibold text-slate-200">Zero Raw Data Egress</span>
          </div>
          <p className="text-[11px] text-slate-400 leading-relaxed">
            Local MRI scans never leave hospitals. Only cryptographic commitments and weight deltas are shared.
          </p>
          <div className="mt-3 pt-2.5 border-t border-slate-800/60 flex items-center justify-between text-[10px] text-slate-400">
            <span>Protocol v0.3.0</span>
            <span className="text-emerald-400 font-mono font-medium">ZKP Active</span>
          </div>
        </div>
      </aside>
    </>
  );
}
