// ─────────────────────────────────────────────
//  TrackSphere — Shared TypeScript Types
// ─────────────────────────────────────────────

export interface Trip {
  id: string;
  startTime: number; // Unix ms
  endTime: number | null;
  totalDistance: number; // metres
  avgSpeed: number; // m/s
  maxSpeed: number; // m/s
  duration: number; // seconds
  pointCount: number;
  createdAt: number; // Unix ms
}

export interface RoutePoint {
  id: number;
  tripId: string;
  latitude: number;
  longitude: number;
  speed: number; // m/s (negative = unavailable)
  accuracy: number; // metres
  timestamp: number; // Unix ms
}

export interface Coordinate {
  latitude: number;
  longitude: number;
}

export interface LocationUpdate {
  latitude: number;
  longitude: number;
  speed: number | null;
  accuracy: number | null;
  timestamp: number;
}

export interface TripStats {
  totalDistance: number;
  avgSpeed: number;
  maxSpeed: number;
  duration: number;
  pointCount: number;
}

export interface TrackingState {
  isTracking: boolean;
  isPaused: boolean;
  activeTripId: string | null;
  currentLocation: Coordinate | null;
  currentSpeed: number; // m/s
  accuracy: number; // metres
  totalDistance: number; // metres
  duration: number; // seconds
  maxSpeed: number; // m/s
  pointCount: number;
  routePoints: Coordinate[];
}

export interface TrackingActions {
  startTracking: (tripId: string) => void;
  stopTracking: () => void;
  pauseTracking: () => void;
  resumeTracking: () => void;
  updateLocation: (update: LocationUpdate, distance: number) => void;
  addRoutePoint: (point: Coordinate) => void;
  resetTracking: () => void;
  tickDuration: () => void;
}

export type TrackingStore = TrackingState & TrackingActions;

// UI helpers
export type SpeedUnit = 'kmh' | 'mph' | 'ms';
export type DistanceUnit = 'km' | 'mi' | 'm';

export interface FormattedStats {
  distance: string;
  speed: string;
  duration: string;
  maxSpeed: string;
}
