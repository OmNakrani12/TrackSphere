import { Coordinate, RoutePoint, TripStats } from '../types';
import { getHaversineDistance } from '../utils/haversine';

class StatisticsService {
  /**
   * Calculates statistics for a given set of route points.
   */
  public calculateTripStats(points: RoutePoint[], startTime: number, endTime: number): TripStats {
    if (points.length === 0) {
      return {
        totalDistance: 0,
        avgSpeed: 0,
        maxSpeed: 0,
        duration: Math.max(0, Math.floor((endTime - startTime) / 1000)),
        pointCount: 0,
      };
    }

    let totalDistance = 0;
    let maxSpeed = 0;
    let totalSpeedSum = 0;
    let validSpeedCount = 0;

    for (let i = 0; i < points.length; i++) {
      const pt = points[i];
      
      // Calculate distance between sequential points
      if (i > 0) {
        const prevPt = points[i - 1];
        const dist = getHaversineDistance(
          { latitude: prevPt.latitude, longitude: prevPt.longitude },
          { latitude: pt.latitude, longitude: pt.longitude }
        );
        totalDistance += dist;
      }

      // Track max speed (speed in m/s from GPS)
      if (pt.speed > 0) {
        if (pt.speed > maxSpeed) {
          maxSpeed = pt.speed;
        }
        totalSpeedSum += pt.speed;
        validSpeedCount++;
      }
    }

    const durationSeconds = Math.max(1, Math.floor((endTime - startTime) / 1000));
    
    // Average speed: either from total distance / duration, or GPS averages.
    // GPS average is more accurate for actual moving speed if user pauses,
    // but totalDistance / duration is standard for overall average.
    // Let's use distance over duration or average of GPS speeds.
    // Using totalDistance / duration is standard for athletic tracking (average pace/speed).
    const avgSpeed = totalDistance / durationSeconds;

    return {
      totalDistance,
      avgSpeed: isNaN(avgSpeed) ? 0 : avgSpeed,
      maxSpeed,
      duration: durationSeconds,
      pointCount: points.length,
    };
  }
}

export const statisticsService = new StatisticsService();
