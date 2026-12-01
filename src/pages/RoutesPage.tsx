import {
  AlertTriangle,
  Clock,
  Info,
  Navigation,
  Route as RouteIcon,
} from 'lucide-react';
import {useMemo, useState} from 'react';
import {LeafletMap} from '../components/LeafletMap';
import {SeverityLabel} from '../components/SeverityIndicator';
import {useDisastra} from '../context/DisastraContext';

export function RoutesPage() {
  const {
    facilities,
    locations,
    roads,
    resources,
    selectedLocationId,
    computeSimulatedRoute,
  } = useDisastra();

  const stagingPoints = facilities.filter(
    (f) => f.type === 'Rescue Base' || f.type === 'Hospital'
  );

  const [originId, setOriginId] = useState<string>(
    stagingPoints[0]?.id ?? facilities[0].id
  );
  const [destinationId, setDestinationId] = useState<string>(
    selectedLocationId || locations[0].id
  );

  const activeRoute = useMemo(
    () => computeSimulatedRoute(originId, destinationId),
    [computeSimulatedRoute, destinationId, originId]
  );

  const destinationLoc =
    locations.find((l) => l.id === destinationId) ?? locations[0];

  const blockedRoads = roads.filter((r) => r.status === 'Blocked');
  const restrictedRoads = roads.filter((r) => r.status === 'Restricted');

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-medium text-amber-300">
          Simulated Road Accessibility & Bypass Geometry (Demo Mode)
        </p>
        <h1 className="font-display font-bold text-2xl sm:text-3xl text-white mt-1">
          Emergency Route Recommendation
        </h1>
      </div>

      {/* Explicit Demo Route Notice */}
      <div className="rounded-xl bg-[#10243D] border border-amber-400/30 p-4 flex items-start gap-3">
        <Info className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" aria-hidden="true" />
        <p className="text-xs text-slate-200 leading-relaxed">
          <strong className="text-amber-300">Simulated Route Advisory:</strong>{' '}
          Road closures, flood bypass corridors, and transit durations displayed
          here use synthetic scenario data rather than live municipal traffic APIs.
        </p>
      </div>

      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* Route Selection & Telemetry */}
        <div className="lg:col-span-4 space-y-4">
          <div className="rounded-xl bg-[#10243D] border border-white/10 p-5 space-y-4">
            <h2 className="font-display font-semibold text-base text-white">
              Select Rescue Corridor
            </h2>

            <div>
              <label
                htmlFor="route-origin"
                className="block text-xs font-medium text-slate-300 mb-1.5"
              >
                Rescue Starting Point
              </label>
              <select
                id="route-origin"
                value={originId}
                onChange={(e) => setOriginId(e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg bg-[#071426] border border-white/15 text-xs text-white focus:outline-none focus:border-[#2585FF]"
              >
                {stagingPoints.map((sp) => (
                  <option key={sp.id} value={sp.id}>
                    {sp.name} ({sp.type})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="route-dest"
                className="block text-xs font-medium text-slate-300 mb-1.5"
              >
                Affected Destination
              </label>
              <select
                id="route-dest"
                value={destinationId}
                onChange={(e) => setDestinationId(e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg bg-[#071426] border border-white/15 text-xs text-white focus:outline-none focus:border-[#2585FF]"
              >
                {locations.map((loc) => (
                  <option key={loc.id} value={loc.id}>
                    {loc.name} — {loc.severity}
                  </option>
                ))}
              </select>
            </div>

            {activeRoute && (
              <div className="pt-3 border-t border-white/10 space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 rounded-lg bg-[#071426] border border-white/10">
                    <div className="text-[11px] text-slate-400 flex items-center gap-1">
                      <RouteIcon className="w-3 h-3 text-[#20D9E8]" />
                      <span>Est. Distance</span>
                    </div>
                    <div className="font-mono text-xl font-bold text-white mt-1 tabular-nums">
                      {activeRoute.distanceKm} km
                    </div>
                  </div>
                  <div className="p-3 rounded-lg bg-[#071426] border border-white/10">
                    <div className="text-[11px] text-slate-400 flex items-center gap-1">
                      <Clock className="w-3 h-3 text-[#20D9E8]" />
                      <span>Est. Transit</span>
                    </div>
                    <div className="font-mono text-xl font-bold text-[#20D9E8] mt-1 tabular-nums">
                      ~{activeRoute.estimatedMinutes} min
                    </div>
                  </div>
                </div>

                <div className="p-3 rounded-lg bg-[#071426] border border-[#20D9E8]/30 text-xs">
                  <div className="font-semibold text-[#20D9E8] flex items-center gap-1.5">
                    <Navigation className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Recommended Bypass (Simulated)</span>
                  </div>
                  <p className="text-slate-300 mt-1.5 leading-relaxed">
                    {activeRoute.clearanceNotes}
                  </p>
                </div>

                <div className="flex items-center justify-between text-xs pt-1">
                  <span className="text-slate-400">Destination Severity:</span>
                  <SeverityLabel severity={destinationLoc.severity} />
                </div>
              </div>
            )}
          </div>

          {/* Blocked & Restricted Roads */}
          <div className="rounded-xl bg-[#10243D] border border-white/10 p-5 space-y-3">
            <h3 className="font-display font-semibold text-sm text-white flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-red-400" aria-hidden="true" />
              <span>Blocked & Restricted Corridors</span>
            </h3>
            <div className="space-y-2.5 text-xs">
              {blockedRoads.map((road) => (
                <div
                  key={road.id}
                  className="p-2.5 rounded-lg bg-red-500/10 border border-red-500/30"
                >
                  <div className="font-semibold text-red-300">
                    {road.name} · Blocked
                  </div>
                  <div className="text-slate-300 mt-0.5">{road.reason}</div>
                </div>
              ))}
              {restrictedRoads.map((road) => (
                <div
                  key={road.id}
                  className="p-2.5 rounded-lg bg-orange-500/10 border border-orange-500/30"
                >
                  <div className="font-semibold text-orange-300">
                    {road.name} · Restricted
                  </div>
                  <div className="text-slate-300 mt-0.5">{road.reason}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Map View */}
        <div className="lg:col-span-8 rounded-xl bg-[#10243D] border border-white/10 p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="font-semibold text-white">
              Simulated Route Corridor Comparison
            </div>
            <div className="flex flex-wrap items-center gap-4 text-slate-300">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-4 h-1 bg-[#20D9E8] inline-block" />
                Recommended Bypass
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-4 h-0.5 border-t-2 border-dashed border-red-500 inline-block" />
                Blocked Direct Path
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-4 h-1 bg-emerald-500 inline-block" />
                Open Arterial
              </span>
            </div>
          </div>

          <LeafletMap
            locations={locations}
            facilities={facilities}
            roads={roads}
            resources={resources}
            activeRoute={activeRoute}
            layers={{
              disasters: true,
              buildings: false,
              peopleVehicles: false,
              hospitals: true,
              shelters: true,
              rescueTeams: true,
              roads: true,
            }}
            heightClass="h-[520px] lg:h-[600px]"
          />
        </div>
      </div>
    </div>
  );
}
