import {
  AgentNodeState,
  DetectedObject,
  DisasterLocation,
  Facility,
  MediaModality,
} from '../types/disaster';

/**
 * Backend & AI Model Integration Adapter
 * -------------------------------------------------------------------------
 * Ready for Python FastAPI (/api/v1/*) or external Vision/LLM inference.
 * When VITE_FASTAPI_BASE_URL is unset or unreachable, all calls fall back
 * cleanly to the deterministic, clearly-labelled Simulated Demo Engine.
 */
export interface BackendConfig {
  fastApiBaseUrl: string | null;
  mode: 'simulated-demo' | 'live-api';
}

export function getBackendConfig(): BackendConfig {
  const configuredUrl = import.meta.env.VITE_FASTAPI_BASE_URL as string | undefined;
  if (configuredUrl && configuredUrl.trim().length > 0) {
    return {
      fastApiBaseUrl: configuredUrl.replace(/\/$/, ''),
      mode: 'live-api',
    };
  }
  return {
    fastApiBaseUrl: null,
    mode: 'simulated-demo',
  };
}

export async function runMediaInference(params: {
  fileName: string;
  modality: MediaModality;
  fallbackDetections: DetectedObject[];
}): Promise<{detections: DetectedObject[]; isSimulated: boolean; engineLabel: string}> {
  const config = getBackendConfig();
  if (config.fastApiBaseUrl) {
    try {
      const response = await fetch(`${config.fastApiBaseUrl}/api/v1/analyze-media`, {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          file_name: params.fileName,
          modality: params.modality,
        }),
      });
      if (response.ok) {
        const data = (await response.json()) as {detections: DetectedObject[]};
        return {
          detections: data.detections,
          isSimulated: false,
          engineLabel: 'FastAPI Vision Pipeline',
        };
      }
    } catch {
      // Fallback transparently to simulated demo mode if FastAPI server is offline
    }
  }

  return {
    detections: params.fallbackDetections,
    isSimulated: true,
    engineLabel: 'Simulated Demo Analysis Mode',
  };
}

export function buildAgentPipelineOutputs(params: {
  detections: DetectedObject[];
  locations: DisasterLocation[];
  facilities: Facility[];
  fileName: string;
  simulateAttentionFlag: boolean;
}): AgentNodeState[] {
  const peopleCount = params.detections
    .filter((d) => d.objectClass === 'People')
    .reduce((acc, d) => acc + (d.estimatedCount ?? 1), 0);
  const vehicleCount = params.detections
    .filter((d) => d.objectClass === 'Vehicles')
    .reduce((acc, d) => acc + (d.estimatedCount ?? 1), 0);
  const buildingCount = params.detections.filter(
    (d) => d.objectClass === 'Buildings'
  ).length;
  const floodZones = params.detections.filter(
    (d) => d.objectClass === 'Flood-affected areas'
  ).length;

  const sortedByPriority = [...params.locations].sort(
    (a, b) => b.priorityScore - a.priorityScore
  );
  const topZone = sortedByPriority[0];
  const secondZone = sortedByPriority[1] ?? sortedByPriority[0];

  const openHospitals = params.facilities.filter(
    (f) => f.type === 'Hospital' && f.status !== 'Limited Access'
  );
  const openShelters = params.facilities.filter(
    (f) => f.type === 'Emergency Shelter' && f.occupied < f.capacity
  );

  const totalDamagedBuildings = params.locations.reduce(
    (sum, l) =>
      sum +
      l.buildingsDamaged.minor +
      l.buildingsDamaged.major +
      l.buildingsDamaged.destroyed,
    0
  );
  const criticalZonesCount = params.locations.filter(
    (l) => l.severity === 'Critical'
  ).length;

  return [
    {
      id: 'agent-1',
      order: 1,
      name: 'Image Interpretation Agent',
      role: 'Extracts people, vehicles, buildings, roads, and inundation masks from aerial media.',
      status: 'Completed',
      executionMs: 640,
      confidence: 0.91,
      inputSummary: `Source imagery: ${params.fileName} (${params.detections.length} bounding regions scanned)`,
      outputSummary: `Detected ${peopleCount} stranded civilians, ${vehicleCount} vehicles, ${buildingCount} building blocks, and ${floodZones} active flood polygons.`,
      structuredOutput: {
        'Stranded People Detected': peopleCount,
        'Vehicles Identified': vehicleCount,
        'Building Clusters': buildingCount,
        'Flood Mask Regions': floodZones,
        'Mean Detection Confidence': '91.4% (Simulated)',
      },
      explainabilityNote:
        'Multi-scale aerial feature extractor isolates rooftop clusters with human heat/motion signatures and segments turbid floodwater boundaries from elevated asphalt.',
    },
    {
      id: 'agent-2',
      order: 2,
      name: 'Damage Assessment Agent',
      role: 'Classifies structural integrity, road usability, and flood depth across sectors.',
      status: 'Completed',
      executionMs: 790,
      confidence: 0.89,
      inputSummary: `Agent 1 payload: ${buildingCount} building blocks, ${floodZones} flood regions, ${params.locations.length} sector footprints`,
      outputSummary: `Classified ${totalDamagedBuildings} affected structures across ${params.locations.length} sectors; ${criticalZonesCount} zones rated Critical.`,
      structuredOutput: {
        'Affected Buildings': totalDamagedBuildings,
        'Critical Sectors': criticalZonesCount,
        'Peak Water Depth': `${Math.max(...params.locations.map((l) => l.waterDepthMeters)).toFixed(1)} m`,
        'Max Road Obstruction': `${Math.max(...params.locations.map((l) => l.roadDamagePercent))}%`,
      },
      explainabilityNote:
        'Cross-references ground-floor submersion indicators against pre-event footprints to separate minor inundation from major structural compromise.',
    },
    {
      id: 'agent-3',
      order: 3,
      name: 'Spatial Reasoning Agent',
      role: 'Evaluates GIS coordinates, hospital capacity, shelter headroom, and road closures.',
      status: params.simulateAttentionFlag ? 'Needs attention' : 'Completed',
      executionMs: 710,
      confidence: params.simulateAttentionFlag ? 0.74 : 0.93,
      inputSummary: `Agent 2 damaged coordinates (${topZone.lat.toFixed(4)}, ${topZone.lng.toFixed(4)}) + live GIS layer`,
      outputSummary: params.simulateAttentionFlag
        ? `Primary arterial bridge near ${topZone.name} is blocked; rerouting via elevated bypass required.`
        : `Identified ${openHospitals.length} accessible hospitals and ${openShelters.length} open shelters within 5.5 km of critical zones.`,
      structuredOutput: {
        'Primary Target Coords': `${topZone.lat.toFixed(4)}, ${topZone.lng.toFixed(4)}`,
        'Accessible Hospitals': openHospitals.map((h) => h.name),
        'Open Shelters': openShelters.map((s) => `${s.name} (${s.capacity - s.occupied} beds free)`),
        'Access Advisory': params.simulateAttentionFlag
          ? 'Riverfront Causeway Submerged — Boat or Northern Flyover Only'
          : 'Elevated Bypass Clear for Heavy Rescue Vehicles',
      },
      explainabilityNote:
        'Computes Haversine proximity to trauma centers while masking out submerged or structurally compromised road segments.',
    },
    {
      id: 'agent-4',
      order: 4,
      name: 'Prioritisation Agent',
      role: 'Computes composite life-safety risk scores and orders emergency intervention queues.',
      status: 'Completed',
      executionMs: 520,
      confidence: 0.94,
      inputSummary: `Agent 2 severity grades + Agent 3 accessibility constraints across ${params.locations.length} sectors`,
      outputSummary: `Ranked #1 ${topZone.name} (Score ${topZone.priorityScore}/100) and #2 ${secondZone.name} (Score ${secondZone.priorityScore}/100) for immediate dispatch.`,
      structuredOutput: {
        'Rank #1 Priority': `${topZone.name} (${topZone.priorityScore}/100)`,
        'Rank #2 Priority': `${secondZone.name} (${secondZone.priorityScore}/100)`,
        'Immediate Stranded Civilians': topZone.strandedPeople + secondZone.strandedPeople,
        'Risk Drivers': 'Rooftop isolation + rising water depth + ambulance access loss',
      },
      explainabilityNote:
        'Weights stranded civilian density (45%), flood/collapse severity (35%), and isolation duration due to blocked corridors (20%).',
    },
    {
      id: 'agent-5',
      order: 5,
      name: 'Emergency Response Planning Agent',
      role: 'Matches rescue teams, inflatable boats, ambulances, and medical kits to priority sectors.',
      status: 'Completed',
      executionMs: 680,
      confidence: 0.92,
      inputSummary: `Agent 4 priority queue (${topZone.name}, ${secondZone.name}) + available fleet & staging bases`,
      outputSummary: `Generated 3 actionable dispatches: swift-water boat team to ${topZone.name}, trauma ambulance to ${secondZone.name}, and medical supply drop.`,
      structuredOutput: {
        'Recommended Boat Team': `Alpha Swift-Water Unit -> ${topZone.name}`,
        'Recommended Ambulance': `MedEvac Unit 04 -> ${secondZone.name}`,
        'Staging Shelter': openShelters[0]?.name ?? 'Central Polytechnic Shelter',
        'Estimated Evac Window': '38 minutes (Simulated)',
      },
      explainabilityNote:
        'Assigns watercraft to deeply inundated zones (>1.2m) and reserves wheeled ambulances for elevated dry causeway edges.',
      recommendedActions: [
        {
          resourceId: 'res-team-alpha',
          locationId: topZone.id,
          rationale: `Deploy Swift-Water Rescue Alpha to evacuate ${topZone.strandedPeople} rooftop civilians via elevated eastern approach.`,
        },
        {
          resourceId: 'res-amb-04',
          locationId: secondZone.id,
          rationale: `Stage Trauma Ambulance 04 at ${secondZone.name} perimeter for triage transfer to nearest operational hospital.`,
        },
      ],
    },
  ];
}
