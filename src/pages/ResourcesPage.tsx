import {
  Ambulance,
  Building,
  CheckCircle2,
  Package,
  RotateCcw,
  Send,
  Truck,
  Users,
} from 'lucide-react';
import {useMemo, useState} from 'react';
import {SeverityLabel} from '../components/SeverityIndicator';
import {useDisastra} from '../context/DisastraContext';
import {ResourceCategory} from '../types/disaster';

const CATEGORY_FILTER: Array<'All' | ResourceCategory> = [
  'All',
  'Rescue Team',
  'Ambulance',
  'Rescue Vehicle',
  'Medical Supply',
];

export function ResourcesPage() {
  const {
    resources,
    locations,
    facilities,
    allocations,
    selectedLocationId,
    setSelectedLocationId,
    assignResource,
    recallResource,
  } = useDisastra();

  const sortedLocations = useMemo(
    () => [...locations].sort((a, b) => b.priorityScore - a.priorityScore),
    [locations]
  );

  const availableResources = resources.filter((r) => r.status === 'Available');
  const [selectedResourceId, setSelectedResourceId] = useState<string>(
    availableResources[0]?.id ?? resources[0]?.id ?? ''
  );
  const [customNote, setCustomNote] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'All' | ResourceCategory>(
    'All'
  );

  const shelters = facilities.filter((f) => f.type === 'Emergency Shelter');

  const countByCategory = (cat: ResourceCategory) => ({
    total: resources.filter((r) => r.category === cat).length,
    available: resources.filter(
      (r) => r.category === cat && r.status === 'Available'
    ).length,
  });

  const filteredResources =
    categoryFilter === 'All'
      ? resources
      : resources.filter((r) => r.category === categoryFilter);

  const targetLocation =
    locations.find((l) => l.id === selectedLocationId) ?? sortedLocations[0];

  const handleAssign = () => {
    if (!selectedResourceId || !targetLocation) return;
    assignResource(
      selectedResourceId,
      targetLocation.id,
      customNote.trim() || undefined
    );
    setCustomNote('');
    const nextAvailable = resources.find(
      (r) => r.status === 'Available' && r.id !== selectedResourceId
    );
    if (nextAvailable) {
      setSelectedResourceId(nextAvailable.id);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-medium text-amber-300">
          Simulated Fleet & Shelter Inventory
        </p>
        <h1 className="font-display font-bold text-2xl sm:text-3xl text-white mt-1">
          Emergency Resource Management
        </h1>
      </div>

      {/* Resource Category Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {[
          {
            label: 'Rescue Teams',
            stats: countByCategory('Rescue Team'),
            icon: Users,
            color: 'text-[#20D9E8]',
          },
          {
            label: 'Ambulances',
            stats: countByCategory('Ambulance'),
            icon: Ambulance,
            color: 'text-red-400',
          },
          {
            label: 'Medical Supplies',
            stats: countByCategory('Medical Supply'),
            icon: Package,
            color: 'text-emerald-400',
          },
          {
            label: 'Rescue Vehicles',
            stats: countByCategory('Rescue Vehicle'),
            icon: Truck,
            color: 'text-[#2585FF]',
          },
          {
            label: 'Emergency Shelters',
            stats: {
              available: shelters.reduce(
                (s, sh) => s + (sh.capacity - sh.occupied),
                0
              ),
              total: shelters.reduce((s, sh) => s + sh.capacity, 0),
            },
            icon: Building,
            color: 'text-amber-300',
            unit: 'beds open',
          },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-xl bg-[#10243D] border border-white/10 p-4"
            >
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>{card.label}</span>
                <Icon className={`w-4 h-4 ${card.color}`} aria-hidden="true" />
              </div>
              <div className="font-mono text-2xl font-bold text-white mt-2 tabular-nums">
                {card.stats.available}
                <span className="text-sm font-normal text-slate-400">
                  {' '}
                  / {card.stats.total}
                </span>
              </div>
              <div className="text-[11px] text-slate-400 mt-1">
                {card.unit ?? 'available units'}
              </div>
            </div>
          );
        })}
      </div>

      {/* Resource Allocation Panel + Priority Queue */}
      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 rounded-xl bg-[#10243D] border border-white/10 p-5 space-y-4">
          <h2 className="font-display font-semibold text-base text-white">
            Assign Resource to Priority Sector
          </h2>

          <div className="space-y-3">
            <div>
              <label
                htmlFor="alloc-location"
                className="block text-xs font-medium text-slate-300 mb-1.5"
              >
                Target Affected Location (Sorted by AI Priority)
              </label>
              <select
                id="alloc-location"
                value={targetLocation?.id ?? ''}
                onChange={(e) => setSelectedLocationId(e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg bg-[#071426] border border-white/15 text-xs text-white focus:outline-none focus:border-[#2585FF]"
              >
                {sortedLocations.map((loc) => (
                  <option key={loc.id} value={loc.id}>
                    [Score {loc.priorityScore}] {loc.name} — {loc.severity} (
                    {loc.strandedPeople} stranded)
                  </option>
                ))}
              </select>
            </div>

            {targetLocation && (
              <div className="p-3 rounded-lg bg-[#071426] border border-white/10 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-[#20D9E8]">
                    Prioritisation Rationale
                  </span>
                  <SeverityLabel severity={targetLocation.severity} />
                </div>
                <p className="text-slate-300 mt-1.5 leading-relaxed">
                  {targetLocation.priorityReason}
                </p>
              </div>
            )}

            <div>
              <label
                htmlFor="alloc-resource"
                className="block text-xs font-medium text-slate-300 mb-1.5"
              >
                Available Team or Equipment
              </label>
              <select
                id="alloc-resource"
                value={selectedResourceId}
                onChange={(e) => setSelectedResourceId(e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg bg-[#071426] border border-white/15 text-xs text-white focus:outline-none focus:border-[#2585FF]"
              >
                {availableResources.length === 0 ? (
                  <option value="">All units currently deployed</option>
                ) : (
                  availableResources.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name} ({r.category} · {r.personnelCount} personnel)
                    </option>
                  ))
                )}
              </select>
            </div>

            <div>
              <label
                htmlFor="alloc-note"
                className="block text-xs font-medium text-slate-300 mb-1.5"
              >
                Dispatch Order Note (Optional)
              </label>
              <input
                id="alloc-note"
                type="text"
                value={customNote}
                onChange={(e) => setCustomNote(e.target.value)}
                placeholder="e.g., Stage boats at elevated eastern approach"
                className="w-full px-3 py-2 rounded-lg bg-[#071426] border border-white/15 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-[#2585FF]"
              />
            </div>

            <button
              type="button"
              onClick={handleAssign}
              disabled={availableResources.length === 0 || !selectedResourceId}
              className="w-full py-2.5 px-4 rounded-lg bg-[#2585FF] hover:bg-[#1e74e6] disabled:opacity-50 text-white text-sm font-semibold transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <Send className="w-4 h-4" aria-hidden="true" />
              <span>Assign Resource</span>
            </button>
          </div>
        </div>

        {/* Recommended Deployment Locations */}
        <div className="lg:col-span-7 rounded-xl bg-[#10243D] border border-white/10 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-semibold text-base text-white">
              Priority Deployment Queue & Shelter Capacity
            </h2>
            <span className="text-xs text-slate-400">Simulated</span>
          </div>

          <div className="divide-y divide-white/10">
            {sortedLocations.slice(0, 4).map((loc) => (
              <div
                key={loc.id}
                className="py-3 flex flex-wrap items-center justify-between gap-3"
              >
                <div className="min-w-0 max-w-md">
                  <div className="flex items-center gap-2.5">
                    <span className="font-mono text-xs font-bold text-[#20D9E8] tabular-nums">
                      #{loc.priorityScore}
                    </span>
                    <span className="text-sm font-semibold text-white truncate">
                      {loc.name}
                    </span>
                    <SeverityLabel severity={loc.severity} />
                  </div>
                  <p className="text-xs text-slate-400 mt-1">
                    {loc.priorityReason}
                  </p>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <span className="font-mono text-xs text-slate-300 tabular-nums">
                    {loc.assignedTeamIds.length} assigned
                  </span>
                  <button
                    type="button"
                    onClick={() => setSelectedLocationId(loc.id)}
                    className="px-3 py-1.5 rounded-lg bg-[#071426] hover:bg-[#163152] border border-white/15 text-xs font-semibold text-white cursor-pointer"
                  >
                    Select
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Emergency Shelters */}
          <div className="pt-3 border-t border-white/10">
            <h3 className="text-xs font-semibold text-slate-300 mb-3">
              Emergency Shelter Occupancy
            </h3>
            <div className="grid sm:grid-cols-2 gap-3">
              {shelters.map((sh) => {
                const pct = Math.round((sh.occupied / sh.capacity) * 100);
                return (
                  <div
                    key={sh.id}
                    className="p-3 rounded-lg bg-[#071426] border border-white/10"
                  >
                    <div className="text-xs font-semibold text-white truncate">
                      {sh.name}
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-slate-400 mt-1 font-mono tabular-nums">
                      <span>
                        {sh.occupied} / {sh.capacity} beds
                      </span>
                      <span>{sh.capacity - sh.occupied} open</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-[#10243D] overflow-hidden mt-2">
                      <div
                        className="h-full bg-[#20D9E8]"
                        style={{width: `${pct}%`}}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Live Fleet & Equipment Inventory */}
      <div className="rounded-xl bg-[#10243D] border border-white/10 p-5">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
          <h2 className="font-display font-semibold text-base text-white">
            Fleet, Teams & Medical Supply Status
          </h2>
          <div className="flex flex-wrap gap-1.5">
            {CATEGORY_FILTER.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  categoryFilter === cat
                    ? 'bg-[#2585FF] text-white'
                    : 'bg-[#071426] text-slate-300 hover:text-white border border-white/10'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-white/10 text-slate-400">
                <th className="py-2.5 pr-4 font-semibold">Unit / Supply</th>
                <th className="py-2.5 pr-4 font-semibold">Category</th>
                <th className="py-2.5 pr-4 font-semibold">Capability & Gear</th>
                <th className="py-2.5 pr-4 font-semibold">Status</th>
                <th className="py-2.5 pr-4 font-semibold">Assigned Location</th>
                <th className="py-2.5 font-semibold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {filteredResources.map((res) => {
                const assignedLoc = locations.find(
                  (l) => l.id === res.assignedLocationId
                );
                return (
                  <tr key={res.id} className="hover:bg-white/5">
                    <td className="py-3 pr-4">
                      <div className="font-semibold text-white">{res.name}</div>
                      <div className="text-[11px] text-slate-400 font-mono tabular-nums">
                        {res.personnelCount} personnel
                      </div>
                    </td>
                    <td className="py-3 pr-4 text-slate-300 whitespace-nowrap">
                      {res.category}
                    </td>
                    <td className="py-3 pr-4 text-slate-300 max-w-xs">
                      <div>{res.specialty}</div>
                      <div className="text-[11px] text-slate-400 mt-0.5">
                        {res.equipmentSummary}
                      </div>
                    </td>
                    <td className="py-3 pr-4 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center gap-1.5 font-semibold ${
                          res.status === 'Available'
                            ? 'text-emerald-400'
                            : 'text-[#20D9E8]'
                        }`}
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{res.status}</span>
                      </span>
                    </td>
                    <td className="py-3 pr-4 text-slate-200">
                      {assignedLoc ? assignedLoc.name : 'Staging Base'}
                    </td>
                    <td className="py-3 text-right whitespace-nowrap">
                      {res.status === 'Deployed' ? (
                        <button
                          type="button"
                          onClick={() => recallResource(res.id)}
                          className="px-2.5 py-1.5 rounded-lg bg-[#071426] hover:bg-[#163152] border border-white/15 text-xs font-medium text-slate-200 inline-flex items-center gap-1 cursor-pointer"
                        >
                          <RotateCcw className="w-3 h-3" aria-hidden="true" />
                          <span>Recall</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() =>
                            targetLocation &&
                            assignResource(res.id, targetLocation.id)
                          }
                          className="px-2.5 py-1.5 rounded-lg bg-[#2585FF] hover:bg-[#1e74e6] text-xs font-semibold text-white cursor-pointer"
                        >
                          Deploy to Selected
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Allocation Log */}
        {allocations.length > 0 && (
          <div className="mt-5 pt-4 border-t border-white/10">
            <h3 className="text-xs font-semibold text-slate-300 mb-2">
              Recent Dispatch Log ({allocations.length})
            </h3>
            <div className="space-y-2">
              {allocations.slice(0, 4).map((al) => (
                <div
                  key={al.id}
                  className="text-xs flex flex-wrap items-center justify-between gap-2 py-1.5 px-3 rounded-lg bg-[#071426] border border-white/10"
                >
                  <div>
                    <span className="font-semibold text-white">
                      {al.resourceName}
                    </span>{' '}
                    <span className="text-slate-400">-&gt;</span>{' '}
                    <span className="text-[#20D9E8] font-medium">
                      {al.locationName}
                    </span>
                  </div>
                  <span className="font-mono text-[11px] text-slate-400 tabular-nums">
                    {al.assignedAt}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
