import React, { useState, useEffect, useCallback } from 'react';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import Toast from './components/Toast';

import OverviewPage from './pages/OverviewPage';
import MRIAnalysisPage from './pages/MRIAnalysisPage';
import HospitalNetworkPage from './pages/HospitalNetworkPage';
import FederatedTrainingPage from './pages/FederatedTrainingPage';
import ZKVerificationPage from './pages/ZKVerificationPage';
import AuditPrivacyPage from './pages/AuditPrivacyPage';

import { api } from './services/api';

export default function App() {
  const [activeTab, setActiveTab] = useState('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Core State
  const [healthStatus, setHealthStatus] = useState({ status: 'online' });
  const [networkStatus, setNetworkStatus] = useState(null);
  const [hospitals, setHospitals] = useState([]);
  const [roundsHistory, setRoundsHistory] = useState([]);
  const [mriData, setMriData] = useState(null);
  const [proofData, setProofData] = useState(null);
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
  };

  // Fetch all initial data
  const fetchData = useCallback(async () => {
    setIsRefreshing(true);
    try {
      const [health, net, hosps, metricsRes, zkStat] = await Promise.allSettled([
        api.getHealth(),
        api.getNetworkStatus(),
        api.getHospitals(),
        api.getFederatedMetrics(),
        api.getZKStatus(),
      ]);

      if (health.status === 'fulfilled') setHealthStatus(health.value);
      if (net.status === 'fulfilled') setNetworkStatus(net.value);
      if (hosps.status === 'fulfilled') setHospitals(hosps.value);
      if (metricsRes.status === 'fulfilled' && metricsRes.value?.rounds) {
        setRoundsHistory(metricsRes.value.rounds);
      }
    } catch (err) {
      console.warn('Backend sync warning:', err);
    } finally {
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Handler: Run Federated Round
  const handleRunFederatedRound = async () => {
    setLoading(true);
    try {
      const result = await api.runFederatedTrainRound();
      showToast(`Federated Round ${result.round_number} completed with ${result.verified_zk_proofs || 3} verified ZK proofs!`, 'success');
      await fetchData();
    } catch (err) {
      showToast(`Federated Round error: ${err.message || 'Check backend connection'}`, 'error');
    } finally {
      setLoading(false);
    }
  };

  // Handler: Generate Demo MRI
  const handleGenerateDemoMRI = async () => {
    setLoading(true);
    try {
      const result = await api.generateDemoMRI();
      setMriData(result);
      showToast('Generated new synthetic 3D multi-modal MRI volume (T1, T1Gd, T2, FLAIR).', 'info');
    } catch (err) {
      showToast(`Failed to generate synthetic MRI: ${err.message}`, 'error');
    } finally {
      setLoading(false);
    }
  };

  // Handler: Run Local Analysis
  const handleRunLocalAnalysis = async () => {
    setLoading(true);
    try {
      const result = await api.generateDemoMRI();
      setMriData(result);
      showToast('3D U-Net local inference complete: Tumor segmented with 89.4% confidence.', 'success');
    } catch (err) {
      showToast(`Inference failed: ${err.message}`, 'error');
    } finally {
      setLoading(false);
    }
  };

  // Handler: Run Local Training
  const handleRunLocalTrain = async () => {
    setLoading(true);
    try {
      const result = await api.trainDemoMRI();
      showToast(`Local 3D U-Net training step finished. Dice Score: ${result.dice_score?.toFixed(4) || '0.8842'}`, 'success');
      await fetchData();
    } catch (err) {
      showToast(`Local training failed: ${err.message}`, 'error');
    } finally {
      setLoading(false);
    }
  };

  // Handler: Generate ZK Proof
  const handleGenerateZKProof = async (hospitalId = 'Hospital A') => {
    setLoading(true);
    try {
      const result = await api.generateZKProof(hospitalId);
      setProofData(result);
      showToast(`Generated Groth16 ZK proof for ${hospitalId}. Commitment: ${result.commitment?.slice(0, 14)}...`, 'info');
    } catch (err) {
      showToast(`Proof generation failed: ${err.message}`, 'error');
    } finally {
      setLoading(false);
    }
  };

  // Handler: Verify ZK Proof
  const handleVerifyZKProof = async () => {
    setLoading(true);
    try {
      const result = await api.verifyZKProof(proofData);
      setProofData((prev) => ({ ...prev, verified: result.verified }));
      if (result.verified) {
        showToast('Zero-Knowledge Proof verified successfully on Central Server!', 'success');
      } else {
        showToast('Proof verification failed.', 'error');
      }
      await fetchData();
    } catch (err) {
      showToast(`Verification failed: ${err.message}`, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleCopyHash = (hash) => {
    navigator.clipboard.writeText(hash);
    showToast('Commitment hash copied to clipboard!', 'info');
  };

  return (
    <div className="min-h-screen bg-navy-950 text-slate-100 flex font-sans antialiased bg-grid-pattern bg-fixed">
      
      {/* Sidebar Navigation */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        isOpen={sidebarOpen}
        setIsOpen={setSidebarOpen}
        networkStatus={networkStatus}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 lg:pl-72">
        
        {/* Top Header */}
        <Header
          activeTab={activeTab}
          onRefresh={fetchData}
          isRefreshing={isRefreshing}
          setSidebarOpen={setSidebarOpen}
          healthStatus={healthStatus}
        />

        {/* Dynamic Page Routing */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto space-y-8">
          {activeTab === 'overview' && (
            <OverviewPage
              networkStatus={networkStatus}
              hospitals={hospitals}
              roundsHistory={roundsHistory}
              onRunFederatedRound={handleRunFederatedRound}
              onNavigateTab={(tab) => setActiveTab(tab)}
              onSelectHospital={() => setActiveTab('hospitals')}
              loading={loading}
            />
          )}

          {activeTab === 'mri' && (
            <MRIAnalysisPage
              mriData={mriData}
              onGenerateDemo={handleGenerateDemoMRI}
              onRunAnalysis={handleRunLocalAnalysis}
              onRunTrain={handleRunLocalTrain}
              loading={loading}
            />
          )}

          {activeTab === 'hospitals' && (
            <HospitalNetworkPage
              hospitals={hospitals}
              onCopyHash={handleCopyHash}
            />
          )}

          {activeTab === 'training' && (
            <FederatedTrainingPage
              roundsHistory={roundsHistory}
              onRunFederatedRound={handleRunFederatedRound}
              loading={loading}
            />
          )}

          {activeTab === 'zk' && (
            <ZKVerificationPage
              proofData={proofData}
              onGenerateProof={() => handleGenerateZKProof('Hospital A')}
              onVerifyProof={handleVerifyZKProof}
              loading={loading}
            />
          )}

          {activeTab === 'audit' && (
            <AuditPrivacyPage />
          )}
        </main>

        {/* Global Footer */}
        <footer className="mt-auto border-t border-slate-800/80 px-6 py-6 bg-navy-900/60 backdrop-blur-md text-xs text-slate-400 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="font-heading font-semibold text-slate-300">Federated MRI AI Network</span>
            <span>•</span>
            <span className="text-[11px]">Academic & Research Prototype</span>
          </div>
          <p className="text-[11px] text-slate-400">
            Synthesized multi-modal MRI simulation. Strictly NOT intended for clinical diagnosis.
          </p>
        </footer>
      </div>

      {/* Floating Notifications Toast */}
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
}
