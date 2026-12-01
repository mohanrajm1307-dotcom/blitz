import React, {createContext, useCallback, useContext, useMemo, useState} from 'react';
import {
  INITIAL_ALLOCATIONS,
  INITIAL_DISASTER_LOCATIONS,
  INITIAL_FACILITIES,
  INITIAL_RESOURCES,
  INITIAL_ROADS,
  SAMPLE_MEDIA_PRESETS,
} from '../data/demoScenario';
import {
  buildAgentPipelineOutputs,
  runMediaInference,
} from '../services/apiAdapter';
import {
  ActivityNotification,
  AgentNodeState,
  DetectedObject,
  DisasterLocation,
  EmergencyResource,
  Facility,
  MediaModality,
  PageId,
  ResourceAllocationRecord,
  RoadSegment,
  RoutePlanResult,
  UploadedMediaState,
} from '../types/disaster';

interface DisastraContextValue {
  activePage: PageId;
  setActivePage: (page: PageId) => void;
  selectedLocationId: string;
  setSelectedLocationId: (id: string) => void;
  scenarioLoaded: boolean;
  uploadedMedia: UploadedMediaState | null;
  detections: DetectedObject[];
  analysisStage: 'idle' | 'uploading' | 'analyzing' | 'completed';
  analysisProgress: number;
  analysisEngineLabel: string;
  locations: DisasterLocation[];
  facilities: Facility[];
  roads: RoadSegment[];
  resources: EmergencyResource[];
  allocations: ResourceAllocationRecord[];
  agents: AgentNodeState[];
  isRunningAgents: boolean;
  simulateAttentionFlag: boolean;
  setSimulateAttentionFlag: (val: boolean) => void;
  notifications: ActivityNotification[];
  clearNotifications: () => void;
  selectSamplePreset: (presetId: string) => void;
  uploadCustomMedia: (file: File, modality: MediaModality) => void;
  startMediaAnalysis: () => Promise<void>;
  executeAllAgents: () => Promise<void>;
  applyAgentRecommendations: () => void;
  assignResource: (resourceId: string, locationId: string, rationale?: string) => void;
  recallResource: (resourceId: string) => void;
  computeSimulatedRoute: (originId: string, destinationId: string) => RoutePlanResult | null;
  loadSampleDisasterScenario: (targetPage?: PageId) => void;
  exportDetectionsCsv: () => void;
  exportGeoJson: () => void;
}

const DisastraContext = createContext<DisastraContextValue | null>(null);

function formatUtcNow(): string {
  const d = new Date();
  return d.toISOString().replace('T', ' ').slice(0, 19) + ' UTC';
}

function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function createInitialAgents(
  detections: DetectedObject[],
  locations: DisasterLocation[],
  facilities: Facility[],
  fileName: string
): AgentNodeState[] {
  const built = buildAgentPipelineOutputs({
    detections,
    locations,
    facilities,
    fileName,
    simulateAttentionFlag: false,
  });
  return built.map((agent) => ({
    ...agent,
    status: 'Waiting',
  }));
}

export function DisastraProvider({children}: {children: React.ReactNode}) {
  const defaultPreset = SAMPLE_MEDIA_PRESETS[0];

  const [activePage, setActivePage] = useState<PageId>('landing');
  const [selectedLocationId, setSelectedLocationId] = useState<string>(
    INITIAL_DISASTER_LOCATIONS[0].id
  );
  const [scenarioLoaded, setScenarioLoaded] = useState<boolean>(false);

  const [uploadedMedia, setUploadedMedia] = useState<UploadedMediaState | null>({
    id: defaultPreset.id,
    fileName: 'sector4_riverbend_flood_drone.jpg',
    fileSize: defaultPreset.fileSize,
    modality: defaultPreset.modality,
    previewUrl: defaultPreset.imageUrl,
    isVideo: false,
    resolution: defaultPreset.resolution,
    capturedAt: defaultPreset.capturedAt,
    presetId: defaultPreset.id,
  });

  const [detections, setDetections] = useState<DetectedObject[]>(defaultPreset.detections);
  const [analysisStage, setAnalysisStage] = useState<
    'idle' | 'uploading' | 'analyzing' | 'completed'
  >('completed');
  const [analysisProgress, setAnalysisProgress] = useState<number>(100);
  const [analysisEngineLabel, setAnalysisEngineLabel] = useState<string>(
    'Simulated Demo Analysis Mode'
  );

  const [locations, setLocations] = useState<DisasterLocation[]>(
    INITIAL_DISASTER_LOCATIONS
  );
  const [facilities] = useState<Facility[]>(INITIAL_FACILITIES);
  const [roads] = useState<RoadSegment[]>(INITIAL_ROADS);
  const [resources, setResources] = useState<EmergencyResource[]>(INITIAL_RESOURCES);
  const [allocations, setAllocations] = useState<ResourceAllocationRecord[]>(
    INITIAL_ALLOCATIONS
  );

  const [simulateAttentionFlag, setSimulateAttentionFlag] = useState<boolean>(false);
  const [agents, setAgents] = useState<AgentNodeState[]>(() =>
    createInitialAgents(
      defaultPreset.detections,
      INITIAL_DISASTER_LOCATIONS,
      INITIAL_FACILITIES,
      'sector4_riverbend_flood_drone.jpg'
    )
  );
  const [isRunningAgents, setIsRunningAgents] = useState<boolean>(false);

  const [notifications, setNotifications] = useState<ActivityNotification[]>([
    {
      id: 'notif-boot',
      title: 'Simulated Command Dataset Ready',
      detail:
        'Demo mode active with 6 urban sectors, 8 aerial detections, and 7 dispatchable resources.',
      level: 'info',
      timestamp: '14:24 UTC',
    },
  ]);

  const pushNotification = useCallback(
    (
      title: string,
      detail: string,
      level: ActivityNotification['level'] = 'info'
    ) => {
      setNotifications((prev) => [
        {
          id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          title,
          detail,
          level,
          timestamp: new Date().toISOString().slice(11, 16) + ' UTC',
        },
        ...prev.slice(0, 14),
      ]);
    },
    []
  );

  const clearNotifications = useCallback(() => {
    setNotifications([]);
  }, []);

  const selectSamplePreset = useCallback(
    (presetId: string) => {
      const preset = SAMPLE_MEDIA_PRESETS.find((p) => p.id === presetId);
      if (!preset) return;
      const extName =
        preset.id === 'flood-delta'
          ? 'sector4_riverbend_flood_drone.jpg'
          : preset.id === 'cyclone-port'
            ? 'sector1_harbor_cyclone_ortho.jpg'
            : 'sector5_midtown_seismic_drone.jpg';

      setUploadedMedia({
        id: preset.id,
        fileName: extName,
        fileSize: preset.fileSize,
        modality: preset.modality,
        previewUrl: preset.imageUrl,
        isVideo: false,
        resolution: preset.resolution,
        capturedAt: preset.capturedAt,
        presetId: preset.id,
      });
      setDetections(preset.detections);
      setAnalysisStage('idle');
      setAnalysisProgress(0);
      setAgents(
        createInitialAgents(preset.detections, locations, facilities, extName)
      );
      pushNotification(
        'Sample Imagery Selected',
        `${preset.title} queued for analysis.`,
        'info'
      );
    },
    [facilities, locations, pushNotification]
  );

  const uploadCustomMedia = useCallback(
    (file: File, modality: MediaModality) => {
      const objectUrl = URL.createObjectURL(file);
      const isVideo = file.type.startsWith('video/');
      const sizeMb = (file.size / (1024 * 1024)).toFixed(2);
      const effectiveModality: MediaModality = isVideo ? 'Drone Video' : modality;

      setUploadedMedia({
        id: `custom-${Date.now()}`,
        fileName: file.name,
        fileSize: `${sizeMb} MB`,
        modality: effectiveModality,
        previewUrl: objectUrl,
        isVideo,
        resolution: isVideo ? '1920 × 1080 · 30 fps' : 'High-Res Aerial Upload',
        capturedAt: formatUtcNow(),
      });
      setAnalysisStage('idle');
      setAnalysisProgress(0);
      pushNotification(
        'Media Staged for Analysis',
        `${file.name} (${sizeMb} MB) ready. Click Start Analysis to run simulated detection.`,
        'info'
      );
    },
    [pushNotification]
  );

  const startMediaAnalysis = useCallback(async () => {
    if (!uploadedMedia) return;
    setAnalysisStage('uploading');
    setAnalysisProgress(22);

    await new Promise((r) => setTimeout(r, 320));
    setAnalysisStage('analyzing');
    setAnalysisProgress(58);

    const preset = SAMPLE_MEDIA_PRESETS.find((p) => p.id === uploadedMedia.presetId);
    const fallbackDetections: DetectedObject[] = preset
      ? preset.detections
      : SAMPLE_MEDIA_PRESETS[0].detections.map((d, idx) => ({
          ...d,
          id: `det-custom-${Date.now()}-${idx}`,
          timestamp: formatUtcNow().replace(' UTC', ''),
        }));

    await new Promise((r) => setTimeout(r, 520));
    setAnalysisProgress(88);

    const result = await runMediaInference({
      fileName: uploadedMedia.fileName,
      modality: uploadedMedia.modality,
      fallbackDetections,
    });

    await new Promise((r) => setTimeout(r, 260));
    setDetections(result.detections);
    setAnalysisEngineLabel(result.engineLabel);
    setAnalysisProgress(100);
    setAnalysisStage('completed');
    setAgents(
      createInitialAgents(
        result.detections,
        locations,
        facilities,
        uploadedMedia.fileName
      )
    );
    pushNotification(
      'Simulated Media Analysis Complete',
      `${result.detections.length} objects extracted from ${uploadedMedia.fileName}.`,
      'success'
    );
  }, [facilities, locations, pushNotification, uploadedMedia]);

  const executeAllAgents = useCallback(async () => {
    if (isRunningAgents) return;
    setIsRunningAgents(true);

    const finalPipeline = buildAgentPipelineOutputs({
      detections,
      locations,
      facilities,
      fileName: uploadedMedia?.fileName ?? 'sector4_riverbend_flood_drone.jpg',
      simulateAttentionFlag,
    });

    setAgents(finalPipeline.map((a) => ({...a, status: 'Waiting'})));

    for (let i = 0; i < finalPipeline.length; i++) {
      setAgents((prev) =>
        prev.map((a, idx) => (idx === i ? {...a, status: 'Processing'} : a))
      );
      await new Promise((r) => setTimeout(r, 620));
      setAgents((prev) =>
        prev.map((a, idx) => (idx === i ? finalPipeline[i] : a))
      );
    }

    setIsRunningAgents(false);
    pushNotification(
      '5-Agent Workflow Executed',
      simulateAttentionFlag
        ? 'Spatial Reasoning Agent flagged road blockage requiring bypass routing.'
        : 'All 5 agents completed; emergency response plan is ready for dispatch.',
      simulateAttentionFlag ? 'warning' : 'success'
    );
  }, [
    detections,
    facilities,
    isRunningAgents,
    locations,
    pushNotification,
    simulateAttentionFlag,
    uploadedMedia,
  ]);

  const assignResource = useCallback(
    (resourceId: string, locationId: string, customRationale?: string) => {
      const resource = resources.find((r) => r.id === resourceId);
      const location = locations.find((l) => l.id === locationId);
      if (!resource || !location) return;

      const rationale =
        customRationale ??
        `Dispatched to ${location.name} (Priority ${location.priorityScore}/100, ${location.strandedPeople} stranded civilians).`;

      setResources((prev) =>
        prev.map((r) =>
          r.id === resourceId
            ? {
                ...r,
                status: 'Deployed',
                assignedLocationId: locationId,
                lat: location.lat + 0.0006,
                lng: location.lng - 0.0005,
              }
            : r
        )
      );

      setLocations((prev) =>
        prev.map((l) => {
          const filtered = l.assignedTeamIds.filter((id) => id !== resourceId);
          if (l.id === locationId) {
            return {
              ...l,
              assignedTeamIds: [...filtered, resourceId],
              lastUpdated: formatUtcNow(),
            };
          }
          return {...l, assignedTeamIds: filtered};
        })
      );

      setAllocations((prev) => [
        {
          id: `alloc-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
          resourceId: resource.id,
          resourceName: resource.name,
          resourceCategory: resource.category,
          locationId: location.id,
          locationName: location.name,
          assignedAt: formatUtcNow(),
          rationale,
          isSimulated: true,
        },
        ...prev,
      ]);

      pushNotification(
        'Emergency Resource Assigned',
        `${resource.name} deployed to ${location.name}.`,
        'success'
      );
    },
    [locations, pushNotification, resources]
  );

  const recallResource = useCallback(
    (resourceId: string) => {
      const resource = resources.find((r) => r.id === resourceId);
      if (!resource) return;
      const base = facilities.find((f) => f.id === resource.baseLocationId);

      setResources((prev) =>
        prev.map((r) =>
          r.id === resourceId
            ? {
                ...r,
                status: 'Available',
                assignedLocationId: null,
                lat: base?.lat ?? r.lat,
                lng: base?.lng ?? r.lng,
              }
            : r
        )
      );

      setLocations((prev) =>
        prev.map((l) => ({
          ...l,
          assignedTeamIds: l.assignedTeamIds.filter((id) => id !== resourceId),
        }))
      );

      pushNotification(
        'Resource Recalled to Base',
        `${resource.name} returned to ${base?.name ?? 'Staging Base'}.`,
        'info'
      );
    },
    [facilities, pushNotification, resources]
  );

  const applyAgentRecommendations = useCallback(() => {
    const planner = agents.find((a) => a.id === 'agent-5');
    if (!planner?.recommendedActions) return;
    let appliedCount = 0;

    planner.recommendedActions.forEach((rec) => {
      const res = resources.find((r) => r.id === rec.resourceId);
      if (res && res.status === 'Available') {
        assignResource(rec.resourceId, rec.locationId, rec.rationale);
        appliedCount += 1;
      }
    });

    if (appliedCount === 0) {
      pushNotification(
        'Recommendations Already Active',
        'Recommended units are already deployed to their priority sectors.',
        'info'
      );
    }
  }, [agents, assignResource, pushNotification, resources]);

  const computeSimulatedRoute = useCallback(
    (originId: string, destinationId: string): RoutePlanResult | null => {
      const origin = facilities.find((f) => f.id === originId);
      const dest = locations.find((l) => l.id === destinationId);
      if (!origin || !dest) return null;

      const midBlockedLat = (origin.lat + dest.lat) / 2 - 0.0022;
      const midBlockedLng = (origin.lng + dest.lng) / 2 - 0.0024;
      const primaryBlockedCoords: [number, number][] = [
        [origin.lat, origin.lng],
        [midBlockedLat, midBlockedLng],
        [dest.lat, dest.lng],
      ];

      // Elevated bypass curves eastward/northward away from flooded riverbed
      const waypoint1: [number, number] = [
        origin.lat + (dest.lat - origin.lat) * 0.35 + 0.0045,
        origin.lng + (dest.lng - origin.lng) * 0.35 + 0.0068,
      ];
      const waypoint2: [number, number] = [
        origin.lat + (dest.lat - origin.lat) * 0.72 + 0.0032,
        origin.lng + (dest.lng - origin.lng) * 0.72 + 0.0052,
      ];
      const recommendedCoords: [number, number][] = [
        [origin.lat, origin.lng],
        waypoint1,
        waypoint2,
        [dest.lat, dest.lng],
      ];

      const distanceKm =
        haversineKm(origin.lat, origin.lng, waypoint1[0], waypoint1[1]) +
        haversineKm(waypoint1[0], waypoint1[1], waypoint2[0], waypoint2[1]) +
        haversineKm(waypoint2[0], waypoint2[1], dest.lat, dest.lng);

      const blockedNames = roads
        .filter((r) => r.status === 'Blocked')
        .map((r) => r.name);

      return {
        id: `route-${origin.id}-${dest.id}`,
        originId: origin.id,
        originName: origin.name,
        destinationId: dest.id,
        destinationName: dest.name,
        primaryBlockedCoords,
        recommendedCoords,
        blockedRoadNames: blockedNames,
        distanceKm: Number(distanceKm.toFixed(2)),
        estimatedMinutes: Math.max(7, Math.round(distanceKm * 3.4)),
        clearanceNotes: `Simulated elevated bypass avoids ${blockedNames.join(' & ')}. High-clearance or RIB trailer cleared to perimeter staging.`,
        isSimulated: true,
      };
    },
    [facilities, locations, roads]
  );

  const loadSampleDisasterScenario = useCallback(
    (targetPage?: PageId) => {
      const preset = SAMPLE_MEDIA_PRESETS[0];
      setUploadedMedia({
        id: preset.id,
        fileName: 'sector4_riverbend_flood_drone.jpg',
        fileSize: preset.fileSize,
        modality: preset.modality,
        previewUrl: preset.imageUrl,
        isVideo: false,
        resolution: preset.resolution,
        capturedAt: preset.capturedAt,
        presetId: preset.id,
      });
      setDetections(preset.detections);
      setAnalysisStage('completed');
      setAnalysisProgress(100);
      setAnalysisEngineLabel('Simulated Demo Analysis Mode');
      setLocations(INITIAL_DISASTER_LOCATIONS);
      setResources(INITIAL_RESOURCES);
      setAllocations(INITIAL_ALLOCATIONS);
      setSelectedLocationId(INITIAL_DISASTER_LOCATIONS[0].id);
      setSimulateAttentionFlag(false);
      setAgents(
        buildAgentPipelineOutputs({
          detections: preset.detections,
          locations: INITIAL_DISASTER_LOCATIONS,
          facilities,
          fileName: 'sector4_riverbend_flood_drone.jpg',
          simulateAttentionFlag: false,
        })
      );
      setScenarioLoaded(true);
      if (targetPage) {
        setActivePage(targetPage);
      }
      pushNotification(
        'Sample Flood Scenario Loaded',
        'Urban Flood Delta aerial survey, 8 object detections, GIS layers, and 5-agent outputs activated.',
        'success'
      );
    },
    [facilities, pushNotification]
  );

  const exportDetectionsCsv = useCallback(() => {
    const header = [
      'id',
      'object_class',
      'label',
      'confidence',
      'severity',
      'sector',
      'latitude',
      'longitude',
      'bbox_x',
      'bbox_y',
      'bbox_w',
      'bbox_h',
      'timestamp',
      'data_mode',
    ].join(',');

    const rows = detections.map((d) =>
      [
        d.id,
        `"${d.objectClass}"`,
        `"${d.label}"`,
        d.confidence.toFixed(2),
        d.severity,
        `"${d.sector}"`,
        d.lat.toFixed(5),
        d.lng.toFixed(5),
        d.bbox.x,
        d.bbox.y,
        d.bbox.width,
        d.bbox.height,
        `"${d.timestamp}"`,
        'SIMULATED_DEMO',
      ].join(',')
    );

    const csv = [header, ...rows].join('\n');
    const blob = new Blob([csv], {type: 'text/csv;charset=utf-8;'});
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'disastra_ai_detections_simulated.csv';
    link.click();
    URL.revokeObjectURL(url);

    pushNotification(
      'CSV Export Downloaded',
      `Exported ${detections.length} simulated detection records.`,
      'success'
    );
  }, [detections, pushNotification]);

  const exportGeoJson = useCallback(() => {
    const features = [
      ...detections.map((d) => ({
        type: 'Feature',
        properties: {
          featureKind: 'Detection',
          id: d.id,
          objectClass: d.objectClass,
          label: d.label,
          confidence: d.confidence,
          severity: d.severity,
          sector: d.sector,
          timestamp: d.timestamp,
          isSimulated: true,
        },
        geometry: {
          type: 'Point',
          coordinates: [d.lng, d.lat],
        },
      })),
      ...locations.map((l) => ({
        type: 'Feature',
        properties: {
          featureKind: 'DisasterZone',
          id: l.id,
          name: l.name,
          disasterType: l.disasterType,
          severity: l.severity,
          priorityScore: l.priorityScore,
          strandedPeople: l.strandedPeople,
          floodedAreaKm2: l.floodedAreaKm2,
          isSimulated: true,
        },
        geometry: {
          type: 'Point',
          coordinates: [l.lng, l.lat],
        },
      })),
      ...roads.map((r) => ({
        type: 'Feature',
        properties: {
          featureKind: 'RoadSegment',
          id: r.id,
          name: r.name,
          status: r.status,
          reason: r.reason,
          isSimulated: true,
        },
        geometry: {
          type: 'LineString',
          coordinates: r.coordinates.map(([lat, lng]) => [lng, lat]),
        },
      })),
    ];

    const collection = {
      type: 'FeatureCollection',
      metadata: {
        platform: 'DISASTRA AI',
        generatedAt: formatUtcNow(),
        note: 'Simulated demonstration geospatial dataset',
      },
      features,
    };

    const blob = new Blob([JSON.stringify(collection, null, 2)], {
      type: 'application/geo+json;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'disastra_ai_geospatial_simulated.geojson';
    link.click();
    URL.revokeObjectURL(url);

    pushNotification(
      'GeoJSON Export Downloaded',
      `Exported ${features.length} GIS features (detections, sectors, and roads).`,
      'success'
    );
  }, [detections, locations, pushNotification, roads]);

  const value = useMemo<DisastraContextValue>(
    () => ({
      activePage,
      setActivePage,
      selectedLocationId,
      setSelectedLocationId,
      scenarioLoaded,
      uploadedMedia,
      detections,
      analysisStage,
      analysisProgress,
      analysisEngineLabel,
      locations,
      facilities,
      roads,
      resources,
      allocations,
      agents,
      isRunningAgents,
      simulateAttentionFlag,
      setSimulateAttentionFlag,
      notifications,
      clearNotifications,
      selectSamplePreset,
      uploadCustomMedia,
      startMediaAnalysis,
      executeAllAgents,
      applyAgentRecommendations,
      assignResource,
      recallResource,
      computeSimulatedRoute,
      loadSampleDisasterScenario,
      exportDetectionsCsv,
      exportGeoJson,
    }),
    [
      activePage,
      selectedLocationId,
      scenarioLoaded,
      uploadedMedia,
      detections,
      analysisStage,
      analysisProgress,
      analysisEngineLabel,
      locations,
      facilities,
      roads,
      resources,
      allocations,
      agents,
      isRunningAgents,
      simulateAttentionFlag,
      notifications,
      clearNotifications,
      selectSamplePreset,
      uploadCustomMedia,
      startMediaAnalysis,
      executeAllAgents,
      applyAgentRecommendations,
      assignResource,
      recallResource,
      computeSimulatedRoute,
      loadSampleDisasterScenario,
      exportDetectionsCsv,
      exportGeoJson,
    ]
  );

  return (
    <DisastraContext.Provider value={value}>{children}</DisastraContext.Provider>
  );
}

export function useDisastra(): DisastraContextValue {
  const ctx = useContext(DisastraContext);
  if (!ctx) {
    throw new Error('useDisastra must be used inside DisastraProvider');
  }
  return ctx;
}
