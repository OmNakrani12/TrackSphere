import { create } from 'zustand';
import { Coordinate } from '../types';

interface LocationUpdatePayload {
  latitude: number;
  longitude: number;
  speed: number; // in m/s
  accuracy: number; // in meters
  timestamp: number;
}

interface TrackingStoreState {
  // State
  isTracking: boolean;
  activeTripId: string | null;
  currentLocation: Coordinate | null;
  currentSpeed: number; // m/s
  accuracy: number; // meters
  totalDistance: number; // meters
  duration: number; // seconds
  maxSpeed: number; // m/s
  routePoints: Coordinate[]; // Live polyline coordinates

  // Actions
  startTracking: (tripId: string) => void;
  stopTracking: () => void;
  updateLocation: (update: LocationUpdatePayload, additionalDistance: number) => void;
  resetTracking: () => void;
  incrementDuration: () => void;
}

export const useTrackingStore = create<TrackingStoreState>((set) => ({
  // Initial State
  isTracking: false,
  activeTripId: null,
  currentLocation: null,
  currentSpeed: 0,
  accuracy: 0,
  totalDistance: 0,
  duration: 0,
  maxSpeed: 0,
  routePoints: [],

  // Actions
  startTracking: (tripId) =>
    set({
      isTracking: true,
      activeTripId: tripId,
      currentLocation: null,
      currentSpeed: 0,
      accuracy: 0,
      totalDistance: 0,
      duration: 0,
      maxSpeed: 0,
      routePoints: [],
    }),

  stopTracking: () =>
    set({
      isTracking: false,
    }),

  updateLocation: (update, additionalDistance) =>
    set((state) => {
      const newLocation = { latitude: update.latitude, longitude: update.longitude };
      const newPoints = [...state.routePoints, newLocation];
      const newMaxSpeed = Math.max(state.maxSpeed, update.speed);

      return {
        currentLocation: newLocation,
        currentSpeed: update.speed,
        accuracy: update.accuracy,
        totalDistance: state.totalDistance + additionalDistance,
        maxSpeed: newMaxSpeed,
        routePoints: newPoints,
      };
    }),

  resetTracking: () =>
    set({
      isTracking: false,
      activeTripId: null,
      currentLocation: null,
      currentSpeed: 0,
      accuracy: 0,
      totalDistance: 0,
      duration: 0,
      maxSpeed: 0,
      routePoints: [],
    }),

  incrementDuration: () =>
    set((state) => ({
      duration: state.isTracking ? state.duration + 1 : state.duration,
    })),
}));
