import React, { useState } from 'react';
import { Building2, ShieldCheck, Database, Cpu, Activity, Lock, Layers } from 'lucide-react';
import HospitalCard from '../components/HospitalCard';
import HospitalModal from '../components/HospitalModal';
import PrivacyBadge from '../components/PrivacyBadge';

export default function HospitalNetworkPage({ hospitals = [], onCopyHash }) {
  const [selectedHospital, setSelectedHospital] = useState(null);

  const defaultHospitals = [
    {
      id: 'hosp_a',
      hospital_id: 'hosp_a',
      hospital_name: 'Hospital A (General Medical)',
      sample_count: 120,
      local_sample_count: 120,
      status: 'registered',
      training_status: 'completed',
      commitment: '0x1bd7baee91ac96390be011075a8244588f46547222ece3bcb5db9039bc2b9825',
      metrics: { accuracy: 0.8845, dice_score: 0.8520, loss: 0.4120 }
    },
    {
      id: 'hosp_b',
      hospital_id: 'hosp_b',
      hospital_name: 'Hospital B (Memorial Center)',
      sample_count: 100,
      local_sample_count: 100,
      status: 'registered',
      training_status: 'completed',
      commitment: '0x27922ad3fdca209f1b383638d328a3a674feabf25c63500d9a5c4a67fd770e10',
      metrics: { accuracy: 0.8610, dice_score: 0.8240, loss: 0.4680 }
    },
    {
      id: 'hosp_c',
      hospital_id: 'hosp_c',
      hospital_name: 'Hospital C (University Clinic)',
      sample_count: 80,
      local_sample_count: 80,
      status: 'registered',
      training_status: 'completed',
      commitment: '0x08ac43f9a72bd84e912c4103fa7231498bfeac11293847230182749102837461',
      metrics: { accuracy: 0.9120, dice_score: 0.8810, loss: 0.3540 }
    },
  ];

  const displayList = hospitals.length > 0 ? hospitals : defaultHospitals;

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-2xl bg-navy-850/80 backdrop-blur-xl border border-slate-800">
        <div>
          <h2 className="text-xl font-bold font-heading text-white tracking-tight flex items-center gap-2.5">
            <Building2 className="w-6 h-6 text-cyan-400" />
            <span>Participating Hospital Enclaves</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Independent institutional nodes executing local 3D U-Net training on on-premise private cohorts.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <PrivacyBadge text="DATA EGRESS: ZERO" variant="emerald" icon="shield" size="md" />
        </div>
      </div>

      {/* Hospital Nodes Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {displayList.map((hosp, idx) => (
          <HospitalCard
            key={hosp.hospital_id || hosp.id || idx}
            hospital={hosp}
            onSelect={(h) => setSelectedHospital(h)}
          />
        ))}
      </div>

      {/* Network Privacy Architecture Summary */}
      <div className="p-6 rounded-2xl bg-navy-850/80 backdrop-blur-xl border border-slate-800 space-y-4">
        <h3 className="text-sm font-bold text-white font-heading flex items-center gap-2">
          <Lock className="w-4 h-4 text-emerald-400" />
          <span>Hospital Data Isolation Architecture</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 space-y-1.5">
            <span className="font-bold text-cyan-300 uppercase tracking-wide text-[10px]">1. Local Storage</span>
            <p className="text-slate-300">
              Raw multi-modal 3D MRI tensors and patient records never leave the hospital server or intranet.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 space-y-1.5">
            <span className="font-bold text-violet-300 uppercase tracking-wide text-[10px]">2. Model Deltas</span>
            <p className="text-slate-300">
              Only model weight parameters and sample counts ($n_k$) are shared for central aggregation.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 space-y-1.5">
            <span className="font-bold text-emerald-300 uppercase tracking-wide text-[10px]">3. Cryptographic Proof</span>
            <p className="text-slate-300">
              Poseidon commitments and Groth16 ZK proofs guarantee authenticity without exposing weights.
            </p>
          </div>
        </div>
      </div>

      {/* Detail Inspection Modal */}
      {selectedHospital && (
        <HospitalModal
          hospital={selectedHospital}
          onClose={() => setSelectedHospital(null)}
          onCopyHash={onCopyHash}
        />
      )}
    </div>
  );
}
