import React from 'react';
import { 
  ResponsiveContainer, 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend 
} from 'recharts';

export default function MetricChart({ rounds = [] }) {
  // Default demo progression if no rounds executed yet
  const defaultData = [
    { round: 'Round 1', accuracy: 0.7450, dice_score: 0.7120, loss: 0.6200 },
    { round: 'Round 2', accuracy: 0.8120, dice_score: 0.7950, loss: 0.4850 },
    { round: 'Round 3', accuracy: 0.8680, dice_score: 0.8420, loss: 0.3650 },
    { round: 'Round 4', accuracy: 0.9050, dice_score: 0.8840, loss: 0.2800 },
  ];

  const chartData = rounds.length > 0
    ? rounds.map((r, idx) => ({
        round: `Round ${r.round_number || idx + 1}`,
        accuracy: r.aggregated_metrics?.accuracy || 0,
        dice_score: r.aggregated_metrics?.dice_score || 0,
        loss: r.aggregated_metrics?.loss || 0,
      }))
    : defaultData;

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="p-3 rounded-xl bg-navy-950 border border-slate-700 shadow-xl text-xs space-y-1 font-mono">
          <p className="font-bold text-white mb-1.5">{label}</p>
          {payload.map((entry, index) => (
            <p key={`item-${index}`} style={{ color: entry.color }} className="flex justify-between gap-4">
              <span className="capitalize">{entry.name}:</span>
              <span className="font-bold">{entry.value.toFixed(4)}</span>
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="p-6 rounded-2xl bg-navy-850/80 backdrop-blur-xl border border-slate-800/80 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-800">
        <div>
          <h3 className="text-sm font-bold text-white font-heading">
            Global Convergence & Segmentation Metrics
          </h3>
          <p className="text-xs text-slate-400 font-mono">
            Sample-Weighted Accuracy, Soft Dice Score & Loss Evolution
          </p>
        </div>
        <div className="flex items-center gap-3 text-xs font-mono">
          <span className="flex items-center gap-1.5 text-emerald-400">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
            Accuracy
          </span>
          <span className="flex items-center gap-1.5 text-cyan-400">
            <span className="w-2.5 h-2.5 rounded-full bg-cyan-400" />
            Dice Score
          </span>
          <span className="flex items-center gap-1.5 text-violet-400">
            <span className="w-2.5 h-2.5 rounded-full bg-violet-400" />
            Loss
          </span>
        </div>
      </div>

      <div className="w-full h-72 pt-2">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
            <XAxis 
              dataKey="round" 
              stroke="#64748b" 
              tick={{ fontSize: 11, fill: '#94a3b8' }}
              tickLine={{ stroke: '#334155' }} 
            />
            <YAxis 
              stroke="#64748b" 
              tick={{ fontSize: 11, fill: '#94a3b8' }}
              tickLine={{ stroke: '#334155' }}
              domain={[0, 1]} 
            />
            <Tooltip content={<CustomTooltip />} />
            <Line 
              type="monotone" 
              dataKey="accuracy" 
              name="Accuracy" 
              stroke="#10b981" 
              strokeWidth={2.5} 
              dot={{ r: 4, fill: '#10b981' }} 
              activeDot={{ r: 6 }} 
            />
            <Line 
              type="monotone" 
              dataKey="dice_score" 
              name="Dice Score" 
              stroke="#06b6d4" 
              strokeWidth={2.5} 
              dot={{ r: 4, fill: '#06b6d4' }} 
              activeDot={{ r: 6 }} 
            />
            <Line 
              type="monotone" 
              dataKey="loss" 
              name="Loss" 
              stroke="#8b5cf6" 
              strokeWidth={2} 
              strokeDasharray="4 4"
              dot={{ r: 3, fill: '#8b5cf6' }} 
              activeDot={{ r: 5 }} 
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
