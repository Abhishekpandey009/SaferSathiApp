import { useRouter } from 'expo-router';
import * as React from 'react';
import { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useThemeContext } from '../../components/ThemeContext';
import { api, fetchMe } from '../../utils/api';

interface Ride {
  _id: string;
  pickup: string;
  destination: string;
  time: string;
  availableSeats: number;
  pricePerSeat: number;
  status: string;
}

export default function MyRidesScreen({ userId: propUserId }: { userId?: string }) {
  const { themeColors } = useThemeContext();
  const [rides, setRides] = useState<Ride[]>([]);
  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState<string | null>(propUserId || null);
  const router = useRouter();

  useEffect(() => {
    const fetchRides = async () => {
      try {
        let uid = userId;
        if (!uid) {
          const me = await fetchMe().catch(() => null);
          uid = me?._id || null;
          setUserId(uid);
        }
        if (!uid) throw new Error('No user id');
        const res = await api.get(`/rides/user/${uid}`);
        setRides(res);
      } catch (err) {
        setRides([]);
      }
      setLoading(false);
    };
    fetchRides();
  }, [userId]);

  if (loading) {
    return <ActivityIndicator style={{ flex: 1 }} size="large" color={themeColors.tint} />;
  }

  return (
    <View style={[styles.container, { backgroundColor: themeColors.background }]}> 
      <Text style={[styles.title, { color: themeColors.text }]}>My Rides</Text>
      <FlatList
        data={rides}
        keyExtractor={item => item._id}
        renderItem={({ item }) => (
          <TouchableOpacity style={styles.rideCard} onPress={() => router.push({ pathname: '/tabs/RideDetailsScreen', params: { id: item._id } })}>
            <Text style={{ color: themeColors.text, fontWeight: 'bold' }}>{item.pickup} → {item.destination}</Text>
            <Text style={{ color: themeColors.textSecondary }}>{new Date(item.time).toLocaleString()}</Text>
            <Text style={{ color: themeColors.textSecondary }}>Seats: {item.availableSeats} | ₹{item.pricePerSeat}/seat</Text>
            <Text style={{ color: themeColors.textSecondary }}>Status: {item.status}</Text>
          </TouchableOpacity>
        )}
        style={{ marginTop: 24 }}
        ListEmptyComponent={<Text style={{ color: themeColors.textSecondary, textAlign: 'center', marginTop: 32 }}>No rides found.</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    justifyContent: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 24,
    textAlign: 'center',
  },
  rideCard: {
    backgroundColor: 'rgba(0,0,0,0.04)',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
});
