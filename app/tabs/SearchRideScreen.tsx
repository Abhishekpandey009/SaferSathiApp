import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import * as React from 'react';
import { useState } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useThemeContext } from '../../components/ThemeContext';
import { api } from '../../utils/api';

interface Ride {
  _id: string;
  pickup: string;
  destination: string;
  time: string;
  availableSeats: number;
  pricePerSeat: number;
  driverAvgRating?: number | null;
  driverRatingCount?: number;
  driver?: {
    name: string;
  };
}

export default function SearchRideScreen() {
  const { themeColors } = useThemeContext();
  const router = useRouter();
  const [pickup, setPickup] = useState('');
  const [destination, setDestination] = useState('');
  const [time, setTime] = useState('');
  const [rides, setRides] = useState<Ride[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSearch = async () => {
    setLoading(true);
    try {
      setError(null);
      const query: string[] = [];
  if (pickup) query.push(`pickup=${encodeURIComponent(pickup)}`);
  if (destination) query.push(`destination=${encodeURIComponent(destination)}`);
      if (time) query.push(`time=${encodeURIComponent(time)}`);
      const url = `/rides${query.length ? '?' + query.join('&') : ''}`;
      const res = await api.get(url);
      setRides(res);
    } catch (err) {
      setRides([]);
      const msg = (err as any)?.response?.data?.error || 'Failed to search rides. Please check your connection and API base URL.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: themeColors.background }]}> 
      <Text style={[styles.title, { color: themeColors.text }]}>Find a Ride</Text>

      <View style={[styles.card, { backgroundColor: themeColors.card, borderColor: themeColors.icon }]}> 
  <Text style={[styles.label, { color: themeColors.icon }]}>Pickup</Text>
        <View style={[styles.inputRow, { borderColor: themeColors.icon, backgroundColor: themeColors.background }]}> 
          <Ionicons name="pin-outline" size={18} color={themeColors.icon} />
          <TextInput
            placeholder="Pickup area"
            placeholderTextColor={themeColors.icon}
            value={pickup}
            onChangeText={setPickup}
            style={[styles.inputFlex, { color: themeColors.text }]}
          />
        </View>

  <Text style={[styles.label, { color: themeColors.icon, marginTop: 12 }]}>Destination</Text>
        <View style={[styles.inputRow, { borderColor: themeColors.icon, backgroundColor: themeColors.background }]}> 
          <Ionicons name="flag-outline" size={18} color={themeColors.icon} />
          <TextInput
            placeholder="Destination area"
            placeholderTextColor={themeColors.icon}
            value={destination}
            onChangeText={setDestination}
            style={[styles.inputFlex, { color: themeColors.text }]}
          />
        </View>

        <Text style={[styles.label, { color: themeColors.icon, marginTop: 12 }]}>Time</Text>
        <View style={[styles.inputRow, { borderColor: themeColors.icon, backgroundColor: themeColors.background }]}> 
          <Ionicons name="time-outline" size={18} color={themeColors.icon} />
          <TextInput
            placeholder="YYYY-MM-DD HH:mm (optional)"
            placeholderTextColor={themeColors.icon}
            value={time}
            onChangeText={setTime}
            style={[styles.inputFlex, { color: themeColors.text }]}
          />
        </View>

        <TouchableOpacity
          onPress={handleSearch}
          disabled={loading}
          style={[styles.primaryButton, { backgroundColor: themeColors.tint, opacity: loading ? 0.6 : 1 }]}
        >
          {loading ? (
            <ActivityIndicator color={themeColors.background} />
          ) : (
            <>
              <Ionicons name="search-outline" size={18} color={themeColors.background} style={{ marginRight: 8 }} />
              <Text style={[styles.primaryButtonText, { color: themeColors.background }]}>Search</Text>
            </>
          )}
        </TouchableOpacity>
      </View>

      <FlatList
        data={rides}
        keyExtractor={(item) => item._id}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[styles.rideCard, { backgroundColor: themeColors.card }]}
            onPress={() => router.push({ pathname: '/tabs/RideDetailsScreen', params: { id: item._id } })}
          >
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <Text style={{ color: themeColors.text, fontWeight: '700', fontSize: 16 }}>{item.pickup} → {item.destination}</Text>
              <Text style={{ color: themeColors.textSecondary }}>₹{item.pricePerSeat}/seat</Text>
            </View>
            <View style={{ marginTop: 6 }}>
              <Text style={{ color: themeColors.textSecondary }}>{new Date(item.time).toLocaleString()}</Text>
              <Text style={{ color: themeColors.textSecondary }}>Seats: {item.availableSeats}</Text>
              <Text style={{ color: themeColors.textSecondary }}>Driver: {item.driver?.name}</Text>
              {typeof item.driverAvgRating !== 'undefined' ? (
                <Text style={{ color: themeColors.textSecondary }}>
                  Rating: {item.driverAvgRating ? item.driverAvgRating.toFixed(1) : '—'} ({item.driverRatingCount || 0})
                </Text>
              ) : null}
            </View>
          </TouchableOpacity>
        )}
        style={{ marginTop: 24 }}
        ListEmptyComponent={!loading ? (
          <View style={{ marginTop: 24 }}>
            {error ? (
              <Text style={{ color: '#b71c1c', textAlign: 'center' }}>{error}</Text>
            ) : (
              <Text style={{ color: themeColors.textSecondary, textAlign: 'center' }}>No rides found.</Text>
            )}
          </View>
        ) : null}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 16,
    textAlign: 'center',
  },
  card: {
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 6,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  inputFlex: {
    flex: 1,
    marginLeft: 8,
    fontSize: 16,
  },
  primaryButton: {
    marginTop: 16,
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  primaryButtonText: {
    fontSize: 16,
    fontWeight: '700',
  },
  rideCard: {
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.08)',
  },

});
