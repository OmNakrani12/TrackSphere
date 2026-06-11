import React, { useState } from 'react';
import {
  View,
  Text,
  SafeAreaView,
  FlatList,
  TextInput,
  RefreshControl,
  ActivityIndicator,
  StyleSheet,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useTrips } from '@/src/hooks/useTrips';
import { TripCard } from '@/src/components/TripCard';
import { EmptyState } from '@/src/components/EmptyState';
import { Ionicons } from '@expo/vector-icons';

export default function HistoryScreen() {
  const [search, setSearch] = useState('');
  const router = useRouter();
  const { trips, loading, refreshing, error, deleteTrip, onRefresh } = useTrips(search);

  const handleTripPress = (tripId: string) => {
    // Navigate to Trip Details screen
    router.push({
      pathname: '/trip/[id]',
      params: { id: tripId },
    });
  };

  const handleTripDelete = async (tripId: string) => {
    try {
      await deleteTrip(tripId);
    } catch (err) {
      console.error('Failed to delete:', err);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-slate-900" style={styles.safeArea}>
      <View className="flex-1 px-5 pt-6">
        {/* Header */}
        <View className="mb-6">
          <Text className="text-slate-400 text-xs font-bold uppercase tracking-widest">
            Recorded History
          </Text>
          <Text className="text-slate-100 text-3xl font-extrabold tracking-tight">
            Trip History
          </Text>
        </View>

        {/* Search Bar */}
        <View className="flex-row items-center bg-slate-800/80 border border-slate-700/50 rounded-2xl px-4 py-2.5 mb-6 backdrop-blur-md">
          <Ionicons name="search-outline" size={18} color="#94A3B8" className="mr-2.5" />
          <TextInput
            placeholder="Search dates..."
            placeholderTextColor="#64748B"
            value={search}
            onChangeText={setSearch}
            className="flex-1 text-slate-100 text-sm font-semibold h-5 p-0"
            style={{ outlineStyle: 'none' } as any}
          />
          {search.length > 0 && (
            <TouchableOpacity onPress={() => setSearch('')}>
              <Ionicons name="close-circle" size={16} color="#64748B" />
            </TouchableOpacity>
          )}
        </View>

        {/* Main List */}
        {loading && trips.length === 0 ? (
          <View className="flex-1 justify-center items-center">
            <ActivityIndicator size="large" color="#0EA5E9" />
          </View>
        ) : (
          <FlatList
            data={trips}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <TripCard
                trip={item}
                onPress={() => handleTripPress(item.id)}
                onDelete={() => handleTripDelete(item.id)}
              />
            )}
            contentContainerStyle={{ paddingBottom: 40 }}
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                tintColor="#0EA5E9"
                colors={['#0EA5E9']}
              />
            }
            ListEmptyComponent={
              <EmptyState
                title={search ? 'No Matching Trips' : 'No Trips Recorded'}
                description={
                  search
                    ? 'Try adjusting your search keywords to find matching dates.'
                    : 'Get started by tracking your first outdoor session from the dashboard!'
                }
              />
            }
          />
        )}
      </View>
    </SafeAreaView>
  );
}

// Inline helper for search clear button touchable
import { TouchableOpacity } from 'react-native';

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    paddingTop: Platform.OS === 'android' ? 25 : 0,
  },
});
