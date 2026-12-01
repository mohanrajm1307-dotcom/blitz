import {
  Building2,
  Droplets,
  Globe,
  Route,
  Truck,
  Wrench,
} from 'lucide-react';
import {useState} from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {SeverityLabel} from '../components/SeverityIndicator';
import {useDisastra} from '../context/DisastraContext';
import {SeverityLevel} from '../types/disaster';

const SEVERITY_FILTERS: Array<'All' | SeverityLevel> = [
  'All',
  'Critical',
  'High',
  'Moderate',
  'Low',
];

export function DamageAssessmentPage() {
  const {
    locations,
    selectedLocationId,
    setSelectedLocationId,
    setActivePage,
  } = useDisastra();

  const [severityFilter, setSeverityFilter] = useState<'All' | SeverityLevel>(
    'All'
  );

  const filteredLocations =
    severityFilter === 'All'
      ? locations
      : locations.filter((l) => l.severity === severityFilter);

  const inspected =
    locations.find((l) => l.id === selectedLocationId) ?? locations[0];

  const totals = locations.reduce(
    (acc, loc) => {
      acc.intact += loc.buildingsDamaged.intact;
      acc.minor += loc.buildingsDamaged.minor;
      acc.major += loc.buildingsDamaged.major;
      acc.destroyed += loc.buildingsDamaged.destroyed;
      acc.floodedKm2 += loc.floodedAreaKm2;
      return acc;
    },
    {intact: 0, minor: 0, major: 0, destroyed: 0, floodedKm2: 0}
  );

  const avgRoadDamage = Math.round(
    locations.reduce((s, l) => s + l.roadDamagePercent, 0) / locations.length
  );

  const chartData = locations.map((l) => ({
    sector: l.sectorCode,
    Intact: l.buildingsDamaged.intact,
    Minor: l.buildingsDamaged.minor,
    Major: l.buildingsDamaged.major,
    Destroyed: l.buildingsDamaged.destroyed,
  }));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-amber-300">
            Simulated Structural & Hydrological Assessment
          </p>
          <h1 className="font-display font-bold text-2xl sm:text-3xl text-white mt-1">
            AI Damage Assessment
          </h1>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {SEVERITY_FILTERS.map((sev) => (
            <button
              key={sev}
              type="button"
              onClick={() => setSeverityFilter(sev)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                severityFilter === sev
                  ? 'bg-[#2585FF] text-white'
                  : 'bg-[#10243D] text-slate-300 hover:text-white border border-white/10'
              }`}
            >
              {sev}
            </button>
          ))}
        </div>
      </div>

      {/* Category Summary Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="rounded-xl bg-[#10243D] border border-white/10 p-5">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Building Damage Split</span>
            <Building2 className="w-4 h-4 text-[#20D9E8]" aria-hidden="true" />
          </div>
          <div className="font-mono text-2xl font-bold text-white mt-2 tabular-nums">
            {totals.major + totals.destroyed} Major/Destroyed
          </div>
          <div className="text-xs text-slate-400 mt-2 tabular-nums">
            {totals.minor} minor · {totals.intact} intact
          </div>
        </div>

        <div className="rounded-xl bg-[#10243D] border border-white/10 p-5">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Mean Road Obstruction</span>
            <Route className="w-4 h-4 text-orange-400" aria-hidden="true" />
          </div>
          <div className="font-mono text-2xl font-bold text-orange-400 mt-2 tabular-nums">
            {avgRoadDamage}%
          </div>
          <div className="text-xs text-slate-400 mt-2">
            Arterial & causeway disruption
          </div>
        </div>

        <div className="rounded-xl bg-[#10243D] border border-white/10 p-5">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Flood-Affected Footprint</span>
            <Droplets className="w-4 h-4 text-[#2585FF]" aria-hidden="true" />
          </div>
          <div className="font-mono text-2xl font-bold text-[#20D9E8] mt-2 tabular-nums">
            {totals.floodedKm2.toFixed(2)} km²
          </div>
          <div className="text-xs text-slate-400 mt-2">
            Peak depth 1.85 m in Sector 4
          </div>
        </div>

        <div className="rounded-xl bg-[#10243D] border border-white/10 p-5">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Critical Infrastructure Hits</span>
            <Wrench className="w-4 h-4 text-red-400" aria-hidden="true" />
          </div>
          <div className="font-mono text-2xl font-bold text-red-400 mt-2 tabular-nums">
            {locations.reduce((s, l) => s + l.infrastructureImpact.length, 0)}
          </div>
          <div className="text-xs text-slate-400 mt-2">
            Substations, viaducts & seawalls
          </div>
        </div>
      </div>

      {/* Visual Building Comparison Chart */}
      <div className="rounded-xl bg-[#10243D] border border-white/10 p-5">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="font-display font-semibold text-base text-white">
              Building Structural Grade Comparison by Sector
            </h2>
            <p className="text-xs text-slate-400">
              Stacked classification from intact structures to destroyed footprints
            </p>
          </div>
          <span className="text-xs font-mono text-slate-400">Simulated</span>
        </div>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{top: 8, right: 16, left: -12, bottom: 0}}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.07)" />
              <XAxis dataKey="sector" stroke="#94a3b8" fontSize={12} />
              <YAxis stroke="#94a3b8" fontSize={12} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#071426',
                  border: '1px solid rgba(255,255,255,0.15)',
                  borderRadius: '8px',
                  color: '#f8fafc',
                  fontSize: '12px',
                }}
              />
              <Legend wrapperStyle={{fontSize: '12px'}} />
              <Bar dataKey="Intact" stackId="a" fill="#22C55E" />
              <Bar dataKey="Minor" stackId="a" fill="#EAB308" />
              <Bar dataKey="Major" stackId="a" fill="#F97316" />
              <Bar dataKey="Destroyed" stackId="a" fill="#EF4444" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Sector List + Location Inspector */}
      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 rounded-xl bg-[#10243D] border border-white/10 p-5">
          <h2 className="font-display font-semibold text-base text-white mb-3">
            Affected Locations ({filteredLocations.length})
          </h2>
          <div className="divide-y divide-white/10">
            {filteredLocations.map((loc) => {
              const isSelected = inspected.id === loc.id;
              return (
                <button
                  key={loc.id}
                  type="button"
                  onClick={() => setSelectedLocationId(loc.id)}
                  className={`w-full py-3.5 px-3 -mx-3 rounded-lg text-left transition-colors flex items-center justify-between gap-4 cursor-pointer ${
                    isSelected ? 'bg-[#2585FF]/15' : 'hover:bg-white/5'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-white truncate">
                      {loc.name}
                    </div>
                    <div className="text-xs text-slate-400 mt-1 tabular-nums">
                      {loc.disasterType} · {loc.buildingsDamaged.major + loc.buildingsDamaged.destroyed}{' '}
                      severe buildings · {loc.floodedAreaKm2} km² flooded
                    </div>
                  </div>
                  <div className="shrink-0 text-right">
                    <SeverityLabel severity={loc.severity} />
                    <div className="font-mono text-[11px] text-slate-400 mt-1 tabular-nums">
                      Priority {loc.priorityScore}/100
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Detailed Location Inspector */}
        <div className="lg:col-span-6 rounded-xl bg-[#10243D] border border-white/10 p-5 space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-white/10">
            <div>
              <div className="font-mono text-xs text-[#20D9E8]">
                {inspected.sectorCode} · {inspected.lat.toFixed(4)},{' '}
                {inspected.lng.toFixed(4)}
              </div>
              <h2 className="font-display font-bold text-xl text-white mt-1">
                {inspected.name}
              </h2>
            </div>
            <SeverityLabel severity={inspected.severity} />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div className="p-3 rounded-lg bg-[#071426] border border-white/10">
              <div className="text-slate-400">Affected Pop.</div>
              <div className="font-mono text-lg font-bold text-white mt-1 tabular-nums">
                {inspected.affectedPopulation}
              </div>
            </div>
            <div className="p-3 rounded-lg bg-[#071426] border border-white/10">
              <div className="text-slate-400">Stranded</div>
              <div className="font-mono text-lg font-bold text-red-400 mt-1 tabular-nums">
                {inspected.strandedPeople}
              </div>
            </div>
            <div className="p-3 rounded-lg bg-[#071426] border border-white/10">
              <div className="text-slate-400">Road Damage</div>
              <div className="font-mono text-lg font-bold text-orange-400 mt-1 tabular-nums">
                {inspected.roadDamagePercent}%
              </div>
            </div>
            <div className="p-3 rounded-lg bg-[#071426] border border-white/10">
              <div className="text-slate-400">Water Depth</div>
              <div className="font-mono text-lg font-bold text-[#20D9E8] mt-1 tabular-nums">
                {inspected.waterDepthMeters.toFixed(2)} m
              </div>
            </div>
          </div>

          {/* Visual Building Breakdown Bar */}
          <div>
            <div className="flex items-center justify-between text-xs mb-2">
              <span className="font-semibold text-slate-200">
                Building Damage Proportions ({inspected.buildingsTotal} total)
              </span>
              <span className="text-slate-400">Simulated Estimate</span>
            </div>
            <div className="h-3 rounded-full overflow-hidden flex bg-[#071426]">
              <div
                style={{
                  width: `${(inspected.buildingsDamaged.intact / inspected.buildingsTotal) * 100}%`,
                }}
                className="bg-emerald-500"
                title={`Intact: ${inspected.buildingsDamaged.intact}`}
              />
              <div
                style={{
                  width: `${(inspected.buildingsDamaged.minor / inspected.buildingsTotal) * 100}%`,
                }}
                className="bg-amber-400"
                title={`Minor: ${inspected.buildingsDamaged.minor}`}
              />
              <div
                style={{
                  width: `${(inspected.buildingsDamaged.major / inspected.buildingsTotal) * 100}%`,
                }}
                className="bg-orange-500"
                title={`Major: ${inspected.buildingsDamaged.major}`}
              />
              <div
                style={{
                  width: `${(inspected.buildingsDamaged.destroyed / inspected.buildingsTotal) * 100}%`,
                }}
                className="bg-red-500"
                title={`Destroyed: ${inspected.buildingsDamaged.destroyed}`}
              />
            </div>
            <div className="grid grid-cols-4 gap-2 mt-2 text-[11px] font-mono tabular-nums text-slate-300">
              <span>Intact: {inspected.buildingsDamaged.intact}</span>
              <span>Minor: {inspected.buildingsDamaged.minor}</span>
              <span>Major: {inspected.buildingsDamaged.major}</span>
              <span>Destroyed: {inspected.buildingsDamaged.destroyed}</span>
            </div>
          </div>

          {/* Infrastructure Damage Notes */}
          <div>
            <div className="text-xs font-semibold text-slate-200 mb-2">
              Infrastructure Impact & Priority Rationale
            </div>
            <ul className="space-y-1.5 text-xs text-slate-300">
              {inspected.infrastructureImpact.map((item) => (
                <li key={item}>· {item}</li>
              ))}
            </ul>
            <p className="text-xs text-slate-400 mt-3 leading-relaxed">
              {inspected.priorityReason}
            </p>
          </div>

          {/* Actions */}
          <div className="pt-3 border-t border-white/10 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => setActivePage('map')}
              className="px-3.5 py-2 rounded-lg bg-[#071426] hover:bg-[#163152] border border-white/15 text-xs font-semibold text-white inline-flex items-center gap-2 cursor-pointer"
            >
              <Globe className="w-3.5 h-3.5 text-[#20D9E8]" aria-hidden="true" />
              <span>Locate on GIS Map</span>
            </button>
            <button
              type="button"
              onClick={() => setActivePage('resources')}
              className="px-3.5 py-2 rounded-lg bg-[#2585FF] hover:bg-[#1e74e6] text-xs font-semibold text-white inline-flex items-center gap-2 cursor-pointer"
            >
              <Truck className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Assign Emergency Team</span>
            </button>
            <button
              type="button"
              onClick={() => setActivePage('routes')}
              className="px-3.5 py-2 rounded-lg bg-[#071426] hover:bg-[#163152] border border-white/15 text-xs font-semibold text-[#20D9E8] inline-flex items-center gap-2 cursor-pointer"
            >
              <Route className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Plan Access Route</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
