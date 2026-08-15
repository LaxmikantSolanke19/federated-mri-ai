import React from 'react';
import { ShieldCheck, Lock, EyeOff } from 'lucide-react';

export default function PrivacyBadge({ 
  text = "RAW MRI DATA REMAINS LOCAL", 
  variant = "emerald", 
  icon = "shield",
  size = "md" 
}) {
  const colorStyles = {
    emerald: "bg-emerald-950/70 text-emerald-400 border-emerald-800/80 shadow-emerald-950/50",
    cyan: "bg-cyan-950/70 text-cyan-400 border-cyan-800/80 shadow-cyan-950/50",
    violet: "bg-violet-950/70 text-violet-400 border-violet-800/80 shadow-violet-950/50",
    amber: "bg-amber-950/70 text-amber-400 border-amber-800/80 shadow-amber-950/50",
  };

  const sizeStyles = {
    sm: "text-xs px-2.5 py-1 gap-1.5",
    md: "text-xs px-3 py-1.5 gap-2",
    lg: "text-sm px-4 py-2 gap-2.5 font-medium",
  };

  return (
    <span className={`inline-flex items-center rounded-full border shadow-sm backdrop-blur-md uppercase tracking-wider font-semibold ${colorStyles[variant] || colorStyles.emerald} ${sizeStyles[size]}`}>
      {icon === "shield" && <ShieldCheck className="w-3.5 h-3.5 shrink-0" />}
      {icon === "lock" && <Lock className="w-3.5 h-3.5 shrink-0" />}
      {icon === "eyeOff" && <EyeOff className="w-3.5 h-3.5 shrink-0" />}
      <span>{text}</span>
    </span>
  );
}
