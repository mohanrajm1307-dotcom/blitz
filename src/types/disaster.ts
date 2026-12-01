export type PageId =
  | 'landing'
  | 'dashboard'
  | 'analysis'
  | 'damage'
  | 'map'
  | 'agents'
  | 'resources'
  | 'routes'
  | 'reports';

export type SeverityLevel = 'Low' | 'Moderate' | 'High' | 'Critical';

export type DisasterType = 'Flood' | 'Cyclone' | 'Earthquake' | 'Landslide';

export type ObjectClass =
  | 'People'
  | 'Vehicles'
  | 'Buildings'
  | 'Roads'
  | 'Flood-affected areas';

export type MediaModality = 'Satellite Image' | 'Drone Image' | 'Drone Video';

export interface BoundingBox {
  /** Percentage coordinates [x, y, width, height] in 0-100 range */
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface DetectedObject {
  id: string;
  objectClass: ObjectClass;
  label: string;
  confidence: number;
  bbox: BoundingBox;
  lat: number;
  lng: number;
  sector: string;
  severity: SeverityLevel;
  timestamp: string;
  estimatedCount?: number;
  isSimulated: boolean;
}

export interface MediaSamplePreset {
  id: string;
  title: string;
  disasterType: DisasterType;
  modality: MediaModality;
  imageUrl: string;
  resolution: string;
  fileSize: string;
  capturedAt: string;
  sectorSummary: string;
  detections: DetectedObject[];
}

export interface UploadedMediaState {
  id: string;
  fileName: string;
  fileSize: string;
  modality: MediaModality;
  previewUrl: string;
  isVideo: boolean;
  resolution: string;
  capturedAt: string;
  presetId?: string;
}

export interface DisasterLocation {
  id: string;
  name: string;
  sectorCode: string;
  disasterType: DisasterType;
  severity: SeverityLevel;
  lat: number;
  lng: number;
  affectedPopulation: number;
  strandedPeople: number;
  buildingsTotal: number;
  buildingsDamaged: {
    intact: number;
    minor: number;
    major: number;
    destroyed: number;
  };
  roadDamagePercent: number;
  floodedAreaKm2: number;
  waterDepthMeters: number;
  infrastructureImpact: string[];
  priorityScore: number;
  priorityReason: string;
  assignedTeamIds: string[];
  lastUpdated: string;
  isSimulated: boolean;
}

export type FacilityType = 'Hospital' | 'Emergency Shelter' | 'Rescue Base';

export interface Facility {
  id: string;
  name: string;
  type: FacilityType;
  lat: number;
  lng: number;
  capacity: number;
  occupied: number;
  status: 'Operational' | 'Near Capacity' | 'Limited Access';
  contactChannel: string;
  isSimulated: boolean;
}

export type RoadStatus = 'Accessible' | 'Restricted' | 'Blocked';

export interface RoadSegment {
  id: string;
  name: string;
  status: RoadStatus;
  reason: string;
  coordinates: [number, number][];
  lengthKm: number;
  isSimulated: boolean;
}

export type ResourceCategory =
  | 'Rescue Team'
  | 'Ambulance'
  | 'Medical Supply'
  | 'Rescue Vehicle';

export interface EmergencyResource {
  id: string;
  name: string;
  category: ResourceCategory;
  specialty: string;
  personnelCount: number;
  status: 'Available' | 'Deployed' | 'En Route';
  baseLocationId: string;
  lat: number;
  lng: number;
  assignedLocationId: string | null;
  equipmentSummary: string;
  isSimulated: boolean;
}

export interface ResourceAllocationRecord {
  id: string;
  resourceId: string;
  resourceName: string;
  resourceCategory: ResourceCategory;
  locationId: string;
  locationName: string;
  assignedAt: string;
  rationale: string;
  isSimulated: boolean;
}

export type AgentStatus =
  | 'Waiting'
  | 'Processing'
  | 'Completed'
  | 'Needs attention';

export interface AgentNodeState {
  id: string;
  order: number;
  name: string;
  role: string;
  status: AgentStatus;
  executionMs: number;
  confidence: number;
  inputSummary: string;
  outputSummary: string;
  structuredOutput: Record<string, string | number | string[]>;
  explainabilityNote: string;
  recommendedActions?: Array<{
    resourceId: string;
    locationId: string;
    rationale: string;
  }>;
}

export interface RoutePlanResult {
  id: string;
  originId: string;
  originName: string;
  destinationId: string;
  destinationName: string;
  primaryBlockedCoords: [number, number][];
  recommendedCoords: [number, number][];
  blockedRoadNames: string[];
  distanceKm: number;
  estimatedMinutes: number;
  clearanceNotes: string;
  isSimulated: boolean;
}

export interface ActivityNotification {
  id: string;
  title: string;
  detail: string;
  level: 'info' | 'warning' | 'critical' | 'success';
  timestamp: string;
}
