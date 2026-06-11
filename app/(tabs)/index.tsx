import React from 'react';
import { View, Text, ScrollView, SafeAreaView, Platform, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { useTracking } from '@/src/hooks/useTracking';
import { SpeedDial } from '@/src/components/SpeedDial';
import { StatCard } from '@/src/components/StatCard';
import { TrackingButton } from '@/src/components/TrackingButton';
import { AccuracyIndicator } from '@/src/components/AccuracyIndicator';
import { formatDistance } from '@/src/utils/formatDistance';
import { formatDuration } from '@/src/utils/formatDuration';
import { formatSpeed } from '@/src/utils/speedConverter';
import { Ionicons } from '@expo/vector-icons';

export default function DashboardScreen() {
  const {
    isTracking,
    currentLocation,
    currentSpeed,
    accuracy,
    totalDistance,
    duration,
    maxSpeed,
    routePoints,
    loading,
    startTrip,
    stopTrip,
    discardTrip,
  } = useTracking();

  const handleStartStopPress = async () => {
    if (loading) return;

    if (isTracking) {
      // Trigger stop flow
      Alert.alert(
        'Finish Trip',
        'Are you ready to stop tracking and save this trip?',
        [
          { text: 'Cancel', style: 'cancel' },
          { 
            text: 'Stop & Save', 
            style: 'default',
            onPress: async () => {
              try {
                await stopTrip();
                Alert.alert('Trip Saved', 'Your route has been successfully saved to trip history.');
              } catch (e) {
                Alert.alert('Error', 'Failed to save trip.');
              }
            } 
          },
        ]
      );
    } else {
      // Start tracking
      try {
        await startTrip();
      } catch (err: any) {
        Alert.alert('Permission Denied', err.message || 'Could not access GPS location.');
      }
    }
  };

  const handleDiscardPress = () => {
    Alert.alert(
      'Discard Session',
      'Are you sure you want to discard this trip? All recorded route points will be permanently deleted.',
      [
        { text: 'Keep Tracking', style: 'cancel' },
        { text: 'Discard', style: 'destructive', onPress: discardTrip },
      ]
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-slate-900" style={styles.safeArea}>
      <ScrollView 
        contentContainerStyle={{ flexGrow: 1, paddingBottom: 40 }}
        className="px-5"
        showsVerticalScrollIndicator={false}
      >
        {/* Header Title */}
        <View className="flex-row justify-between items-center mt-6 mb-8">
          <View>
            <Text className="text-slate-400 text-xs font-bold uppercase tracking-widest">
              Live GPS Tracking
            </Text>
            <Text className="text-slate-100 text-3xl font-extrabold tracking-tight">
              TrackSphere
            </Text>
          </View>
          
          <AccuracyIndicator accuracy={accuracy} />
        </View>

        {/* Speed Dial Visual Meter */}
        <View className="items-center mb-6">
          <SpeedDial speedMps={currentSpeed} unit="kmh" />
        </View>

        {/* Start / Stop Controls */}
        <View className="flex-row justify-center items-center mb-6 relative">
          <TrackingButton isTracking={isTracking} onPress={handleStartStopPress} />
          
          {isTracking && (
            <TouchableOpacity
              onPress={handleDiscardPress}
              className="absolute right-8 p-3 rounded-full bg-slate-800/80 border border-slate-700/60 shadow-md"
              activeOpacity={0.8}
            >
              <Ionicons name="close-circle-outline" size={24} color="#EF4444" />
            </TouchableOpacity>
          )}
        </View>

        {/* Live Coordinate Display */}
        {currentLocation && (
          <View className="bg-slate-800/40 border border-slate-700/30 rounded-2xl p-4 mb-6 backdrop-blur-md flex-row justify-between items-center">
            <View className="flex-row items-center">
              <Ionicons name="location-outline" size={18} color="#0EA5E9" className="mr-2" />
              <Text className="text-slate-300 text-xs font-semibold">
                Lat: {currentLocation.latitude.toFixed(5)}, Lon: {currentLocation.longitude.toFixed(5)}
              </Text>
            </View>
            <Text className="text-[10px] bg-slate-700/50 text-slate-400 font-bold px-2 py-0.5 rounded uppercase">
              Live Coordinates
            </Text>
          </View>
        )}

        {/* Grid Stats Panel */}
        <View className="flex-row flex-wrap justify-between">
          <StatCard
            label="Distance"
            value={formatDistance(totalDistance).split(' ')[0]}
            unit={formatDistance(totalDistance).split(' ')[1]}
            icon="navigate-outline"
            iconColor="#0EA5E9"
            delay={100}
          />
          <StatCard
            label="Duration"
            value={formatDuration(duration)}
            icon="time-outline"
            iconColor="#10B981"
            delay={200}
          />
        </View>

        <View className="flex-row flex-wrap justify-between mt-1">
          <StatCard
            label="Max Speed"
            value={formatSpeed(maxSpeed).split(' ')[0]}
            unit={formatSpeed(maxSpeed).split(' ')[1]}
            icon="speedometer-outline"
            iconColor="#F59E0B"
            delay={300}
          />
          <StatCard
            label="Route Points"
            value={String(routePoints.length)}
            icon="analytics-outline"
            iconColor="#A855F7"
            delay={400}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    paddingTop: Platform.OS === 'android' ? 25 : 0,
  },
});
