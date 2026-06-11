import { useState, useEffect, useCallback } from 'react';
import { databaseService } from '../database/DatabaseService';
import { Trip } from '../types';

export const useTrips = (searchQuery: string = '') => {
  const [trips, setTrips] = useState<Trip[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchTrips = useCallback(async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    setError(null);

    try {
      // Fetch data using search query filter (matches start dates in string format)
      const data = await databaseService.getTrips(100, 0, searchQuery);
      setTrips(data);
    } catch (err: any) {
      console.error('Error fetching trips from database:', err);
      setError('Could not retrieve trip history.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [searchQuery]);

  const deleteTrip = async (id: string) => {
    try {
      await databaseService.deleteTrip(id);
      // Remove from state list directly for immediate UI update
      setTrips((prevTrips) => prevTrips.filter((t) => t.id !== id));
    } catch (err) {
      console.error('Failed to delete trip:', err);
      throw new Error('Failed to delete trip.');
    }
  };

  // Trigger refetch when searchQuery changes
  useEffect(() => {
    fetchTrips();
  }, [fetchTrips]);

  const onRefresh = () => {
    fetchTrips(true);
  };

  return {
    trips,
    loading,
    refreshing,
    error,
    refetch: fetchTrips,
    deleteTrip,
    onRefresh,
  };
};
