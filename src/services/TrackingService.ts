import * as Location from 'expo-location';
import { databaseService } from '../database/DatabaseService';
import { locationService } from './LocationService';
import { statisticsService } from './StatisticsService';
import { useTrackingStore } from '../store/trackingStore';
import { getHaversineDistance } from '../utils/haversine';
import { GPS_CONFIG, DB_CONFIG } from '../constants/app';
import { Coordinate } from '../types';

class TrackingService {
  private subscription: Location.LocationSubscription | null = null;
  private timerId: any = null;
  
  // Filtering & caching tracking state
  private lastSavedPoint: Coordinate | null = null;
  private lastSavedTimestamp: number = 0;
  private buffer: Array<{
    latitude: number;
    longitude: number;
    speed: number;
    accuracy: number;
    timestamp: number;
  }> = [];

  /**
   * Starts a new trip tracking session.
   */
  public async startTrip(): Promise<string> {
    // 1. Ensure permissions
    const permission = await locationService.requestPermissions();
    if (!permission) {
      throw new Error('Location permission is required to track trips.');
    }

    // 2. Reset and initialize local tracking tracking state
    this.lastSavedPoint = null;
    this.lastSavedTimestamp = 0;
    this.buffer = [];

    // 3. Generate Unique Trip ID (UUID)
    const tripId = this.generateUUID();

    // 4. Create Trip in SQLite Database
    const startTime = Date.now();
    await databaseService.createTrip(tripId, startTime);

    // 5. Update Zustand Store
    useTrackingStore.getState().startTracking(tripId);

    // 6. Start GPS Location Watcher
    await this.startGpsTracking(tripId);

    // 7. Start Timer to increment duration every second
    this.startTimer();

    return tripId;
  }

  /**
   * Resumes an existing trip tracking session.
   */
  public async resumeTrip(tripId: string): Promise<void> {
    const trip = await databaseService.getTripById(tripId);
    if (!trip) {
      throw new Error('Trip not found, cannot resume.');
    }

    // Resume tracking by starting GPS updates & timer
    useTrackingStore.setState({ isTracking: true, activeTripId: tripId });
    await this.startGpsTracking(tripId);
    this.startTimer();
  }

  /**
   * Stops the active trip, flushing all remaining buffers and updating database statistics.
   */
  public async stopTrip(): Promise<void> {
    const state = useTrackingStore.getState();
    const tripId = state.activeTripId;

    if (!tripId) return;

    // 1. Stop GPS updates & Timer
    this.stopGpsTracking();
    this.stopTimer();

    // 2. Flush remaining buffered points to DB
    if (this.buffer.length > 0) {
      await databaseService.insertRoutePointsBatch(tripId, this.buffer);
      this.buffer = [];
    }

    // 3. Fetch all saved points for this trip to calculate accurate final stats
    const allPoints = await databaseService.getRoutePoints(tripId);
    const endTime = Date.now();

    // 4. Calculate Final Statistics
    const finalStats = statisticsService.calculateTripStats(allPoints, allPoints[0]?.timestamp || Date.now(), endTime);

    // 5. Save final stats to SQLite
    await databaseService.finishTrip(tripId, endTime, finalStats);

    // 6. Stop Zustand Store tracking status
    useTrackingStore.getState().stopTracking();
  }

  /**
   * Discards the current trip without saving.
   */
  public async discardTrip(): Promise<void> {
    const state = useTrackingStore.getState();
    const tripId = state.activeTripId;

    this.stopGpsTracking();
    this.stopTimer();

    if (tripId) {
      await databaseService.deleteTrip(tripId);
    }

    this.buffer = [];
    useTrackingStore.getState().resetTracking();
  }

  /**
   * Subscribes to the location service GPS stream and filters updates.
   */
  private async startGpsTracking(tripId: string): Promise<void> {
    this.stopGpsTracking(); // safety clean up

    this.subscription = await locationService.startLocationUpdates((location) => {
      const { latitude, longitude, speed, accuracy } = location.coords;
      const timestamp = location.timestamp;

      // Realtime speed (filter out negative speeds)
      const currentSpeed = speed && speed > 0 ? speed : 0;
      const currentAccuracy = accuracy || 0;

      // 1. Live updates on Dashboard Screen (UI gets every raw GPS cycle)
      useTrackingStore.setState({
        currentLocation: { latitude, longitude },
        currentSpeed,
        accuracy: currentAccuracy,
      });

      // 2. GPS Filtering Logic for saving RoutePoints:
      // A. Ignore poor GPS readings (Accuracy > 50 meters)
      if (currentAccuracy > GPS_CONFIG.MAX_ACCURACY_METERS) {
        return;
      }

      const timeElapsed = timestamp - this.lastSavedTimestamp;

      let distanceMoved = 0;
      if (this.lastSavedPoint) {
        distanceMoved = getHaversineDistance(this.lastSavedPoint, { latitude, longitude });
      }

      const isFirstPoint = this.lastSavedPoint === null;
      const hasPassedTimeInterval = timeElapsed >= GPS_CONFIG.MIN_INTERVAL_MS;
      const hasPassedDistanceInterval = distanceMoved >= GPS_CONFIG.MIN_DISTANCE_METERS;

      // Store point only when first point OR (at least 6 seconds passed AND user moved 5 meters)
      if (isFirstPoint || (hasPassedTimeInterval && hasPassedDistanceInterval)) {
        // Save local tracking cache
        this.lastSavedPoint = { latitude, longitude };
        this.lastSavedTimestamp = timestamp;

        const roundedSpeed = Math.round(currentSpeed * 100) / 100;
        const roundedAccuracy = Math.round(currentAccuracy * 100) / 100;

        const pointData = {
          latitude,
          longitude,
          speed: roundedSpeed,
          accuracy: roundedAccuracy,
          timestamp,
        };

        // Push to buffer
        this.buffer.push(pointData);

        // Update Zustand tracking stats and route path
        const store = useTrackingStore.getState();
        store.updateLocation(
          {
            latitude,
            longitude,
            speed: roundedSpeed,
            accuracy: roundedAccuracy,
            timestamp,
          },
          isFirstPoint ? 0 : distanceMoved
        );

        // Perform batch write to SQLite when buffer size exceeds BATCH_SIZE (10 points / ~1 minute)
        if (this.buffer.length >= DB_CONFIG.BATCH_SIZE) {
          // Fire and forget, or execute in background
          const batchToInsert = [...this.buffer];
          this.buffer = [];
          
          databaseService.insertRoutePointsBatch(tripId, batchToInsert).catch((err) => {
            console.error('Failed to write batch points to database:', err);
          });
        }
      }
    });
  }

  /**
   * Stops subscription to GPS updates.
   */
  private stopGpsTracking(): void {
    if (this.subscription) {
      this.subscription.remove();
      this.subscription = null;
    }
  }

  /**
   * Starts duration timer.
   */
  private startTimer(): void {
    this.stopTimer();
    this.timerId = setInterval(() => {
      useTrackingStore.getState().incrementDuration();
    }, 1000);
  }

  /**
   * Stops duration timer.
   */
  private stopTimer(): void {
    if (this.timerId) {
      clearInterval(this.timerId);
      this.timerId = null;
    }
  }

  /**
   * Standard UUID generator helper.
   */
  private generateUUID(): string {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
      const r = (Math.random() * 16) | 0;
      const v = c === 'x' ? r : (r & 0x3) | 0x8;
      return v.toString(16);
    });
  }
}

export const trackingService = new TrackingService();
