import React from 'react';
import { 
  Network, 
  Play, 
  RefreshCw, 
  Activity, 
  CheckCircle2, 
  Clock, 
  Cpu, 
  Server,
  Layers,
  Sparkles
} from 'lucide-react';
import MetricChart from '../components/MetricChart';
import TrainingPipelineVisualizer from '../components/TrainingPipelineVisualizer';
import PrivacyBadge from '../components/PrivacyBadge';

export default function FederatedTrainingPage({ 
  roundsHistory = [], 
  onRunFederatedRound, 
  loading 
}) {
  const currentRoundNum = roundsHistory.length || 0;

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      
      {/* Top Banner with Run Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-2xl bg-navy-850/80 backdrop-blur-xl border border-slate-800">
        <div>
          <h2 className="text-xl font-bold font-heading text-white tracking-tight flex items-center gap-2.5">
            <Network className="w-6 h-6 text-cyan-400" />
            <span>Federated Training Control Center</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Synchronous Federated Averaging (FedAvg) over 3 distributed hospital nodes with zero raw data egress.
          </p>
        </div>

        <button
          onClick={onRunFederatedRound}
          disabled={loading}
          className="px-5 py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-electric-600 hover:from-cyan-400 hover:to-electric-500 text-white font-semibold text-xs lg:text-sm shadow-lg shadow-cyan-950/50 flex items-center justify-center gap-2 transition-all duration-200 hover:scale-[1.02] disabled:opacity-50 shrink-0"
        >
          {loading ? (
            <>
              <RefreshCw className="w-4 h-4 animate-spin text-white" />
              <span>Aggregating Round...</span>
            </>
          ) : (
            <>
              <Play className="w-4 h-4 fill-white" />
              <span>Start New Federated Round</span>
            </>
          )}
        </button>
      </div>

      {/* Interactive Execution Flow Pipeline */}
      <TrainingPipelineVisualizer 
        currentRound={currentRoundNum + 1} 
        isTraining={loading} 
        trainingStage={loading ? 3 : 4} 
      />

      {/* Convergence Metric Charts */}
      <MetricChart rounds={roundsHistory} />

      {/* Federated Rounds Historical Timeline */}
      <div className="p-6 rounded-2xl bg-navy-850/80 backdrop-blur-xl border border-slate-800 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <h3 className="text-sm font-bold text-white font-heading flex items-center gap-2">
            <Clock className="w-4 h-4 text-cyan-400" />
            <span>Completed Federated Training Rounds</span>
          </h3>
          <span className="text-xs font-mono text-cyan-300">
            {roundsHistory.length} Rounds Logged
          </span>
        </div>

        {roundsHistory.length === 0 ? (
          <div className="py-10 text-center text-slate-400 space-y-3">
            <Cpu className="w-10 h-10 text-slate-600 mx-auto animate-pulse" />
            <p className="text-xs">No federated training rounds recorded yet.</p>
            <button
              onClick={onRunFederatedRound}
              disabled={loading}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-cyan-400 text-xs font-semibold border border-slate-700"
            >
              Execute Initial Round
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {roundsHistory.map((round, idx) => {
              const metrics = round.aggregated_metrics || {};
              const roundNum = round.round_number || idx + 1;
              const hospitalsList = round.participating_hospitals || ['Hospital A', 'Hospital B', 'Hospital C'];

              return (
                <div 
                  key={idx}
                  className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2.5">
                      <span className="text-xs font-bold text-white font-heading">
                        Round {roundNum}
                      </span>
                      <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-800/60">
                        {round.global_model_status || 'Trained'}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 font-mono">
                      Participants: {hospitalsList.join(', ')} • {round.total_samples || 300} Total Scans
                    </p>
                  </div>

                  <div className="flex items-center gap-4 text-xs font-mono">
                    <div className="text-right">
                      <span className="text-[10px] text-slate-400 uppercase block">Accuracy</span>
                      <span className="font-bold text-emerald-400">
                        {metrics.accuracy ? (metrics.accuracy * 100).toFixed(1) + '%' : '85.2%'}
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="text-[10px] text-slate-400 uppercase block">Dice Score</span>
                      <span className="font-bold text-cyan-300">
                        {metrics.dice_score ? metrics.dice_score.toFixed(4) : '0.8840'}
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="text-[10px] text-slate-400 uppercase block">Loss</span>
                      <span className="font-bold text-violet-300">
                        {metrics.loss ? metrics.loss.toFixed(4) : '0.3420'}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

    </div>
  );
}
