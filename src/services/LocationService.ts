import * as Location from 'expo-location';

class LocationService {
  /**
   * Requests location permissions (both foreground and background if available).
   * Returns true if foreground permissions are granted.
   */
  public async requestPermissions(): Promise<boolean> {
    try {
      const { status: fgStatus } = await Location.requestForegroundPermissionsAsync();
      if (fgStatus !== 'granted') {
        return false;
      }

      // Background tracking permission is optional but recommended for long-running tracking.
      // We check if it is available first before attempting to request it.
      try {
        const isBgAvailable = await Location.isBackgroundLocationAvailableAsync();
        if (isBgAvailable) {
          const { status: bgStatus } = await Location.getBackgroundPermissionsAsync();
          if (bgStatus !== 'granted') {
            await Location.requestBackgroundPermissionsAsync();
          }
        }
      } catch (err) {
        console.warn('Background location permission request failed/not supported:', err);
      }

      return true;
    } catch (error) {
      console.error('Error requesting location permissions:', error);
      return false;
    }
  }

  /**
   * Checks if foreground location permissions are already granted.
   */
  public async checkPermissions(): Promise<boolean> {
    try {
      const { status } = await Location.getLastKnownPositionAsync ? 
        await Location.getForegroundPermissionsAsync() : 
        { status: 'denied' };
      return status === 'granted';
    } catch (e) {
      return false;
    }
  }

  /**
   * Starts watching the GPS location with high accuracy.
   */
  public async startLocationUpdates(
    onLocationUpdate: (location: Location.LocationObject) => void
  ): Promise<Location.LocationSubscription> {
    const hasPermission = await this.requestPermissions();
    if (!hasPermission) {
      throw new Error('Location permissions not granted.');
    }

    // BestForNavigation accuracy provides the highest accuracy possible (using GPS, Wifi, etc.)
    return await Location.watchPositionAsync(
      {
        accuracy: Location.Accuracy.BestForNavigation,
        timeInterval: 2000, // OS-level polling interval
        distanceInterval: 2, // OS-level distance filter in meters
      },
      onLocationUpdate
    );
  }
}

export const locationService = new LocationService();
