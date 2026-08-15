import React from 'react';

export default function StatusBadge({ status, size = "md" }) {
  const norm = (status || "").toLowerCase();

  let colors = "bg-slate-800 text-slate-300 border-slate-700";
  let dotColor = "bg-slate-400";
  let label = status || "Unknown";

  if (norm.includes("online") || norm.includes("healthy") || norm.includes("active") || norm.includes("success") || norm.includes("verified") || norm.includes("registered")) {
    colors = "bg-emerald-950/60 text-emerald-400 border-emerald-800/80";
    dotColor = "bg-emerald-400 animate-pulse";
  } else if (norm.includes("train") || norm.includes("progress") || norm.includes("running")) {
    colors = "bg-cyan-950/60 text-cyan-400 border-cyan-800/80";
    dotColor = "bg-cyan-400 animate-ping";
  } else if (norm.includes("idle") || norm.includes("not trained") || norm.includes("prototype") || norm.includes("unregistered")) {
    colors = "bg-amber-950/60 text-amber-400 border-amber-800/80";
    dotColor = "bg-amber-400";
  } else if (norm.includes("fail") || norm.includes("error") || norm.includes("offline")) {
    colors = "bg-red-950/60 text-red-400 border-red-800/80";
    dotColor = "bg-red-400";
  }

  const sizeClasses = size === "sm" ? "px-2 py-0.5 text-xs" : "px-3 py-1 text-xs";

  return (
    <span className={`inline-flex items-center gap-1.5 font-medium rounded-full border ${colors} ${sizeClasses}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${dotColor}`} />
      <span className="capitalize">{label}</span>
    </span>
  );
}
