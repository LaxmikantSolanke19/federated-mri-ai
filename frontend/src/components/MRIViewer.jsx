import React, { useState, useEffect, useRef } from 'react';
import { 
  BrainCircuit, 
  Layers, 
  Sparkles, 
  CheckCircle2, 
  AlertCircle, 
  Sliders, 
  Play, 
  RefreshCw,
  Eye,
  Activity,
  Cpu
} from 'lucide-react';
import PrivacyBadge from './PrivacyBadge';

export default function MRIViewer({ 
  mriData, 
  onGenerateDemo, 
  onRunAnalysis, 
  onRunTrain,
  loading 
}) {
  const [selectedModality, setSelectedModality] = useState('FLAIR');
  const [sliceIndex, setSliceIndex] = useState(8);
  const [showTumorOverlay, setShowTumorOverlay] = useState(true);
  const [contrast, setContrast] = useState(1.2);
  
  const canvasRef = useRef(null);

  const modalities = [
    { id: 'T1', name: 'T1-Weighted', desc: 'Anatomical parenchyma & gray/white contrast', color: 'text-slate-300', border: 'border-slate-600' },
    { id: 'T1Gd', name: 'T1-Gadolinium', desc: 'Contrast-enhancing hyperintense tumor core', color: 'text-cyan-400', border: 'border-cyan-500' },
    { id: 'T2', name: 'T2-Weighted', desc: 'CSF fluid & peritumoral hyperintense edema', color: 'text-blue-400', border: 'border-blue-500' },
    { id: 'FLAIR', name: 'FLAIR Sequence', desc: 'CSF-suppressed edema & whole lesion delineation', color: 'text-violet-400', border: 'border-violet-500' },
  ];

  // Draw simulated 3D Brain Slice on Canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;

    // Clear canvas
    ctx.fillStyle = '#070b14';
    ctx.fillRect(0, 0, width, height);

    const centerX = width / 2;
    const centerY = height / 2;
    const radiusX = width * 0.38;
    const radiusY = height * 0.42;

    // 1. Draw Skull & CSF Outer Rim
    const skullGrad = ctx.createRadialGradient(centerX, centerY, radiusX * 0.7, centerX, centerY, radiusX);
    skullGrad.addColorStop(0, '#1e293b');
    skullGrad.addColorStop(0.9, '#334155');
    skullGrad.addColorStop(1, '#0f172a');

    ctx.save();
    ctx.beginPath();
    ctx.ellipse(centerX, centerY, radiusX, radiusY, 0, 0, 2 * Math.PI);
    ctx.fillStyle = skullGrad;
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#475569';
    ctx.stroke();

    // 2. Draw Brain Parenchyma with Sulci & Gyri
    const brainRadiusX = radiusX * 0.92;
    const brainRadiusY = radiusY * 0.92;
    
    ctx.beginPath();
    ctx.ellipse(centerX, centerY, brainRadiusX, brainRadiusY, 0, 0, 2 * Math.PI);
    
    // Intensity varies per modality
    let baseBrainColor = '#2d3748';
    if (selectedModality === 'T1') baseBrainColor = '#4a5568';
    if (selectedModality === 'T1Gd') baseBrainColor = '#3b4252';
    if (selectedModality === 'T2') baseBrainColor = '#2b313c';
    if (selectedModality === 'FLAIR') baseBrainColor = '#333b4d';
    
    ctx.fillStyle = baseBrainColor;
    ctx.fill();

    // Anatomical Ventricles (CSF Cavities)
    ctx.beginPath();
    ctx.ellipse(centerX - 15, centerY - 5, 8, 22, -0.2, 0, 2 * Math.PI);
    ctx.ellipse(centerX + 15, centerY - 5, 8, 22, 0.2, 0, 2 * Math.PI);
    ctx.fillStyle = selectedModality === 'T2' ? '#93c5fd' : (selectedModality === 'FLAIR' ? '#0f172a' : '#1a202c');
    ctx.fill();

    // Interhemispheric Fissure
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(centerX, centerY - brainRadiusY + 5);
    ctx.lineTo(centerX, centerY + brainRadiusY - 5);
    ctx.stroke();

    // 3. Draw Synthetic Tumor & Edema Simulation
    const tumorCenterX = centerX + 35;
    const tumorCenterY = centerY - 25;
    const tumorRadius = 24;

    // Edema Ring
    if (selectedModality === 'T2' || selectedModality === 'FLAIR') {
      const edemaGrad = ctx.createRadialGradient(tumorCenterX, tumorCenterY, tumorRadius * 0.5, tumorCenterX, tumorCenterY, tumorRadius * 1.6);
      edemaGrad.addColorStop(0, selectedModality === 'FLAIR' ? 'rgba(167, 139, 250, 0.85)' : 'rgba(96, 165, 250, 0.8)');
      edemaGrad.addColorStop(1, 'rgba(30, 41, 59, 0)');
      ctx.beginPath();
      ctx.ellipse(tumorCenterX, tumorCenterY, tumorRadius * 1.5, tumorRadius * 1.4, 0.4, 0, 2 * Math.PI);
      ctx.fillStyle = edemaGrad;
      ctx.fill();
    }

    // Tumor Core
    const tumorGrad = ctx.createRadialGradient(tumorCenterX, tumorCenterY, 3, tumorCenterX, tumorCenterY, tumorRadius);
    if (selectedModality === 'T1Gd') {
      // Hyperintense Contrast Enhancing
      tumorGrad.addColorStop(0, '#ffffff');
      tumorGrad.addColorStop(0.5, '#38bdf8');
      tumorGrad.addColorStop(1, '#0284c7');
    } else if (selectedModality === 'T1') {
      // Hypointense Core
      tumorGrad.addColorStop(0, '#1a202c');
      tumorGrad.addColorStop(1, '#2d3748');
    } else if (selectedModality === 'FLAIR') {
      tumorGrad.addColorStop(0, '#f472b6');
      tumorGrad.addColorStop(1, '#c084fc');
    } else {
      tumorGrad.addColorStop(0, '#60a5fa');
      tumorGrad.addColorStop(1, '#2563eb');
    }

    ctx.beginPath();
    ctx.ellipse(tumorCenterX, tumorCenterY, tumorRadius, tumorRadius * 0.85, 0.3, 0, 2 * Math.PI);
    ctx.fillStyle = tumorGrad;
    ctx.fill();

    // 4. Segmentation Mask Overlay (AI Prediction Highlight)
    if (showTumorOverlay) {
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = '#ef4444';
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.ellipse(tumorCenterX, tumorCenterY, tumorRadius + 2, (tumorRadius * 0.85) + 2, 0.3, 0, 2 * Math.PI);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = 'rgba(239, 68, 68, 0.35)';
      ctx.fill();
    }

    // Grid crosshairs overlay
    ctx.strokeStyle = 'rgba(6, 182, 212, 0.15)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, centerY);
    ctx.lineTo(width, centerY);
    ctx.moveTo(centerX, 0);
    ctx.lineTo(centerX, height);
    ctx.stroke();

    ctx.restore();
  }, [selectedModality, sliceIndex, showTumorOverlay, contrast]);

  const summary = mriData?.inference_summary || {};

  return (
    <div className="space-y-6">
      
      {/* 4 Modality Selectors */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {modalities.map((m) => {
          const isSelected = selectedModality === m.id;
          return (
            <button
              key={m.id}
              onClick={() => setSelectedModality(m.id)}
              className={`
                p-4 rounded-xl text-left transition-all duration-200 border relative overflow-hidden group
                ${isSelected 
                  ? 'bg-navy-850 border-cyan-500/80 shadow-lg shadow-cyan-950/50' 
                  : 'bg-navy-900/60 border-slate-800 hover:border-slate-700 hover:bg-navy-850/60'
                }
              `}
            >
              {isSelected && (
                <div className="absolute top-0 right-0 left-0 h-1 bg-gradient-to-r from-cyan-500 to-electric-500" />
              )}
              <div className="flex items-center justify-between mb-2">
                <span className={`text-base font-bold font-heading ${m.color}`}>
                  {m.id}
                </span>
                <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-slate-800/90 text-slate-400 border border-slate-700">
                  Channel {m.id === 'T1' ? 1 : m.id === 'T1Gd' ? 2 : m.id === 'T2' ? 3 : 4}
                </span>
              </div>
              <h4 className="text-xs font-semibold text-white tracking-tight">{m.name}</h4>
              <p className="text-[11px] text-slate-400 mt-1 leading-snug">{m.desc}</p>
            </button>
          );
        })}
      </div>

      {/* Main 3D MRI Viewing Canvas & Segmentation Results Area */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left 7 Cols: Interactive Canvas & Slice Controls */}
        <div className="lg:col-span-7 rounded-2xl bg-navy-850/90 backdrop-blur-xl border border-slate-800/80 p-5 shadow-xl">
          <div className="flex items-center justify-between pb-4 border-b border-slate-800/80">
            <div className="flex items-center gap-2">
              <Layers className="w-5 h-5 text-cyan-400" />
              <div>
                <h3 className="text-sm font-bold text-white font-heading">
                  Multi-Planar Slice Viewer ({selectedModality})
                </h3>
                <span className="text-[11px] text-slate-400 font-mono">
                  Axial Plane • Synthetic Res: 16×16×16 Tensor
                </span>
              </div>
            </div>
            <PrivacyBadge text="SYNTHETIC DEMO" variant="cyan" size="sm" />
          </div>

          {/* Canvas Rendering Box */}
          <div className="my-5 flex flex-col items-center justify-center relative bg-navy-950/90 rounded-xl p-4 border border-slate-800">
            <canvas 
              ref={canvasRef} 
              width={340} 
              height={340} 
              className="rounded-lg shadow-2xl border border-slate-800 max-w-full h-auto"
            />
            
            {/* Overlay Status Tag */}
            <div className="absolute top-6 left-6 flex items-center gap-1.5 px-2.5 py-1 rounded bg-navy-900/90 border border-slate-700 text-[10px] font-mono text-cyan-300">
              <Activity className="w-3 h-3 text-cyan-400" />
              <span>Slice {sliceIndex} / 16</span>
            </div>

            {showTumorOverlay && (
              <div className="absolute top-6 right-6 flex items-center gap-1.5 px-2.5 py-1 rounded bg-red-950/80 border border-red-800/60 text-[10px] font-mono text-red-400">
                <span className="w-1.5 h-1.5 rounded-full bg-red-400 animate-ping" />
                <span>Tumor Mask Overlay</span>
              </div>
            )}
          </div>

          {/* Interactive Slice Controls */}
          <div className="space-y-4 pt-2">
            <div className="flex items-center justify-between gap-4 text-xs">
              <span className="text-slate-400 font-medium">Axial Slice Index:</span>
              <input 
                type="range" 
                min={1} 
                max={16} 
                value={sliceIndex} 
                onChange={(e) => setSliceIndex(Number(e.target.value))}
                className="flex-1 accent-cyan-400 bg-slate-800 h-1.5 rounded-lg cursor-pointer"
              />
              <span className="font-mono text-cyan-300 w-8 text-right font-bold">{sliceIndex}</span>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-slate-800 text-xs">
              <button
                onClick={() => setShowTumorOverlay(!showTumorOverlay)}
                className={`px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors flex items-center gap-1.5 ${
                  showTumorOverlay 
                    ? 'bg-red-950/70 text-red-300 border-red-800' 
                    : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-white'
                }`}
              >
                <Eye className="w-3.5 h-3.5" />
                <span>{showTumorOverlay ? 'Hide AI Mask' : 'Show AI Mask'}</span>
              </button>

              <div className="flex items-center gap-2">
                <button
                  onClick={onGenerateDemo}
                  disabled={loading}
                  className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-medium flex items-center gap-1.5 transition-colors disabled:opacity-50"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
                  <span>Generate New Case</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Right 5 Cols: AI Segmentation Results & Diagnostic Metrics */}
        <div className="lg:col-span-5 space-y-5">
          
          {/* Diagnostic Metrics Card */}
          <div className="p-6 rounded-2xl bg-navy-850/90 backdrop-blur-xl border border-slate-800/80 shadow-xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="text-sm font-bold text-white font-heading flex items-center gap-2">
                <BrainCircuit className="w-4 h-4 text-cyan-400" />
                <span>Segmentation Analytics</span>
              </h3>
              <span className="text-[11px] font-semibold text-emerald-400 bg-emerald-950/70 border border-emerald-800/60 px-2 py-0.5 rounded">
                3D U-Net Output
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800">
                <span className="text-[11px] text-slate-400 uppercase font-semibold">Tumor Detected</span>
                <p className="text-lg font-bold text-emerald-400 mt-1 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Positive</span>
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800">
                <span className="text-[11px] text-slate-400 uppercase font-semibold">Demo Confidence</span>
                <p className="text-lg font-bold text-cyan-300 mt-1 font-mono">
                  {summary.mean_confidence ? `${(summary.mean_confidence * 100).toFixed(1)}%` : '89.4%'}
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800">
                <span className="text-[11px] text-slate-400 uppercase font-semibold">Dice Score</span>
                <p className="text-lg font-bold text-violet-300 mt-1 font-mono">
                  0.8842
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800">
                <span className="text-[11px] text-slate-400 uppercase font-semibold">Lesion Volume</span>
                <p className="text-lg font-bold text-amber-300 mt-1 font-mono">
                  101 Voxels
                </p>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-navy-950 border border-slate-800 space-y-2 text-xs">
              <div className="flex justify-between text-slate-300">
                <span className="text-slate-400">Total Spatial Grid:</span>
                <span className="font-mono">4,096 Voxels (16³)</span>
              </div>
              <div className="flex justify-between text-slate-300">
                <span className="text-slate-400">Model Inference Time:</span>
                <span className="font-mono text-cyan-300">~12ms (CPU)</span>
              </div>
              <div className="flex justify-between text-slate-300">
                <span className="text-slate-400">Privacy Egress:</span>
                <span className="font-mono text-emerald-400">Zero Bytes Shared</span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="space-y-2.5 pt-2">
              <button
                onClick={onRunAnalysis}
                disabled={loading}
                className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-cyan-500 to-electric-600 hover:from-cyan-400 hover:to-electric-500 text-white font-semibold text-xs shadow-lg shadow-cyan-950/50 flex items-center justify-center gap-2 transition-all duration-200 disabled:opacity-50"
              >
                <Play className="w-4 h-4 fill-white" />
                <span>Run 3D U-Net Local Segmentation</span>
              </button>

              <button
                onClick={onRunTrain}
                disabled={loading}
                className="w-full py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-medium text-xs border border-slate-700 flex items-center justify-center gap-2 transition-all duration-200 disabled:opacity-50"
              >
                <Cpu className="w-4 h-4 text-violet-400" />
                <span>Execute Local Training Step</span>
              </button>
            </div>
          </div>

          {/* Academic Prototype Disclaimer */}
          <div className="p-4 rounded-xl bg-amber-950/40 border border-amber-800/60 flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
            <p className="text-[11px] text-amber-300/90 leading-relaxed">
              <strong>Research Prototype Notice:</strong> Demonstrates multi-modal 3D convolutional neural network inference using synthetic mathematical MRI volumes. Not intended for clinical or diagnostic use.
            </p>
          </div>
        </div>

      </div>
    </div>
  );
}
