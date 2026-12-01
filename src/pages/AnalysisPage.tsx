import {
  Bot,
  Camera,
  CheckCircle2,
  Eye,
  EyeOff,
  FileVideo,
  Info,
  Play,
  Upload,
} from 'lucide-react';
import React, {useRef, useState} from 'react';
import {SAMPLE_MEDIA_PRESETS} from '../data/demoScenario';
import {useDisastra} from '../context/DisastraContext';
import {MediaModality, ObjectClass} from '../types/disaster';
import {SeverityLabel} from '../components/SeverityIndicator';

const CLASS_COLORS: Record<ObjectClass, string> = {
  People: '#F43F5E',
  Vehicles: '#F59E0B',
  Buildings: '#38BDF8',
  Roads: '#A855F7',
  'Flood-affected areas': '#20D9E8',
};

const CLASS_FILTERS: Array<'All' | ObjectClass> = [
  'All',
  'People',
  'Vehicles',
  'Buildings',
  'Roads',
  'Flood-affected areas',
];

export function AnalysisPage() {
  const {
    uploadedMedia,
    detections,
    analysisStage,
    analysisProgress,
    analysisEngineLabel,
    selectSamplePreset,
    uploadCustomMedia,
    startMediaAnalysis,
    setActivePage,
  } = useDisastra();

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [selectedModality, setSelectedModality] =
    useState<MediaModality>('Drone Image');
  const [dragActive, setDragActive] = useState(false);
  const [showBoxes, setShowBoxes] = useState(true);
  const [classFilter, setClassFilter] = useState<'All' | ObjectClass>('All');
  const [selectedDetectionId, setSelectedDetectionId] = useState<string | null>(
    null
  );

  const handleFiles = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    uploadCustomMedia(files[0], selectedModality);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragActive(false);
    handleFiles(e.dataTransfer.files);
  };

  const filteredDetections =
    classFilter === 'All'
      ? detections
      : detections.filter((d) => d.objectClass === classFilter);

  const visibleBoxes = showBoxes && analysisStage === 'completed';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-amber-300">
            {analysisEngineLabel} · Synthetic Bounding Boxes (Demo Mode)
          </p>
          <h1 className="font-display font-bold text-2xl sm:text-3xl text-white mt-1">
            Satellite & Drone Media Analysis
          </h1>
        </div>

        <button
          type="button"
          onClick={() => setActivePage('agents')}
          className="px-4 py-2 rounded-lg bg-[#10243D] hover:bg-[#163152] border border-white/15 text-xs font-semibold text-[#20D9E8] inline-flex items-center gap-2 cursor-pointer"
        >
          <Bot className="w-4 h-4" aria-hidden="true" />
          <span>Send Detections to Agentic Control</span>
        </button>
      </div>

      {/* Explicit Simulated Mode Notice */}
      <div className="rounded-xl bg-[#10243D] border border-amber-400/30 p-4 flex items-start gap-3">
        <Info className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" aria-hidden="true" />
        <p className="text-xs text-slate-200 leading-relaxed">
          <strong className="text-amber-300">Demo Analysis Mode Active:</strong>{' '}
          No external computer-vision model is connected in this browser sandbox.
          Detections, confidence scores, and coordinates shown below are simulated
          demonstration outputs rather than live model predictions.
        </p>
      </div>

      {/* Upload + Sample Scenario Presets */}
      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 space-y-4">
          <div className="rounded-xl bg-[#10243D] border border-white/10 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display font-semibold text-base text-white">
                Upload Aerial Media
              </h2>
              <span className="text-xs text-slate-400">JPG, PNG, MP4, WebM</span>
            </div>

            {/* Modality Selector */}
            <div className="grid grid-cols-3 gap-1.5 p-1 rounded-lg bg-[#071426] border border-white/10">
              {(
                ['Satellite Image', 'Drone Image', 'Drone Video'] as MediaModality[]
              ).map((mod) => (
                <button
                  key={mod}
                  type="button"
                  onClick={() => setSelectedModality(mod)}
                  className={`py-1.5 px-2 rounded-md text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    selectedModality === mod
                      ? 'bg-[#2585FF] text-white'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {mod}
                </button>
              ))}
            </div>

            {/* Drag and Drop Zone */}
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragActive(true);
              }}
              onDragLeave={() => setDragActive(false)}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  fileInputRef.current?.click();
                }
              }}
              className={`rounded-xl border-2 border-dashed p-6 text-center transition-colors cursor-pointer ${
                dragActive
                  ? 'border-[#20D9E8] bg-[#20D9E8]/10'
                  : 'border-white/15 hover:border-[#2585FF]/60 bg-[#071426]/60'
              }`}
            >
              <Upload
                className="w-7 h-7 text-[#20D9E8] mx-auto"
                aria-hidden="true"
              />
              <p className="text-sm font-semibold text-white mt-3">
                Drop {selectedModality.toLowerCase()} here or click to browse
              </p>
              <p className="text-xs text-slate-400 mt-1">
                Supports orthomosaic imagery & UAV reconnaissance video
              </p>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*,video/*"
                className="hidden"
                onChange={(e) => handleFiles(e.target.files)}
              />
            </div>

            {/* Built-in Sample Presets */}
            <div>
              <div className="text-xs font-semibold text-slate-300 mb-2">
                Or select a built-in disaster sample:
              </div>
              <div className="space-y-2">
                {SAMPLE_MEDIA_PRESETS.map((preset) => {
                  const isSelected = uploadedMedia?.presetId === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => selectSamplePreset(preset.id)}
                      className={`w-full p-2.5 rounded-lg border text-left transition-colors flex items-center gap-3 cursor-pointer ${
                        isSelected
                          ? 'bg-[#2585FF]/15 border-[#2585FF]/50'
                          : 'bg-[#071426]/60 border-white/10 hover:border-white/25'
                      }`}
                    >
                      <img
                        src={preset.imageUrl}
                        alt={preset.title}
                        referrerPolicy="no-referrer"
                        className="w-16 h-10 rounded object-cover shrink-0 bg-[#071426]"
                      />
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-white truncate">
                          {preset.title}
                        </div>
                        <div className="text-[11px] text-slate-400 mt-0.5">
                          {preset.modality} · {preset.disasterType}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* File Metadata & Start Analysis */}
            {uploadedMedia && (
              <div className="pt-3 border-t border-white/10 space-y-3">
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <span className="text-slate-400">File: </span>
                    <span className="text-white font-mono truncate block">
                      {uploadedMedia.fileName}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400">Modality: </span>
                    <span className="text-[#20D9E8] font-medium block">
                      {uploadedMedia.modality}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400">Size / Res: </span>
                    <span className="text-slate-200 font-mono tabular-nums block">
                      {uploadedMedia.fileSize} · {uploadedMedia.resolution}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400">Captured: </span>
                    <span className="text-slate-200 font-mono tabular-nums block">
                      {uploadedMedia.capturedAt}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => startMediaAnalysis()}
                  disabled={
                    analysisStage === 'uploading' || analysisStage === 'analyzing'
                  }
                  className="w-full py-2.5 px-4 rounded-lg bg-[#2585FF] hover:bg-[#1e74e6] disabled:opacity-60 text-white text-sm font-semibold transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Play className="w-4 h-4" aria-hidden="true" />
                  <span>
                    {analysisStage === 'uploading'
                      ? 'Preparing Media...'
                      : analysisStage === 'analyzing'
                        ? 'Running Simulated Detection...'
                        : 'Start Analysis'}
                  </span>
                </button>

                {/* Progress Indicator */}
                <div>
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="text-slate-300">
                      {analysisStage === 'completed'
                        ? 'Simulated Analysis Complete'
                        : analysisStage === 'idle'
                          ? 'Ready for analysis'
                          : 'Processing aerial frames...'}
                    </span>
                    <span className="font-mono text-[#20D9E8] tabular-nums">
                      {analysisProgress}%
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-[#071426] overflow-hidden border border-white/10">
                    <div
                      className="h-full bg-[#20D9E8] transition-all duration-300"
                      style={{width: `${analysisProgress}%`}}
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Media Preview + Bounding Boxes */}
        <div className="lg:col-span-7 rounded-xl bg-[#10243D] border border-white/10 p-5 flex flex-col">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-2">
              {uploadedMedia?.isVideo ? (
                <FileVideo className="w-4 h-4 text-[#20D9E8]" aria-hidden="true" />
              ) : (
                <Camera className="w-4 h-4 text-[#20D9E8]" aria-hidden="true" />
              )}
              <h2 className="font-display font-semibold text-base text-white">
                Detection Viewport & Bounding Boxes
              </h2>
            </div>

            <button
              type="button"
              onClick={() => setShowBoxes((b) => !b)}
              className="px-3 py-1.5 rounded-lg bg-[#071426] border border-white/10 text-xs font-medium text-slate-200 hover:text-white inline-flex items-center gap-1.5 cursor-pointer"
            >
              {showBoxes ? (
                <>
                  <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Hide Bounding Boxes</span>
                </>
              ) : (
                <>
                  <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Show Bounding Boxes</span>
                </>
              )}
            </button>
          </div>

          <div className="relative rounded-xl overflow-hidden bg-[#071426] border border-white/10 aspect-video flex items-center justify-center">
            {uploadedMedia ? (
              uploadedMedia.isVideo ? (
                <video
                  src={uploadedMedia.previewUrl}
                  controls
                  className="w-full h-full object-contain"
                />
              ) : (
                <img
                  src={uploadedMedia.previewUrl}
                  alt={uploadedMedia.fileName}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              )
            ) : (
              <div className="text-xs text-slate-400">
                Upload an aerial image or video to preview detections.
              </div>
            )}

            {/* Bounding Box Overlays */}
            {visibleBoxes &&
              !uploadedMedia?.isVideo &&
              filteredDetections.map((det) => {
                const color = CLASS_COLORS[det.objectClass];
                const isSelected = selectedDetectionId === det.id;
                return (
                  <button
                    key={det.id}
                    type="button"
                    onClick={() => setSelectedDetectionId(det.id)}
                    style={{
                      left: `${det.bbox.x}%`,
                      top: `${det.bbox.y}%`,
                      width: `${det.bbox.width}%`,
                      height: `${det.bbox.height}%`,
                      borderColor: color,
                      backgroundColor: isSelected
                        ? `${color}28`
                        : `${color}12`,
                    }}
                    className={`absolute border-2 rounded-sm transition-transform cursor-pointer focus-visible:outline-none ${
                      isSelected ? 'ring-2 ring-white z-10' : ''
                    }`}
                    title={`${det.objectClass}: ${det.label} (${(
                      det.confidence * 100
                    ).toFixed(0)}%)`}
                  >
                    <span
                      style={{backgroundColor: color}}
                      className="absolute -top-5 left-0 px-1.5 py-0.5 rounded-t text-[10px] font-mono font-bold text-[#071426] whitespace-nowrap"
                    >
                      {det.objectClass} {(det.confidence * 100).toFixed(0)}%
                    </span>
                  </button>
                );
              })}
          </div>

          {/* Class Color Key */}
          <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-slate-300">
            {(Object.keys(CLASS_COLORS) as ObjectClass[]).map((cls) => (
              <div key={cls} className="flex items-center gap-1.5">
                <span
                  className="w-3 h-3 rounded-xs inline-block"
                  style={{backgroundColor: CLASS_COLORS[cls]}}
                  aria-hidden="true"
                />
                <span>{cls}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Analysis Results Panel */}
      <div className="rounded-xl bg-[#10243D] border border-white/10 p-5">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
          <div>
            <h2 className="font-display font-semibold text-base text-white">
              Detected Objects Inventory ({filteredDetections.length})
            </h2>
            <p className="text-xs text-slate-400">
              All records tagged as simulated demo output with bounding boxes and geo-coordinates
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {CLASS_FILTERS.map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setClassFilter(f)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  classFilter === f
                    ? 'bg-[#2585FF] text-white'
                    : 'bg-[#071426] text-slate-300 hover:text-white border border-white/10'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        {analysisStage !== 'completed' ? (
          <div className="py-10 text-center text-sm text-slate-400 border border-dashed border-white/10 rounded-xl">
            Click <strong className="text-white">Start Analysis</strong> above to
            extract simulated objects from the staged media.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-white/10 text-slate-400">
                  <th className="py-2.5 pr-4 font-semibold">Class</th>
                  <th className="py-2.5 pr-4 font-semibold">Detected Feature</th>
                  <th className="py-2.5 pr-4 font-semibold">Confidence</th>
                  <th className="py-2.5 pr-4 font-semibold">Bounding Box (%)</th>
                  <th className="py-2.5 pr-4 font-semibold">Estimated Location</th>
                  <th className="py-2.5 pr-4 font-semibold">Severity</th>
                  <th className="py-2.5 font-semibold">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {filteredDetections.map((det) => {
                  const active = selectedDetectionId === det.id;
                  return (
                    <tr
                      key={det.id}
                      onClick={() => setSelectedDetectionId(det.id)}
                      className={`cursor-pointer transition-colors ${
                        active ? 'bg-[#2585FF]/15' : 'hover:bg-white/5'
                      }`}
                    >
                      <td className="py-3 pr-4 font-semibold whitespace-nowrap">
                        <span style={{color: CLASS_COLORS[det.objectClass]}}>
                          {det.objectClass}
                        </span>
                      </td>
                      <td className="py-3 pr-4 text-slate-100">
                        <div>{det.label}</div>
                        <div className="text-[11px] text-slate-400 mt-0.5">
                          Simulated Demo Detection
                        </div>
                      </td>
                      <td className="py-3 pr-4 font-mono tabular-nums text-[#20D9E8]">
                        {(det.confidence * 100).toFixed(1)}%
                      </td>
                      <td className="py-3 pr-4 font-mono tabular-nums text-slate-300 whitespace-nowrap">
                        [{det.bbox.x}, {det.bbox.y}, {det.bbox.width}, {det.bbox.height}]
                      </td>
                      <td className="py-3 pr-4">
                        <div className="text-slate-200">{det.sector}</div>
                        <div className="font-mono text-[11px] text-slate-400 tabular-nums">
                          {det.lat.toFixed(4)}, {det.lng.toFixed(4)}
                        </div>
                      </td>
                      <td className="py-3 pr-4">
                        <SeverityLabel severity={det.severity} />
                      </td>
                      <td className="py-3 font-mono tabular-nums text-slate-400 whitespace-nowrap">
                        <span className="inline-flex items-center gap-1">
                          <CheckCircle2
                            className="w-3 h-3 text-emerald-400"
                            aria-hidden="true"
                          />
                          {det.timestamp}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
