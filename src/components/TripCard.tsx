import React from 'react';
import { View, Text, TouchableOpacity, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Trip } from '../types';
import { formatDistance } from '../utils/formatDistance';
import { formatDuration } from '../utils/formatDuration';
import { formatSpeed } from '../utils/speedConverter';

interface TripCardProps {
  trip: Trip;
  onPress: () => void;
  onDelete: () => void;
}

export const TripCard: React.FC<TripCardProps> = ({ trip, onPress, onDelete }) => {
  const dateLabel = new Date(trip.startTime).toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  const timeLabel = new Date(trip.startTime).toLocaleTimeString(undefined, {
    hour: '2-digit',
    minute: '2-digit',
  });

  const handleDeletePress = () => {
    Alert.alert(
      'Delete Trip',
      'Are you sure you want to permanently delete this route history?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: onDelete },
      ]
    );
  };

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.85}
      className="bg-slate-800/80 border border-slate-700/50 rounded-2xl p-4 mb-4 backdrop-blur-md"
    >
      {/* Top Section: Date & Delete */}
      <View className="flex-row justify-between items-center mb-3 pb-2 border-b border-slate-700/40">
        <View className="flex-row items-center">
          <Ionicons name="calendar-outline" size={16} color="#0EA5E9" className="mr-2" />
          <Text className="text-slate-100 font-bold text-sm">
            {dateLabel} <Text className="text-slate-400 font-medium text-xs">at {timeLabel}</Text>
          </Text>
        </View>
        <TouchableOpacity
          onPress={handleDeletePress}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          className="p-1 rounded-full hover:bg-slate-700/50"
        >
          <Ionicons name="trash-outline" size={18} color="#EF4444" />
        </TouchableOpacity>
      </View>

      {/* Grid of stats */}
      <View className="flex-row justify-between">
        <View className="items-start flex-1">
          <Text className="text-slate-500 text-[10px] font-semibold tracking-wider uppercase mb-1">
            Distance
          </Text>
          <Text className="text-slate-100 font-bold text-base">
            {formatDistance(trip.totalDistance)}
          </Text>
        </View>

        <View className="items-center flex-1">
          <Text className="text-slate-500 text-[10px] font-semibold tracking-wider uppercase mb-1">
            Duration
          </Text>
          <Text className="text-slate-100 font-bold text-base">
            {formatDuration(trip.duration)}
          </Text>
        </View>

        <View className="items-end flex-1">
          <Text className="text-slate-500 text-[10px] font-semibold tracking-wider uppercase mb-1">
            Avg Speed
          </Text>
          <Text className="text-emerald-400 font-bold text-base">
            {formatSpeed(trip.avgSpeed)}
          </Text>
        </View>
      </View>
      
      {/* Bottom Info: Point Count & Details Indicator */}
      <View className="flex-row justify-between items-center mt-3 pt-2 border-t border-slate-700/20">
        <Text className="text-slate-500 text-[10px] font-medium">
          {trip.pointCount} route points recorded
        </Text>
        <View className="flex-row items-center">
          <Text className="text-sky-400 text-xs font-semibold mr-1">View Route</Text>
          <Ionicons name="chevron-forward" size={14} color="#0EA5E9" />
        </View>
      </View>
    </TouchableOpacity>
  );
};
