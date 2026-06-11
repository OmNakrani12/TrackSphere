import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
  Platform,
  Dimensions,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { databaseService } from '@/src/database/DatabaseService';
import { RouteMap } from '@/src/components/RouteMap';
import { Trip, RoutePoint } from '@/src/types';
import { formatDistance } from '@/src/utils/formatDistance';
import { formatDuration } from '@/src/utils/formatDuration';
import { formatSpeed } from '@/src/utils/speedConverter';
import { Ionicons } from '@expo/vector-icons';
import { StatCard } from '@/src/components/StatCard';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

export default function TripDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();

  const [trip, setTrip] = useState<Trip | null>(null);
  const [points, setPoints] = useState<RoutePoint[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadTripDetails() {
      if (!id) return;
      try {
        setLoading(true);
        const tripData = await databaseService.getTripById(id);
        const pointsData = await databaseService.getRoutePoints(id);

        if (tripData) {
          setTrip(tripData);
          setPoints(pointsData);
        } else {
          setError('Trip details not found.');
        }
      } catch (err) {
        console.error('Failed to load trip details:', err);
        setError('Failed to fetch details from local database.');
      } finally {
        setLoading(false);
      }
    }

    loadTripDetails();
  }, [id]);

  if (loading) {
    return (
      <SafeAreaView className="flex-1 bg-slate-900 justify-center items-center">
        <ActivityIndicator size="large" color="#0EA5E9" />
        <Text className="text-slate-400 font-semibold mt-4">Loading Route History...</Text>
      </SafeAreaView>
    );
  }

  if (error || !trip) {
    return (
      <SafeAreaView className="flex-1 bg-slate-900 justify-center items-center p-6">
        <Ionicons name="alert-circle-outline" size={48} color="#EF4444" className="mb-4" />
        <Text className="text-slate-200 text-lg font-bold text-center mb-2">Error</Text>
        <Text className="text-slate-400 text-sm text-center mb-6">{error || 'Something went wrong.'}</Text>
        <TouchableOpacity
          onPress={() => router.back()}
          className="bg-slate-800 border border-slate-700 rounded-xl px-5 py-2.5"
        >
          <Text className="text-slate-200 font-bold">Go Back</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  const startDateLabel = new Date(trip.startTime).toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  const startTimeLabel = new Date(trip.startTime).toLocaleTimeString(undefined, {
    hour: '2-digit',
    minute: '2-digit',
  });

  const endTimeLabel = trip.endTime
    ? new Date(trip.endTime).toLocaleTimeString(undefined, {
        hour: '2-digit',
        minute: '2-digit',
      })
    : '--';

  return (
    <SafeAreaView className="flex-1 bg-slate-900" style={styles.safeArea}>
      {/* Custom Navigation Header */}
      <View className="flex-row items-center justify-between px-5 py-4 border-b border-slate-800">
        <TouchableOpacity
          onPress={() => router.back()}
          className="p-2 rounded-xl bg-slate-800 border border-slate-700/50"
        >
          <Ionicons name="arrow-back" size={20} color="#F1F5F9" />
        </TouchableOpacity>
        <Text className="text-slate-200 text-base font-extrabold">Trip Details</Text>
        <View className="w-10" />
      </View>

      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        {/* Map Container */}
        <View style={styles.mapContainer} className="m-4 overflow-hidden border border-slate-800">
          <RouteMap
            coordinates={points}
            isTracking={false}
            interactive={true}
          />
        </View>

        {/* Info & Stats Section */}
        <View className="px-5 pb-10">
          {/* Trip Header Date and Times */}
          <View className="bg-slate-800/40 border border-slate-700/30 rounded-3xl p-5 mb-6 backdrop-blur-md">
            <Text className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-2">
              Route Recorded On
            </Text>
            <Text className="text-slate-100 text-xl font-extrabold tracking-tight mb-4">
              {startDateLabel}
            </Text>
            
            <View className="flex-row justify-between items-center bg-slate-900/40 border border-slate-800 rounded-xl p-3.5">
              <View>
                <Text className="text-slate-500 text-[10px] font-semibold uppercase mb-0.5">Start Time</Text>
                <Text className="text-slate-200 font-bold text-sm">{startTimeLabel}</Text>
              </View>
              <Ionicons name="arrow-forward-outline" size={16} color="#64748B" />
              <View className="items-end">
                <Text className="text-slate-500 text-[10px] font-semibold uppercase mb-0.5">End Time</Text>
                <Text className="text-slate-200 font-bold text-sm">{endTimeLabel}</Text>
              </View>
            </View>
          </View>

          {/* Quick Metrics Grid */}
          <Text className="text-slate-300 text-xs font-bold uppercase tracking-widest mb-3 pl-1">
            Performance Stats
          </Text>

          <View className="flex-row justify-between mb-3">
            <StatCard
              label="Distance"
              value={formatDistance(trip.totalDistance).split(' ')[0]}
              unit={formatDistance(trip.totalDistance).split(' ')[1]}
              icon="navigate-outline"
              iconColor="#0EA5E9"
              delay={50}
            />
            <StatCard
              label="Duration"
              value={formatDuration(trip.duration)}
              icon="time-outline"
              iconColor="#10B981"
              delay={100}
            />
          </View>

          <View className="flex-row justify-between mb-3">
            <StatCard
              label="Avg Speed"
              value={formatSpeed(trip.avgSpeed).split(' ')[0]}
              unit={formatSpeed(trip.avgSpeed).split(' ')[1]}
              icon="speedometer-outline"
              iconColor="#A855F7"
              delay={150}
            />
            <StatCard
              label="Max Speed"
              value={formatSpeed(trip.maxSpeed).split(' ')[0]}
              unit={formatSpeed(trip.maxSpeed).split(' ')[1]}
              icon="flame-outline"
              iconColor="#EF4444"
              delay={200}
            />
          </View>

          {/* Data Points Timeline Info */}
          <View className="bg-slate-800/40 border border-slate-700/30 rounded-3xl p-5 mb-6 backdrop-blur-md">
            <Text className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-3">
              Route Points Logged
            </Text>
            <View className="flex-row items-center">
              <Ionicons name="git-commit-outline" size={20} color="#F59E0B" className="mr-3" />
              <View>
                <Text className="text-slate-200 font-bold text-sm">
                  {trip.pointCount} GPS Points recorded
                </Text>
                <Text className="text-slate-400 text-xs mt-0.5">
                  Sampled at 6s/5m interval threshold
                </Text>
              </View>
            </View>
          </View>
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
  mapContainer: {
    height: SCREEN_HEIGHT * 0.35,
    borderRadius: 24,
  },
});
