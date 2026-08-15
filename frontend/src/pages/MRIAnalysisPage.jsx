import React from 'react';
import { BrainCircuit, Layers, Sparkles, AlertCircle } from 'lucide-react';
import MRIViewer from '../components/MRIViewer';
import PrivacyBadge from '../components/PrivacyBadge';

export default function MRIAnalysisPage({ 
  mriData, 
  onGenerateDemo, 
  onRunAnalysis, 
  onRunTrain,
  loading 
}) {
  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-2xl bg-navy-850/80 backdrop-blur-xl border border-slate-800">
        <div>
          <h2 className="text-xl font-bold font-heading text-white tracking-tight flex items-center gap-2.5">
            <BrainCircuit className="w-6 h-6 text-cyan-400" />
            <span>Multi-Modal Neuroimaging Workspace</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Simulated 3D U-Net brain tumor segmentation across 4 co-registered sequences (T1, T1Gd, T2, FLAIR).
          </p>
        </div>

        <div className="flex items-center gap-2">
          <PrivacyBadge text="SYNTHETIC DEMO" variant="cyan" size="md" />
        </div>
      </div>

      {/* Interactive MRI Viewer & Segmentation Suite */}
      <MRIViewer
        mriData={mriData}
        onGenerateDemo={onGenerateDemo}
        onRunAnalysis={onRunAnalysis}
        onRunTrain={onRunTrain}
        loading={loading}
      />
    </div>
  );
}
