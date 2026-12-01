import L from 'leaflet';
import {
  Layers,
  LocateFixed,
  Minus,
  Plus,
  Search,
} from 'lucide-react';
import {useMemo, useRef, useState} from 'react';
import {GisLayerVisibility, LeafletMap} from '../components/LeafletMap';
import {useDisastra} from '../context/DisastraContext';

export function GisMapPage() {
  const {
    locations,
    detections,
    facilities,
    roads,
    resources,
    setSelectedLocationId,
    setActivePage,
  } = useDisastra();

  const mapRef = useRef<L.Map | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [focusCoords, setFocusCoords] = useState<[number, number] | null>(null);

  const [layers, setLayers] = useState<GisLayerVisibility>({
    disasters: true,
    buildings: true,
    peopleVehicles: true,
    hospitals: true,
    shelters: true,
    rescueTeams: true,
    roads: true,
  });

  const searchableItems = useMemo(() => {
    const items = [
      ...locations.map((l) => ({
        id: l.id,
        label: l.name,
        sub: `${l.disasterType} · ${l.severity}`,
        coords: [l.lat, l.lng] as [number, number],
      })),
      ...facilities.map((f) => ({
        id: f.id,
        label: f.name,
        sub: `${f.type} · ${f.status}`,
        coords: [f.lat, f.lng] as [number, number],
      })),
    ];

    if (!searchQuery.trim()) return items;
    const q = searchQuery.toLowerCase();
    return items.filter(
      (i) =>
        i.label.toLowerCase().includes(q) || i.sub.toLowerCase().includes(q)
    );
  }, [facilities, locations, searchQuery]);

  const toggleLayer = (key: keyof GisLayerVisibility) => {
    setLayers((prev) => ({...prev, [key]: !prev[key]}));
  };

  const handleZoomIn = () => {
    mapRef.current?.zoomIn();
  };

  const handleZoomOut = () => {
    mapRef.current?.zoomOut();
  };

  const handleResetView = () => {
    mapRef.current?.setView([13.0827, 80.2707], 13);
    setFocusCoords(null);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-amber-300">
            Simulated Geospatial Layer · Ready for Live GeoJSON / WMS Feeds
          </p>
          <h1 className="font-display font-bold text-2xl sm:text-3xl text-white mt-1">
            Interactive GIS Command Map
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleZoomIn}
            className="p-2 rounded-lg bg-[#10243D] border border-white/10 text-slate-200 hover:text-white hover:border-[#2585FF]/50 cursor-pointer"
            aria-label="Zoom in map"
          >
            <Plus className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={handleZoomOut}
            className="p-2 rounded-lg bg-[#10243D] border border-white/10 text-slate-200 hover:text-white hover:border-[#2585FF]/50 cursor-pointer"
            aria-label="Zoom out map"
          >
            <Minus className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={handleResetView}
            className="px-3 py-2 rounded-lg bg-[#10243D] border border-white/10 text-xs font-semibold text-slate-200 hover:text-white inline-flex items-center gap-1.5 cursor-pointer"
          >
            <LocateFixed className="w-3.5 h-3.5 text-[#20D9E8]" aria-hidden="true" />
            <span>Reset View</span>
          </button>
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-5 items-start">
        {/* Controls Sidebar */}
        <div className="lg:col-span-4 xl:col-span-3 space-y-4">
          {/* Search Location */}
          <div className="rounded-xl bg-[#10243D] border border-white/10 p-4 space-y-3">
            <label
              htmlFor="gis-search"
              className="text-xs font-semibold text-white block"
            >
              Search Location or Facility
            </label>
            <div className="relative">
              <Search
                className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
              <input
                id="gis-search"
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Sector, hospital, shelter..."
                className="w-full pl-9 pr-3 py-2 rounded-lg bg-[#071426] border border-white/15 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-[#2585FF]"
              />
            </div>
            <div className="max-h-40 overflow-y-auto divide-y divide-white/10">
              {searchableItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setFocusCoords(item.coords)}
                  className="w-full py-2 text-left hover:bg-white/5 px-1.5 rounded transition-colors cursor-pointer"
                >
                  <div className="text-xs font-medium text-white truncate">
                    {item.label}
                  </div>
                  <div className="text-[11px] text-slate-400">{item.sub}</div>
                </button>
              ))}
              {searchableItems.length === 0 && (
                <div className="py-3 text-xs text-slate-400 text-center">
                  No matching location found.
                </div>
              )}
            </div>
          </div>

          {/* Layer Selection */}
          <div className="rounded-xl bg-[#10243D] border border-white/10 p-4 space-y-2.5">
            <div className="flex items-center gap-2 text-xs font-semibold text-white pb-2 border-b border-white/10">
              <Layers className="w-4 h-4 text-[#20D9E8]" aria-hidden="true" />
              <span>GIS Layer Selection</span>
            </div>
            {(
              [
                {key: 'disasters', label: 'Disaster-Affected Zones'},
                {key: 'buildings', label: 'Detected Buildings'},
                {key: 'peopleVehicles', label: 'Detected People & Vehicles'},
                {key: 'hospitals', label: 'Hospitals'},
                {key: 'shelters', label: 'Emergency Shelters'},
                {key: 'rescueTeams', label: 'Rescue Teams & Bases'},
                {key: 'roads', label: 'Road Accessibility'},
              ] as Array<{key: keyof GisLayerVisibility; label: string}>
            ).map((layer) => (
              <label
                key={layer.key}
                className="flex items-center justify-between text-xs text-slate-200 py-1 cursor-pointer"
              >
                <span>{layer.label}</span>
                <input
                  type="checkbox"
                  checked={layers[layer.key]}
                  onChange={() => toggleLayer(layer.key)}
                  className="accent-[#2585FF] w-4 h-4 rounded cursor-pointer"
                />
              </label>
            ))}
          </div>

          {/* Legend */}
          <div className="rounded-xl bg-[#10243D] border border-white/10 p-4 space-y-2 text-xs">
            <div className="font-semibold text-white pb-2 border-b border-white/10">
              Map Legend
            </div>
            <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-300">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-red-500 inline-block" />
                <span>Critical Zone</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-orange-500 inline-block" />
                <span>High Zone</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-amber-400 inline-block" />
                <span>Moderate Zone</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-emerald-500 inline-block" />
                <span>Low / Hospital</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-xs bg-[#2585FF] inline-block" />
                <span>Shelter</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-xs bg-[#20D9E8] inline-block" />
                <span>Rescue Unit</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-4 h-0.5 bg-emerald-500 inline-block" />
                <span>Open Road</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-4 h-0.5 bg-red-500 inline-block" />
                <span>Blocked Road</span>
              </div>
            </div>
          </div>
        </div>

        {/* Full-Height Interactive Map Canvas */}
        <div className="lg:col-span-8 xl:col-span-9">
          <LeafletMap
            locations={locations}
            detections={detections}
            facilities={facilities}
            roads={roads}
            resources={resources}
            layers={layers}
            focusCoords={focusCoords}
            mapInstanceRef={mapRef}
            heightClass="h-[540px] lg:h-[calc(100vh-190px)] min-h-[520px]"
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
      </div>
    </div>
  );
}
