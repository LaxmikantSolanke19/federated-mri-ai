import React from 'react';

export default function StatCard({ 
  title, 
  value, 
  subtitle, 
  icon: Icon, 
  badge, 
  variant = 'cyan',
  onClick 
}) {
  const variantStyles = {
    cyan: {
      border: 'border-cyan-500/20 hover:border-cyan-500/50',
      bgGlow: 'from-cyan-500/10 to-transparent',
      iconBg: 'bg-cyan-500/15 text-cyan-400 border-cyan-500/30',
      shadow: 'hover:shadow-cyan-950/40',
      valueColor: 'text-cyan-300',
    },
    emerald: {
      border: 'border-emerald-500/20 hover:border-emerald-500/50',
      bgGlow: 'from-emerald-500/10 to-transparent',
      iconBg: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
      shadow: 'hover:shadow-emerald-950/40',
      valueColor: 'text-emerald-300',
    },
    violet: {
      border: 'border-violet-500/20 hover:border-violet-500/50',
      bgGlow: 'from-violet-500/10 to-transparent',
      iconBg: 'bg-violet-500/15 text-violet-400 border-violet-500/30',
      shadow: 'hover:shadow-violet-950/40',
      valueColor: 'text-violet-300',
    },
    blue: {
      border: 'border-blue-500/20 hover:border-blue-500/50',
      bgGlow: 'from-blue-500/10 to-transparent',
      iconBg: 'bg-blue-500/15 text-blue-400 border-blue-500/30',
      shadow: 'hover:shadow-blue-950/40',
      valueColor: 'text-blue-300',
    },
    amber: {
      border: 'border-amber-500/20 hover:border-amber-500/50',
      bgGlow: 'from-amber-500/10 to-transparent',
      iconBg: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
      shadow: 'hover:shadow-amber-950/40',
      valueColor: 'text-amber-300',
    },
  };

  const style = variantStyles[variant] || variantStyles.cyan;

  return (
    <div 
      onClick={onClick}
      className={`
        relative overflow-hidden rounded-2xl bg-navy-850/80 backdrop-blur-xl border ${style.border}
        p-5 transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-xl ${style.shadow}
        flex flex-col justify-between group
        ${onClick ? 'cursor-pointer' : ''}
      `}
    >
      {/* Background Gradient Glow */}
      <div className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl ${style.bgGlow} rounded-full blur-2xl pointer-events-none`} />

      {/* Header with Title & Icon */}
      <div className="flex items-center justify-between gap-3 mb-3">
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 font-heading">
          {title}
        </span>
        <div className={`p-2.5 rounded-xl border ${style.iconBg} shadow-sm transition-transform duration-300 group-hover:scale-110`}>
          <Icon className="w-5 h-5" />
        </div>
      </div>

      {/* Main Metric Value */}
      <div className="my-1">
        <div className="text-3xl lg:text-4xl font-extrabold tracking-tight text-white font-heading">
          {value !== undefined && value !== null ? value : '--'}
        </div>
      </div>

      {/* Subtitle / Status footer */}
      <div className="mt-3 pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
        <span className="truncate">{subtitle}</span>
        {badge && (
          <span className="text-[10px] font-semibold uppercase px-2 py-0.5 rounded-md bg-slate-800 text-slate-300 border border-slate-700">
            {badge}
          </span>
        )}
      </div>
    </div>
  );
}
