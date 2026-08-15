import React from 'react';
import { FileCheck2, ShieldCheck, Lock, CheckCircle2, ShieldAlert } from 'lucide-react';
import AuditTimeline from '../components/AuditTimeline';
import PrivacyBadge from '../components/PrivacyBadge';

export default function AuditPrivacyPage({ auditEvents = [] }) {
  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-2xl bg-navy-850/80 backdrop-blur-xl border border-slate-800">
        <div>
          <h2 className="text-xl font-bold font-heading text-white tracking-tight flex items-center gap-2.5">
            <FileCheck2 className="w-6 h-6 text-emerald-400" />
            <span>Privacy Compliance & Audit Verification</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Cryptographic provenance tracking confirming zero patient record dissemination and zero raw tensor egress.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <PrivacyBadge text="IMMUTABLE PROVENANCE" variant="emerald" icon="shield" size="md" />
        </div>
      </div>

      {/* Audit Timeline & Compliance Checklist */}
      <AuditTimeline events={auditEvents} />
    </div>
  );
}
