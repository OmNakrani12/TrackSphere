import { useState } from 'react';
import { useTrackingStore } from '../store/trackingStore';
import { trackingService } from '../services/TrackingService';

export const useTracking = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Bind to Zustand store values
  const isTracking = useTrackingStore((state) => state.isTracking);
  const activeTripId = useTrackingStore((state) => state.activeTripId);
  const currentLocation = useTrackingStore((state) => state.currentLocation);
  const currentSpeed = useTrackingStore((state) => state.currentSpeed);
  const accuracy = useTrackingStore((state) => state.accuracy);
  const totalDistance = useTrackingStore((state) => state.totalDistance);
  const duration = useTrackingStore((state) => state.duration);
  const maxSpeed = useTrackingStore((state) => state.maxSpeed);
  const routePoints = useTrackingStore((state) => state.routePoints);

  const startTrip = async () => {
    setLoading(true);
    setError(null);
    try {
      await trackingService.startTrip();
    } catch (err: any) {
      setError(err.message || 'Failed to start GPS tracking.');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const stopTrip = async () => {
    setLoading(true);
    setError(null);
    try {
      await trackingService.stopTrip();
    } catch (err: any) {
      setError(err.message || 'Failed to stop GPS tracking.');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const discardTrip = async () => {
    setLoading(true);
    setError(null);
    try {
      await trackingService.discardTrip();
    } catch (err: any) {
      setError(err.message || 'Failed to discard tracking.');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return {
    // State
    isTracking,
    activeTripId,
    currentLocation,
    currentSpeed,
    accuracy,
    totalDistance,
    duration,
    maxSpeed,
    routePoints,
    loading,
    error,

    // Methods
    startTrip,
    stopTrip,
    discardTrip,
  };
};
