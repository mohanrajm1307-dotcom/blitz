import {Download, FileJson, FileSpreadsheet} from 'lucide-react';
import {SeverityLabel} from '../components/SeverityIndicator';
import {useDisastra} from '../context/DisastraContext';

export function ReportsPage() {
  const {
    uploadedMedia,
    detections,
    locations,
    agents,
    allocations,
    exportDetectionsCsv,
    exportGeoJson,
  } = useDisastra();

  const totalAffectedPop = locations.reduce(
    (s, l) => s + l.affectedPopulation,
    0
  );
  const totalStranded = locations.reduce((s, l) => s + l.strandedPeople, 0);
  const totalFloodedKm2 = locations.reduce((s, l) => s + l.floodedAreaKm2, 0);
  const highRiskZones = locations.filter(
    (l) => l.severity === 'Critical' || l.severity === 'High'
  );

  return (
    <div className="space-y-6">
      {/* Header & Export Actions */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-amber-300">
            Simulated Situation Report (SITREP) & Geospatial Exports
          </p>
          <h1 className="font-display font-bold text-2xl sm:text-3xl text-white mt-1">
            Reports & Data Export
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={exportDetectionsCsv}
            className="px-4 py-2.5 rounded-lg bg-[#10243D] hover:bg-[#163152] border border-white/15 text-xs font-semibold text-white inline-flex items-center gap-2 cursor-pointer"
          >
            <FileSpreadsheet className="w-4 h-4 text-[#20D9E8]" aria-hidden="true" />
            <span>Export CSV</span>
            <Download className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={exportGeoJson}
            className="px-4 py-2.5 rounded-lg bg-[#2585FF] hover:bg-[#1e74e6] text-xs font-semibold text-white inline-flex items-center gap-2 cursor-pointer"
          >
            <FileJson className="w-4 h-4" aria-hidden="true" />
            <span>Export GeoJSON</span>
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* 1. Disaster Overview */}
      <div className="rounded-xl bg-[#10243D] border border-white/10 p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-white/10">
          <h2 className="font-display font-semibold text-lg text-white">
            01. Disaster Overview & Metadata
          </h2>
          <span className="font-mono text-xs text-slate-400 tabular-nums">
            Source: {uploadedMedia?.fileName ?? 'N/A'} · Captured{' '}
            {uploadedMedia?.capturedAt ?? '2026-11-30'} · Simulated Demo
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="p-3.5 rounded-lg bg-[#071426] border border-white/10">
            <div className="text-xs text-slate-400">Monitored Sectors</div>
            <div className="font-mono text-2xl font-bold text-white mt-1 tabular-nums">
              {locations.length}
            </div>
          </div>
          <div className="p-3.5 rounded-lg bg-[#071426] border border-white/10">
            <div className="text-xs text-slate-400">Affected Population</div>
            <div className="font-mono text-2xl font-bold text-white mt-1 tabular-nums">
              {totalAffectedPop.toLocaleString()}
            </div>
          </div>
          <div className="p-3.5 rounded-lg bg-[#071426] border border-white/10">
            <div className="text-xs text-slate-400">Stranded Civilians</div>
            <div className="font-mono text-2xl font-bold text-red-400 mt-1 tabular-nums">
              {totalStranded}
            </div>
          </div>
          <div className="p-3.5 rounded-lg bg-[#071426] border border-white/10">
            <div className="text-xs text-slate-400">Flooded Footprint</div>
            <div className="font-mono text-2xl font-bold text-[#20D9E8] mt-1 tabular-nums">
              {totalFloodedKm2.toFixed(2)} km²
            </div>
          </div>
        </div>
      </div>

      {/* 2. High-Risk Areas & Damage Assessment */}
      <div className="rounded-xl bg-[#10243D] border border-white/10 p-6 space-y-4">
        <h2 className="font-display font-semibold text-lg text-white pb-3 border-b border-white/10">
          02. High-Risk Areas & Damage Assessment ({highRiskZones.length} Priority Sectors)
        </h2>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-white/10 text-slate-400">
                <th className="py-2 pr-4 font-semibold">Sector</th>
                <th className="py-2 pr-4 font-semibold">Coordinates</th>
                <th className="py-2 pr-4 font-semibold">Severity</th>
                <th className="py-2 pr-4 font-semibold">Major/Destroyed Bldgs</th>
                <th className="py-2 pr-4 font-semibold">Road Damage</th>
                <th className="py-2 font-semibold">Updated</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {locations.map((loc) => (
                <tr key={loc.id}>
                  <td className="py-3 pr-4 font-medium text-white">{loc.name}</td>
                  <td className="py-3 pr-4 font-mono tabular-nums text-slate-300">
                    {loc.lat.toFixed(4)}, {loc.lng.toFixed(4)}
                  </td>
                  <td className="py-3 pr-4">
                    <SeverityLabel severity={loc.severity} />
                  </td>
                  <td className="py-3 pr-4 font-mono tabular-nums text-slate-200">
                    {loc.buildingsDamaged.major + loc.buildingsDamaged.destroyed} /{' '}
                    {loc.buildingsTotal}
                  </td>
                  <td className="py-3 pr-4 font-mono tabular-nums text-orange-400">
                    {loc.roadDamagePercent}%
                  </td>
                  <td className="py-3 font-mono tabular-nums text-slate-400">
                    {loc.lastUpdated}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. Detected Objects & AI Agent Recommendations */}
      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 rounded-xl bg-[#10243D] border border-white/10 p-6 space-y-4">
          <h2 className="font-display font-semibold text-lg text-white pb-3 border-b border-white/10">
            03. Detected Objects ({detections.length} Records)
          </h2>
          <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
            {detections.map((d) => (
              <div
                key={d.id}
                className="p-3 rounded-lg bg-[#071426] border border-white/10 text-xs flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="font-semibold text-white truncate">
                    {d.objectClass} — {d.label}
                  </div>
                  <div className="text-slate-400 font-mono text-[11px] mt-0.5 tabular-nums">
                    {d.lat.toFixed(4)}, {d.lng.toFixed(4)} · {d.timestamp}
                  </div>
                </div>
                <span className="font-mono text-[#20D9E8] font-semibold tabular-nums shrink-0">
                  {(d.confidence * 100).toFixed(0)}%
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-6 rounded-xl bg-[#10243D] border border-white/10 p-6 space-y-4">
          <h2 className="font-display font-semibold text-lg text-white pb-3 border-b border-white/10">
            04. AI Agent Recommendations & Resource Allocation
          </h2>
          <div className="space-y-3">
            {agents.map((ag) => (
              <div
                key={ag.id}
                className="p-3 rounded-lg bg-[#071426] border border-white/10 text-xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-[#20D9E8]">
                    0{ag.order}. {ag.name}
                  </span>
                  <span className="text-slate-400 font-mono">{ag.status}</span>
                </div>
                <p className="text-slate-200 mt-1 leading-relaxed">
                  {ag.outputSummary}
                </p>
              </div>
            ))}
          </div>

          <div className="pt-3 border-t border-white/10">
            <h3 className="text-xs font-semibold text-slate-300 mb-2">
              Committed Resource Allocations ({allocations.length})
            </h3>
            <div className="space-y-1.5 text-xs">
              {allocations.map((al) => (
                <div
                  key={al.id}
                  className="flex flex-wrap items-center justify-between gap-2 text-slate-200"
                >
                  <span>
                    {al.resourceName} -&gt; {al.locationName}
                  </span>
                  <span className="font-mono text-[11px] text-slate-400 tabular-nums">
                    {al.assignedAt}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
