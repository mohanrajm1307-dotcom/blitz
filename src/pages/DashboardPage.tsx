import {
  AlertOctagon,
  ArrowUpRight,
  Bot,
  Building2,
  Camera,
  Eye,
  ShieldAlert,
  Users,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {LeafletMap} from '../components/LeafletMap';
import {SEVERITY_COLORS, SeverityLabel} from '../components/SeverityIndicator';
import {useDisastra} from '../context/DisastraContext';
import {DisasterType, SeverityLevel} from '../types/disaster';

export function DashboardPage() {
  const {
    detections,
    locations,
    facilities,
    roads,
    resources,
    notifications,
    setActivePage,
    setSelectedLocationId,
    loadSampleDisasterScenario,
  } = useDisastra();

  const totalAffectedBuildings = locations.reduce(
    (sum, l) =>
      sum +
      l.buildingsDamaged.minor +
      l.buildingsDamaged.major +
      l.buildingsDamaged.destroyed,
    0
  );

  const highRiskCount = locations.filter(
    (l) => l.severity === 'Critical' || l.severity === 'High'
  ).length;

  const availableTeamsCount = resources.filter(
    (r) => r.category === 'Rescue Team' && r.status === 'Available'
  ).length;

  const totalStranded = locations.reduce((sum, l) => sum + l.strandedPeople, 0);

  const disasterTypeData: Array<{type: DisasterType; count: number; population: number}> =
    (['Flood', 'Cyclone', 'Earthquake', 'Landslide'] as DisasterType[]).map(
      (type) => {
        const matching = locations.filter((l) => l.disasterType === type);
        return {
          type,
          count: matching.length,
          population: matching.reduce((s, m) => s + m.affectedPopulation, 0),
        };
      }
    );

  const riskDistributionData: Array<{
    severity: SeverityLevel;
    count: number;
    color: string;
  }> = (['Critical', 'High', 'Moderate', 'Low'] as SeverityLevel[]).map(
    (sev) => ({
      severity: sev,
      count: locations.filter((l) => l.severity === sev).length,
      color: SEVERITY_COLORS[sev].hex,
    })
  );

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-amber-300">
            Simulated Operations Dataset · Demo Analytics
          </p>
          <h1 className="font-display font-bold text-2xl sm:text-3xl text-white mt-1">
            Emergency Command Dashboard
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setActivePage('analysis')}
            className="px-3.5 py-2 rounded-lg bg-[#10243D] hover:bg-[#163152] border border-white/10 text-xs font-semibold text-slate-100 inline-flex items-center gap-2 cursor-pointer"
          >
            <Camera className="w-3.5 h-3.5 text-[#20D9E8]" aria-hidden="true" />
            <span>Analyze Imagery</span>
          </button>
          <button
            type="button"
            onClick={() => setActivePage('agents')}
            className="px-3.5 py-2 rounded-lg bg-[#2585FF] hover:bg-[#1e74e6] text-xs font-semibold text-white inline-flex items-center gap-2 cursor-pointer"
          >
            <Bot className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Run AI Agents</span>
          </button>
        </div>
      </div>

      {/* Primary KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="rounded-xl bg-[#10243D] border border-white/10 p-5">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Total Detected Objects</span>
            <Eye className="w-4 h-4 text-[#20D9E8]" aria-hidden="true" />
          </div>
          <div className="font-mono text-3xl font-bold text-white mt-2 tabular-nums">
            {detections.length}
          </div>
          <div className="text-xs text-slate-400 mt-2">
            From current imagery · Simulated
          </div>
        </div>

        <div className="rounded-xl bg-[#10243D] border border-white/10 p-5">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Affected Buildings</span>
            <Building2 className="w-4 h-4 text-orange-400" aria-hidden="true" />
          </div>
          <div className="font-mono text-3xl font-bold text-white mt-2 tabular-nums">
            {totalAffectedBuildings}
          </div>
          <div className="text-xs text-slate-400 mt-2">
            Minor, major & destroyed structures
          </div>
        </div>

        <div className="rounded-xl bg-[#10243D] border border-white/10 p-5">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>High-Risk Locations</span>
            <ShieldAlert className="w-4 h-4 text-red-400" aria-hidden="true" />
          </div>
          <div className="font-mono text-3xl font-bold text-red-400 mt-2 tabular-nums">
            {highRiskCount}
          </div>
          <div className="text-xs text-slate-400 mt-2">
            {totalStranded} stranded civilians estimated
          </div>
        </div>

        <div className="rounded-xl bg-[#10243D] border border-white/10 p-5">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Available Rescue Teams</span>
            <Users className="w-4 h-4 text-emerald-400" aria-hidden="true" />
          </div>
          <div className="font-mono text-3xl font-bold text-emerald-400 mt-2 tabular-nums">
            {availableTeamsCount}
          </div>
          <div className="text-xs text-slate-400 mt-2">
            Ready for sector deployment
          </div>
        </div>
      </div>

      {/* Active Disaster Alerts Bar */}
      <div className="rounded-xl bg-[#10243D] border border-red-500/30 p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <AlertOctagon className="w-5 h-5 text-red-400 shrink-0" aria-hidden="true" />
          <div className="min-w-0">
            <div className="text-sm font-semibold text-white">
              Active Critical Alerts: Riverbend Colony (1.85m flood) & Harbor Seawall Breach
            </div>
            <div className="text-xs text-slate-300 mt-0.5">
              Simulated emergency telemetry · Immediate boat & medical dispatch advised.
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => loadSampleDisasterScenario('agents')}
            className="px-3 py-1.5 rounded-lg bg-red-500/15 hover:bg-red-500/25 border border-red-500/35 text-xs font-semibold text-red-300 transition-colors cursor-pointer"
          >
            Prioritise Response
          </button>
          <button
            type="button"
            onClick={() => setActivePage('resources')}
            className="px-3 py-1.5 rounded-lg bg-[#2585FF] hover:bg-[#1e74e6] text-xs font-semibold text-white transition-colors cursor-pointer"
          >
            Dispatch Teams
          </button>
        </div>
      </div>

      {/* Charts & Map Grid */}
      <div className="grid lg:grid-cols-12 gap-6">
        {/* Disaster Type Distribution */}
        <div className="lg:col-span-6 rounded-xl bg-[#10243D] border border-white/10 p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-display font-semibold text-base text-white">
                Disaster Type Distribution
              </h2>
              <p className="text-xs text-slate-400">
                Active simulated sectors & affected population
              </p>
            </div>
            <span className="text-xs font-mono text-slate-400">Simulated</span>
          </div>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={disasterTypeData} margin={{top: 8, right: 12, left: -12, bottom: 0}}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.07)" />
                <XAxis dataKey="type" stroke="#94a3b8" fontSize={12} />
                <YAxis stroke="#94a3b8" fontSize={12} allowDecimals={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#071426',
                    border: '1px solid rgba(255,255,255,0.15)',
                    borderRadius: '8px',
                    color: '#f8fafc',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="count" name="Affected Sectors" fill="#2585FF" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Risk Distribution */}
        <div className="lg:col-span-6 rounded-xl bg-[#10243D] border border-white/10 p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-display font-semibold text-base text-white">
                Risk Severity Distribution
              </h2>
              <p className="text-xs text-slate-400">
                Classification across all monitored urban zones
              </p>
            </div>
            <span className="text-xs font-mono text-slate-400">Simulated</span>
          </div>
          <div className="grid sm:grid-cols-2 gap-4 items-center">
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={riskDistributionData}
                    dataKey="count"
                    nameKey="severity"
                    cx="50%"
                    cy="50%"
                    innerRadius={48}
                    outerRadius={80}
                    paddingAngle={3}
                  >
                    {riskDistributionData.map((entry) => (
                      <Cell key={entry.severity} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#071426',
                      border: '1px solid rgba(255,255,255,0.15)',
                      borderRadius: '8px',
                      color: '#f8fafc',
                      fontSize: '12px',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="space-y-3">
              {riskDistributionData.map((item) => (
                <div
                  key={item.severity}
                  className="flex items-center justify-between py-2 border-b border-white/10 last:border-none"
                >
                  <SeverityLabel severity={item.severity} />
                  <span className="font-mono text-sm font-semibold text-white tabular-nums">
                    {item.count} {item.count === 1 ? 'zone' : 'zones'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Map + Severity Overview / Activity */}
      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-xl bg-[#10243D] border border-white/10 p-5 flex flex-col">
          <div className="flex items-center justify-between gap-4 mb-4">
            <div>
              <h2 className="font-display font-semibold text-base text-white">
                Interactive Disaster Map (Simulated GIS)
              </h2>
              <p className="text-xs text-slate-400">
                Click any marker to inspect damage or jump to route planning
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActivePage('map')}
              className="text-xs font-semibold text-[#20D9E8] hover:underline inline-flex items-center gap-1 whitespace-nowrap cursor-pointer"
            >
              <span>Full GIS View</span>
              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
          <LeafletMap
            locations={locations}
            detections={detections}
            facilities={facilities}
            roads={roads}
            resources={resources}
            heightClass="h-[360px]"
            onSelectLocation={(id) => {
              setSelectedLocationId(id);
              setActivePage('damage');
            }}
            onJumpToResource={(id) => {
              setSelectedLocationId(id);
              setActivePage('resources');
            }}
            onJumpToRoute={(id) => {
              setSelectedLocationId(id);
              setActivePage('routes');
            }}
          />
        </div>

        <div className="lg:col-span-5 space-y-6">
          {/* Disaster Severity Overview */}
          <div className="rounded-xl bg-[#10243D] border border-white/10 p-5">
            <h2 className="font-display font-semibold text-base text-white mb-3">
              Disaster Severity Overview
            </h2>
            <div className="divide-y divide-white/10">
              {locations.slice(0, 4).map((loc) => (
                <button
                  key={loc.id}
                  type="button"
                  onClick={() => {
                    setSelectedLocationId(loc.id);
                    setActivePage('damage');
                  }}
                  className="w-full py-2.5 flex items-center justify-between gap-3 text-left hover:bg-white/5 px-2 -mx-2 rounded-lg transition-colors cursor-pointer"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-white truncate">
                      {loc.name}
                    </div>
                    <div className="text-xs text-slate-400 mt-0.5 tabular-nums">
                      {loc.disasterType} · {loc.strandedPeople} stranded · Score{' '}
                      {loc.priorityScore}/100
                    </div>
                  </div>
                  <SeverityLabel severity={loc.severity} />
                </button>
              ))}
            </div>
          </div>

          {/* Recent Analysis Activity */}
          <div className="rounded-xl bg-[#10243D] border border-white/10 p-5">
            <h2 className="font-display font-semibold text-base text-white mb-3">
              Recent Analysis Activity
            </h2>
            <div className="space-y-3 max-h-44 overflow-y-auto pr-1">
              {notifications.slice(0, 5).map((item) => (
                <div
                  key={item.id}
                  className="text-xs pb-2.5 border-b border-white/10 last:border-none last:pb-0"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-slate-100">
                      {item.title}
                    </span>
                    <span className="font-mono text-[11px] text-slate-400 tabular-nums shrink-0">
                      {item.timestamp}
                    </span>
                  </div>
                  <p className="text-slate-400 mt-0.5">{item.detail}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
