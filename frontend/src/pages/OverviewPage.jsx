import React from 'react';
import { 
  Building2, 
  Database, 
  Network, 
  Cpu, 
  ShieldCheck, 
  Lock, 
  Play, 
  BrainCircuit, 
  ArrowRight,
  Sparkles,
  Layers,
  Activity
} from 'lucide-react';

import StatCard from '../components/StatCard';
import NetworkGraph from '../components/NetworkGraph';
import MetricChart from '../components/MetricChart';
import TrainingPipelineVisualizer from '../components/TrainingPipelineVisualizer';
import PrivacyBadge from '../components/PrivacyBadge';

export default function OverviewPage({ 
  networkStatus, 
  hospitals, 
  roundsHistory,
  onRunFederatedRound, 
  onNavigateTab,
  onSelectHospital,
  loading 
}) {
  const totalHospitals = networkStatus?.total_hospitals || hospitals.length || 3;
  const totalSamples = networkStatus?.total_local_samples || 300;
  const totalRounds = networkStatus?.federated_rounds || roundsHistory.length || 0;
  const globalModelStatus = networkStatus?.global_model_status || (totalRounds > 0 ? `Trained (Round ${totalRounds})` : 'Not trained');
  const zkProofsVerified = networkStatus?.verified_zk_proofs || (totalRounds * 3) || 0;

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      
      {/* Hero Section */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-navy-850 via-slate-900 to-navy-950 border border-slate-800 p-6 lg:p-10 shadow-2xl">
        <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-bl from-cyan-500/10 via-electric-500/5 to-transparent rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-10 -left-10 w-72 h-72 bg-violet-500/10 rounded-full blur-2xl pointer-events-none" />

        <div className="relative z-10 max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-cyan-950/80 border border-cyan-500/40 text-cyan-300 text-xs font-semibold tracking-wide uppercase shadow-sm">
            <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
            <span>Decentralized Neuroimaging Intelligence</span>
          </div>

          <h1 className="text-3xl lg:text-5xl font-extrabold text-white tracking-tight font-heading leading-tight">
            Federated MRI Intelligence
          </h1>

          <p className="text-sm lg:text-base text-slate-300 leading-relaxed">
            Collaborative brain tumor segmentation across hospital nodes without centralizing raw MRI data. Local on-premise training with mathematical zero-knowledge proof guarantees.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              onClick={onRunFederatedRound}
              disabled={loading}
              className="px-5 py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-electric-600 hover:from-cyan-400 hover:to-electric-500 text-white font-semibold text-xs lg:text-sm shadow-lg shadow-cyan-950/50 flex items-center gap-2 transition-all duration-200 hover:scale-[1.02] disabled:opacity-50"
            >
              <Play className="w-4 h-4 fill-white" />
              <span>Run Federated Round</span>
            </button>

            <button
              onClick={() => onNavigateTab('mri')}
              className="px-5 py-3 rounded-xl bg-slate-800/90 hover:bg-slate-700 text-slate-200 font-semibold text-xs lg:text-sm border border-slate-700 flex items-center gap-2 transition-all duration-200 hover:scale-[1.02]"
            >
              <BrainCircuit className="w-4 h-4 text-cyan-400" />
              <span>Analyze Demo MRI</span>
            </button>
          </div>

          <div className="pt-2">
            <p className="text-[11px] text-slate-400">
              * Research demonstration pipeline using synthetic multi-modal MRI scans. Not for clinical diagnostic use.
            </p>
          </div>
        </div>
      </div>

      {/* 6 Metric Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <StatCard
          title="Connected Hospitals"
          value={totalHospitals}
          subtitle="Hospital A, B & C"
          icon={Building2}
          badge="Active"
          variant="cyan"
          onClick={() => onNavigateTab('hospitals')}
        />

        <StatCard
          title="Local Samples"
          value={totalSamples}
          subtitle="120 + 100 + 80 Scans"
          icon={Database}
          badge="Private"
          variant="blue"
          onClick={() => onNavigateTab('hospitals')}
        />

        <StatCard
          title="Federated Rounds"
          value={totalRounds}
          subtitle="FedAvg Aggregations"
          icon={Network}
          badge="Sync"
          variant="emerald"
          onClick={() => onNavigateTab('training')}
        />

        <StatCard
          title="Global Model"
          value={totalRounds > 0 ? `v${totalRounds}.0` : 'v0.1'}
          subtitle={globalModelStatus}
          icon={Cpu}
          badge="3D U-Net"
          variant="violet"
          onClick={() => onNavigateTab('training')}
        />

        <StatCard
          title="ZK Proofs Verified"
          value={zkProofsVerified}
          subtitle="Groth16 Commitments"
          icon={ShieldCheck}
          badge="BN254"
          variant="cyan"
          onClick={() => onNavigateTab('zk')}
        />

        <StatCard
          title="Privacy Status"
          value="Protected"
          subtitle="Zero Raw Egress"
          icon={Lock}
          badge="Enclave"
          variant="emerald"
          onClick={() => onNavigateTab('audit')}
        />
      </div>

      {/* Hospital Network Visualization Topology */}
      <NetworkGraph 
        hospitals={hospitals} 
        onSelectHospital={onSelectHospital} 
      />

      {/* Live Training Pipeline & Metrics Curve */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-6 space-y-6">
          <TrainingPipelineVisualizer 
            currentRound={totalRounds || 1} 
            isTraining={loading} 
            trainingStage={loading ? 2 : 4} 
          />
        </div>
        <div className="lg:col-span-6 space-y-6">
          <MetricChart rounds={roundsHistory} />
        </div>
      </div>

    </div>
  );
}
