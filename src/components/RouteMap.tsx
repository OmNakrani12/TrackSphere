import React, { useEffect, useRef, useMemo } from 'react';
import { View, StyleSheet, Platform, Text } from 'react-native';
import MapView, { Marker, Polyline, PROVIDER_DEFAULT } from 'react-native-maps';
import { Coordinate } from '../types';
import { COLORS } from '../constants/app';
import { MapErrorBoundary } from './MapErrorBoundary';

interface RouteMapProps {
  coordinates: Coordinate[];
  currentLocation?: Coordinate | null;
  isTracking?: boolean;
  interactive?: boolean;
}

// Check coordinate properties defensively to prevent native map component crashes
export const isValidCoordinate = (coord: any): coord is Coordinate => {
  if (!coord) return false;
  const lat = Number(coord.latitude);
  const lon = Number(coord.longitude);
  return (
    typeof coord.latitude === 'number' &&
    typeof coord.longitude === 'number' &&
    !isNaN(coord.latitude) &&
    !isNaN(coord.longitude) &&
    !isNaN(lat) &&
    !isNaN(lon) &&
    lat >= -90 &&
    lat <= 90 &&
    lon >= -180 &&
    lon <= 180
  );
};

export const RouteMap: React.FC<RouteMapProps> = ({
  coordinates,
  currentLocation,
  isTracking = false,
  interactive = true,
}) => {
  const mapRef = useRef<MapView>(null);

  // Validate and filter coordinates list
  const validCoordinates = useMemo(() => {
    if (!Array.isArray(coordinates)) {
      console.warn('RouteMap: coordinates is not an array:', coordinates);
      return [];
    }
    
    return coordinates.filter((c, idx) => {
      const valid = isValidCoordinate(c);
      if (!valid) {
        console.warn(`RouteMap: Invalid coordinate filtered out at index ${idx}:`, c);
      }
      return valid;
    });
  }, [coordinates]);

  // Validate currentLocation point
  const validCurrentLocation = useMemo(() => {
    if (!currentLocation) return null;
    const valid = isValidCoordinate(currentLocation);
    if (!valid) {
      console.warn('RouteMap: Invalid currentLocation ignored:', currentLocation);
      return null;
    }
    return currentLocation;
  }, [currentLocation]);

  // Auto-zoom to fit route coordinates or current location
  useEffect(() => {
    if (!mapRef.current) return;

    if (validCoordinates.length > 1) {
      // Fit map to coordinates of the route
      const timer = setTimeout(() => {
        try {
          mapRef.current?.fitToCoordinates(validCoordinates, {
            edgePadding: { top: 50, right: 50, bottom: 50, left: 50 },
            animated: true,
          });
        } catch (err) {
          console.error('RouteMap: fitToCoordinates failed:', err);
        }
      }, 300);
      return () => clearTimeout(timer);
    } else if (validCurrentLocation) {
      // Focus on current location
      try {
        mapRef.current.animateToRegion(
          {
            latitude: validCurrentLocation.latitude,
            longitude: validCurrentLocation.longitude,
            latitudeDelta: 0.005,
            longitudeDelta: 0.005,
          },
          500
        );
      } catch (err) {
        console.error('RouteMap: animateToRegion failed:', err);
      }
    }
  }, [validCoordinates, validCurrentLocation]);

  if (Platform.OS === 'web') {
    return (
      <View className="flex-1 bg-slate-800 items-center justify-center border border-slate-700/50 rounded-2xl">
        <Text className="text-slate-400 font-medium">Map view is only available on iOS and Android devices</Text>
      </View>
    );
  }

  const hasRoute = validCoordinates.length > 0;
  const startPoint = hasRoute ? validCoordinates[0] : null;
  const endPoint = hasRoute && !isTracking ? validCoordinates[validCoordinates.length - 1] : null;

  // Sensible default fallback coordinates if none are valid
  const defaultLat = 37.78825;
  const defaultLon = -122.4324;

  const initialRegion = {
    latitude: validCurrentLocation?.latitude ?? startPoint?.latitude ?? defaultLat,
    longitude: validCurrentLocation?.longitude ?? startPoint?.longitude ?? defaultLon,
    latitudeDelta: 0.015,
    longitudeDelta: 0.015,
  };

  return (
    <View style={styles.container}>
      <MapErrorBoundary>
        <MapView
          ref={mapRef}
          provider={PROVIDER_DEFAULT}
          style={styles.map}
          initialRegion={initialRegion}
          scrollEnabled={interactive}
          zoomEnabled={interactive}
          rotateEnabled={interactive}
          pitchEnabled={interactive}
          userInterfaceStyle="dark"
        >
          {/* Route Line */}
          {hasRoute && (
            <Polyline
              coordinates={validCoordinates}
              strokeWidth={5}
              strokeColor={COLORS.routeLine}
              geodesic={true}
            />
          )}

          {/* Start Point Marker (Green) */}
          {startPoint && (
            <Marker
              coordinate={startPoint}
              title="Start Point"
              pinColor={COLORS.mapStart}
            />
          )}

          {/* End Point Marker (Red) */}
          {endPoint && (
            <Marker
              coordinate={endPoint}
              title="End Point"
              pinColor={COLORS.mapEnd}
            />
          )}

          {/* Active Current Location Marker */}
          {isTracking && validCurrentLocation && (
            <Marker
              coordinate={validCurrentLocation}
              title="Current Position"
              flat
              anchor={{ x: 0.5, y: 0.5 }}
            >
              <View className="items-center justify-center">
                <View className="w-6 h-6 rounded-full bg-sky-500/30 items-center justify-center">
                  <View className="w-3.5 h-3.5 rounded-full bg-sky-400 border border-white" />
                </View>
              </View>
            </Marker>
          )}
        </MapView>
      </MapErrorBoundary>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    overflow: 'hidden',
    borderRadius: 24,
  },
  map: {
    ...StyleSheet.absoluteFillObject,
  },
});
