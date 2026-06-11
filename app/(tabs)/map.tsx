import React from 'react';
import { View, Text, SafeAreaView, TouchableOpacity, StyleSheet, Platform } from 'react-native';
import { RouteMap } from '@/src/components/RouteMap';
import { useTracking } from '@/src/hooks/useTracking';
import { AccuracyIndicator } from '@/src/components/AccuracyIndicator';
import { Ionicons } from '@expo/vector-icons';
import { formatDistance } from '@/src/utils/formatDistance';
import { formatDuration } from '@/src/utils/formatDuration';

export default function MapScreen() {
  const {
    isTracking,
    currentLocation,
    accuracy,
    totalDistance,
    duration,
    routePoints,
  } = useTracking();

  return (
    <SafeAreaView className="flex-1 bg-slate-900" style={styles.safeArea}>
      {/* Header overlay */}
      <View className="absolute top-12 left-4 right-4 z-10 flex-row justify-between items-center">
        <View className="bg-slate-800/80 border border-slate-700/50 rounded-2xl px-4 py-2.5 backdrop-blur-md shadow-lg flex-row items-center">
          <View className="w-2.5 h-2.5 rounded-full bg-sky-500 mr-2 animate-pulse" />
          <Text className="text-slate-100 font-bold text-sm">
            {isTracking ? 'Active Session' : 'Ready to Track'}
          </Text>
        </View>
        
        {isTracking && (
          <AccuracyIndicator accuracy={accuracy} />
        )}
      </View>

      {/* Main Map View */}
      <View className="flex-1 rounded-3xl m-4 overflow-hidden border border-slate-800 relative">
        <RouteMap
          coordinates={routePoints}
          currentLocation={currentLocation}
          isTracking={isTracking}
          interactive={true}
        />

        {/* Live floating dashboard overlay at the bottom */}
        {isTracking && (
          <View className="absolute bottom-4 left-4 right-4 bg-slate-900/90 border border-slate-700/60 rounded-3xl p-4 backdrop-blur-md shadow-2xl flex-row justify-around items-center">
            <View className="items-center">
              <Text className="text-slate-500 text-[10px] font-semibold tracking-wider uppercase mb-0.5">
                Distance
              </Text>
              <Text className="text-slate-100 text-lg font-extrabold">
                {formatDistance(totalDistance)}
              </Text>
            </View>

            <View className="w-px h-8 bg-slate-800" />

            <View className="items-center">
              <Text className="text-slate-500 text-[10px] font-semibold tracking-wider uppercase mb-0.5">
                Duration
              </Text>
              <Text className="text-slate-100 text-lg font-extrabold">
                {formatDuration(duration)}
              </Text>
            </View>

            <View className="w-px h-8 bg-slate-800" />

            <View className="items-center">
              <Text className="text-slate-500 text-[10px] font-semibold tracking-wider uppercase mb-0.5">
                Points
              </Text>
              <Text className="text-sky-400 text-lg font-extrabold">
                {routePoints.length}
              </Text>
            </View>
          </View>
        )}

        {/* Location not active overlay */}
        {!isTracking && (
          <View className="absolute bottom-4 left-4 right-4 bg-slate-900/90 border border-slate-700/60 rounded-3xl p-5 backdrop-blur-md shadow-2xl items-center">
            <Ionicons name="navigate-circle-outline" size={32} color="#64748B" className="mb-2" />
            <Text className="text-slate-200 text-sm font-bold text-center">
              No Active Trip
            </Text>
            <Text className="text-slate-400 text-xs text-center mt-1">
              Go to the Dashboard tab and press Start to begin tracking your route.
            </Text>
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    paddingTop: Platform.OS === 'android' ? 25 : 0,
  },
});
