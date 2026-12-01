import L from 'leaflet';
import {useEffect, useRef} from 'react';
import {
  DetectedObject,
  DisasterLocation,
  EmergencyResource,
  Facility,
  RoadSegment,
  RoutePlanResult,
} from '../types/disaster';
import {SEVERITY_COLORS} from './SeverityIndicator';

export interface GisLayerVisibility {
  disasters: boolean;
  buildings: boolean;
  peopleVehicles: boolean;
  hospitals: boolean;
  shelters: boolean;
  rescueTeams: boolean;
  roads: boolean;
}

interface LeafletMapProps {
  locations: DisasterLocation[];
  detections?: DetectedObject[];
  facilities?: Facility[];
  roads?: RoadSegment[];
  resources?: EmergencyResource[];
  layers?: GisLayerVisibility;
  activeRoute?: RoutePlanResult | null;
  focusCoords?: [number, number] | null;
  zoomLevel?: number;
  heightClass?: string;
  onSelectLocation?: (locationId: string) => void;
  onJumpToRoute?: (locationId: string) => void;
  onJumpToResource?: (locationId: string) => void;
  mapInstanceRef?: React.MutableRefObject<L.Map | null>;
}

const DEFAULT_LAYERS: GisLayerVisibility = {
  disasters: true,
  buildings: true,
  peopleVehicles: true,
  hospitals: true,
  shelters: true,
  rescueTeams: true,
  roads: true,
};

function createPinIcon(
  color: string,
  shortLabel: string,
  shape: 'circle' | 'square' | 'diamond' = 'circle'
) {
  const radius =
    shape === 'circle' ? '9999px' : shape === 'square' ? '5px' : '4px';
  const transform = shape === 'diamond' ? 'rotate(45deg)' : 'none';
  const innerTransform = shape === 'diamond' ? 'rotate(-45deg)' : 'none';

  return L.divIcon({
    className: 'disastra-custom-pin',
    html: `<div style="
      width: 26px;
      height: 26px;
      border-radius: ${radius};
      background: ${color};
      border: 2px solid #071426;
      box-shadow: 0 2px 10px rgba(0,0,0,0.55);
      display: flex;
      align-items: center;
      justify-content: center;
      transform: ${transform};
      color: #ffffff;
      font-family: 'JetBrains Mono', monospace;
      font-size: 10px;
      font-weight: 700;
    "><span style="transform: ${innerTransform}">${shortLabel}</span></div>`,
    iconSize: [26, 26],
    iconAnchor: [13, 13],
    popupAnchor: [0, -14],
  });
}

export function LeafletMap({
  locations,
  detections = [],
  facilities = [],
  roads = [],
  resources = [],
  layers = DEFAULT_LAYERS,
  activeRoute = null,
  focusCoords = null,
  zoomLevel = 13,
  heightClass = 'h-[420px]',
  onSelectLocation,
  onJumpToRoute,
  onJumpToResource,
  mapInstanceRef,
}: LeafletMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const internalMapRef = useRef<L.Map | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);

  useEffect(() => {
    if (!containerRef.current || internalMapRef.current) return;

    const map = L.map(containerRef.current, {
      center: [13.0827, 80.2707],
      zoom: zoomLevel,
      zoomControl: false,
      attributionControl: true,
    });

    // Dark CartoDB basemap for disaster operations contrast
    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
      attribution: '&copy; OpenStreetMap &copy; CARTO · Simulated GIS Overlay',
      subdomains: 'abcd',
      maxZoom: 19,
    }).addTo(map);

    const group = L.layerGroup().addTo(map);
    internalMapRef.current = map;
    layerGroupRef.current = group;
    if (mapInstanceRef) {
      mapInstanceRef.current = map;
    }

    return () => {
      map.remove();
      internalMapRef.current = null;
      layerGroupRef.current = null;
      if (mapInstanceRef) {
        mapInstanceRef.current = null;
      }
    };
  }, [mapInstanceRef, zoomLevel]);

  useEffect(() => {
    const map = internalMapRef.current;
    if (map && focusCoords) {
      map.flyTo(focusCoords, 15, {duration: 0.7});
    }
  }, [focusCoords]);

  useEffect(() => {
    const group = layerGroupRef.current;
    if (!group) return;
    group.clearLayers();

    // 1. Road accessibility layer
    if (layers.roads) {
      roads.forEach((road) => {
        const color =
          road.status === 'Accessible'
            ? '#22C55E'
            : road.status === 'Restricted'
              ? '#F97316'
              : '#EF4444';
        const line = L.polyline(road.coordinates, {
          color,
          weight: road.status === 'Blocked' ? 5 : 4,
          opacity: 0.85,
          dashArray: road.status === 'Blocked' ? '8, 6' : undefined,
        });
        line.bindPopup(
          `<div style="min-width:190px;font-size:12px;">
            <div style="font-weight:700;margin-bottom:4px;color:#fff;">${road.name}</div>
            <div style="color:${color};font-weight:600;margin-bottom:4px;">Road Status: ${road.status}</div>
            <div style="color:#cbd5e1;">${road.reason}</div>
            <div style="margin-top:6px;font-size:11px;color:#94a3b8;">Length: ${road.lengthKm} km · Simulated GIS</div>
          </div>`
        );
        group.addLayer(line);
      });
    }

    // 2. Active route recommendation overlay
    if (activeRoute) {
      const blockedLine = L.polyline(activeRoute.primaryBlockedCoords, {
        color: '#EF4444',
        weight: 4,
        dashArray: '7, 7',
        opacity: 0.9,
      });
      blockedLine.bindPopup(
        `<div style="font-size:12px;">
          <div style="font-weight:700;color:#fca5a5;">Blocked Direct Path (Simulated)</div>
          <div style="color:#cbd5e1;margin-top:3px;">Obstructed by: ${activeRoute.blockedRoadNames.join(', ')}</div>
        </div>`
      );
      group.addLayer(blockedLine);

      const recommendedLine = L.polyline(activeRoute.recommendedCoords, {
        color: '#20D9E8',
        weight: 5,
        opacity: 0.95,
      });
      recommendedLine.bindPopup(
        `<div style="font-size:12px;">
          <div style="font-weight:700;color:#20D9E8;">Recommended Bypass Route (Simulated)</div>
          <div style="color:#e2e8f0;margin-top:3px;">${activeRoute.distanceKm} km · ~${activeRoute.estimatedMinutes} min</div>
          <div style="color:#94a3b8;margin-top:4px;">${activeRoute.clearanceNotes}</div>
        </div>`
      );
      group.addLayer(recommendedLine);
    }

    // 3. Disaster-affected zones (severity circles + markers)
    if (layers.disasters) {
      locations.forEach((loc) => {
        const sevColor = SEVERITY_COLORS[loc.severity].hex;

        const circle = L.circle([loc.lat, loc.lng], {
          color: sevColor,
          fillColor: sevColor,
          fillOpacity: 0.18,
          weight: 1.5,
          radius: loc.severity === 'Critical' ? 360 : loc.severity === 'High' ? 280 : 210,
        });
        group.addLayer(circle);

        const marker = L.marker([loc.lat, loc.lng], {
          icon: createPinIcon(sevColor, loc.sectorCode.slice(-2), 'circle'),
        });

        const popupEl = document.createElement('div');
        popupEl.style.minWidth = '220px';
        popupEl.style.fontSize = '12px';
        popupEl.innerHTML = `
          <div style="font-weight:700;color:#fff;font-size:13px;margin-bottom:2px;">${loc.name}</div>
          <div style="color:${sevColor};font-weight:600;margin-bottom:6px;">${loc.disasterType} · ${loc.severity} Severity (Score ${loc.priorityScore}/100)</div>
          <div style="color:#cbd5e1;line-height:1.45;">
            Stranded civilians: <strong>${loc.strandedPeople}</strong><br/>
            Flood depth: <strong>${loc.waterDepthMeters.toFixed(2)} m</strong> · Road impact: <strong>${loc.roadDamagePercent}%</strong><br/>
            Assigned units: <strong>${loc.assignedTeamIds.length}</strong>
          </div>
          <div style="margin-top:6px;font-size:10px;color:#94a3b8;">Simulated Demo Coordinates: ${loc.lat.toFixed(4)}, ${loc.lng.toFixed(4)}</div>
          <div style="display:flex;gap:6px;margin-top:8px;flex-wrap:wrap;">
            ${onSelectLocation ? `<button data-action="inspect" style="background:#2585FF;color:#fff;border:none;border-radius:4px;padding:4px 8px;font-size:11px;font-weight:600;cursor:pointer;">Inspect</button>` : ''}
            ${onJumpToResource ? `<button data-action="assign" style="background:#1e3a5f;color:#e2e8f0;border:1px solid rgba(255,255,255,0.15);border-radius:4px;padding:4px 8px;font-size:11px;font-weight:600;cursor:pointer;">Assign Team</button>` : ''}
            ${onJumpToRoute ? `<button data-action="route" style="background:#1e3a5f;color:#20D9E8;border:1px solid rgba(32,217,232,0.3);border-radius:4px;padding:4px 8px;font-size:11px;font-weight:600;cursor:pointer;">Plan Route</button>` : ''}
          </div>
        `;

        popupEl.addEventListener('click', (ev) => {
          const target = ev.target as HTMLElement;
          const action = target.getAttribute('data-action');
          if (action === 'inspect' && onSelectLocation) onSelectLocation(loc.id);
          if (action === 'assign' && onJumpToResource) onJumpToResource(loc.id);
          if (action === 'route' && onJumpToRoute) onJumpToRoute(loc.id);
        });

        marker.bindPopup(popupEl);
        group.addLayer(marker);
      });
    }

    // 4. Detected objects from imagery (buildings, people, vehicles)
    detections.forEach((det) => {
      const isBuilding = det.objectClass === 'Buildings';
      const isPersonOrVehicle =
        det.objectClass === 'People' || det.objectClass === 'Vehicles';
      if (isBuilding && !layers.buildings) return;
      if (isPersonOrVehicle && !layers.peopleVehicles) return;
      if (!isBuilding && !isPersonOrVehicle) return;

      const color =
        det.objectClass === 'People'
          ? '#F43F5E'
          : det.objectClass === 'Vehicles'
            ? '#F59E0B'
            : '#38BDF8';
      const code =
        det.objectClass === 'People'
          ? 'P'
          : det.objectClass === 'Vehicles'
            ? 'V'
            : 'B';

      const m = L.marker([det.lat, det.lng], {
        icon: createPinIcon(color, code, 'square'),
      });
      m.bindPopup(
        `<div style="min-width:190px;font-size:12px;">
          <div style="font-weight:700;color:#fff;">${det.label}</div>
          <div style="color:${color};font-weight:600;margin:2px 0;">${det.objectClass} · ${(det.confidence * 100).toFixed(0)}% confidence</div>
          <div style="color:#cbd5e1;">${det.sector}</div>
          <div style="color:#94a3b8;font-size:11px;margin-top:4px;">Simulated Detection · ${det.timestamp}</div>
        </div>`
      );
      group.addLayer(m);
    });

    // 5. Facilities (Hospitals, Shelters, Rescue Bases)
    facilities.forEach((fac) => {
      if (fac.type === 'Hospital' && !layers.hospitals) return;
      if (fac.type === 'Emergency Shelter' && !layers.shelters) return;
      if (fac.type === 'Rescue Base' && !layers.rescueTeams) return;

      const color =
        fac.type === 'Hospital'
          ? '#22C55E'
          : fac.type === 'Emergency Shelter'
            ? '#2585FF'
            : '#20D9E8';
      const code =
        fac.type === 'Hospital'
          ? 'H'
          : fac.type === 'Emergency Shelter'
            ? 'S'
            : 'RB';

      const m = L.marker([fac.lat, fac.lng], {
        icon: createPinIcon(color, code, 'diamond'),
      });
      m.bindPopup(
        `<div style="min-width:200px;font-size:12px;">
          <div style="font-weight:700;color:#fff;">${fac.name}</div>
          <div style="color:${color};font-weight:600;margin:2px 0;">${fac.type} · ${fac.status}</div>
          <div style="color:#cbd5e1;">Occupancy: ${fac.occupied} / ${fac.capacity}</div>
          <div style="color:#94a3b8;font-size:11px;margin-top:4px;">Comms: ${fac.contactChannel} · Simulated GIS</div>
        </div>`
      );
      group.addLayer(m);
    });

    // 6. Rescue teams
    if (layers.rescueTeams) {
      resources
        .filter((r) => r.category === 'Rescue Team' || r.category === 'Ambulance')
        .forEach((res) => {
          const color = res.status === 'Deployed' ? '#20D9E8' : '#3B82F6';
          const code = res.category === 'Ambulance' ? 'A' : 'RT';
          const m = L.marker([res.lat, res.lng], {
            icon: createPinIcon(color, code, 'square'),
          });
          m.bindPopup(
            `<div style="min-width:200px;font-size:12px;">
              <div style="font-weight:700;color:#fff;">${res.name}</div>
              <div style="color:${color};font-weight:600;margin:2px 0;">${res.category} · ${res.status}</div>
              <div style="color:#cbd5e1;">${res.specialty} (${res.personnelCount} personnel)</div>
              <div style="color:#94a3b8;font-size:11px;margin-top:4px;">${res.equipmentSummary}</div>
            </div>`
          );
          group.addLayer(m);
        });
    }
  }, [
    activeRoute,
    detections,
    facilities,
    layers,
    locations,
    onJumpToResource,
    onJumpToRoute,
    onSelectLocation,
    resources,
    roads,
  ]);

  return (
    <div
      ref={containerRef}
      className={`w-full ${heightClass} rounded-xl overflow-hidden border border-white/10 bg-[#071426] relative z-0`}
      aria-label="Interactive Disaster GIS Map"
    />
  );
}
