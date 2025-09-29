import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import * as React from 'react';
import { useState } from 'react';
import { ActivityIndicator, Alert, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useThemeContext } from '../../components/ThemeContext';
import { api } from '../../utils/api';

export default function CreateRideScreen() {
  const { themeColors } = useThemeContext();
  const router = useRouter();
  const [pickup, setPickup] = useState('');
  const [destination, setDestination] = useState('');
  const [time, setTime] = useState('');
  const [availableSeats, setAvailableSeats] = useState('');
  const [pricePerSeat, setPricePerSeat] = useState('');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<{ [k: string]: string }>({});

  const handleCreateRide = async () => {
    // Basic client-side validation
    const newErrors: { [k: string]: string } = {};
    if (!pickup.trim()) newErrors.pickup = 'Pickup is required';
    if (!destination.trim()) newErrors.destination = 'Destination is required';
    if (!time.trim()) newErrors.time = 'Time is required (YYYY-MM-DD HH:mm)';
    const seatsNum = Number(availableSeats);
    if (!availableSeats || Number.isNaN(seatsNum) || seatsNum <= 0) newErrors.availableSeats = 'Enter valid seats (> 0)';
    const priceNum = Number(pricePerSeat);
    if (!pricePerSeat || Number.isNaN(priceNum) || priceNum < 0) newErrors.pricePerSeat = 'Enter valid price (>= 0)';
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    setLoading(true);
    try {
      const res = await api.post('/rides', {
        pickup,
        destination,
        time,
        availableSeats: Number(availableSeats),
        pricePerSeat: Number(pricePerSeat),
      });
      Alert.alert('Ride Created', 'Your ride has been posted!');
      // Navigate to the newly created ride details for easy management
      if (res && res._id) {
        router.push({ pathname: '/tabs/RideDetailsScreen', params: { id: res._id } });
      }
    } catch (err) {
      const errorMessage =
        (err as any)?.response?.data?.error || 'Failed to create ride';
      Alert.alert('Error', errorMessage);
    }
    setLoading(false);
  };

  return (
    <View style={[styles.container, { backgroundColor: themeColors.background }]}> 
      <Text style={[styles.title, { color: themeColors.text }]}>Offer a Ride</Text>
      <View style={[styles.card, { backgroundColor: themeColors.card, borderColor: themeColors.icon }]}> 
        {/* Pickup */}
        <Text style={[styles.label, { color: themeColors.icon }]}>Pickup</Text>
        <View style={[styles.inputRow, { borderColor: themeColors.icon, backgroundColor: themeColors.background }]}> 
          <Ionicons name="pin-outline" size={18} color={themeColors.icon} />
          <TextInput
            placeholder="Enter pickup location"
            placeholderTextColor={themeColors.icon}
            value={pickup}
            onChangeText={setPickup}
            style={[styles.inputFlex, { color: themeColors.text }]}
          />
        </View>
        {errors.pickup ? <Text style={styles.errorText}>{errors.pickup}</Text> : null}

        {/* Destination */}
        <Text style={[styles.label, { color: themeColors.icon, marginTop: 12 }]}>Destination</Text>
        <View style={[styles.inputRow, { borderColor: themeColors.icon, backgroundColor: themeColors.background }]}> 
          <Ionicons name="flag-outline" size={18} color={themeColors.icon} />
          <TextInput
            placeholder="Enter destination"
            placeholderTextColor={themeColors.icon}
            value={destination}
            onChangeText={setDestination}
            style={[styles.inputFlex, { color: themeColors.text }]}
          />
        </View>
        {errors.destination ? <Text style={styles.errorText}>{errors.destination}</Text> : null}

        {/* Time */}
        <Text style={[styles.label, { color: themeColors.icon, marginTop: 12 }]}>Time</Text>
        <View style={[styles.inputRow, { borderColor: themeColors.icon, backgroundColor: themeColors.background }]}> 
          <Ionicons name="time-outline" size={18} color={themeColors.icon} />
          <TextInput
            placeholder="YYYY-MM-DD HH:mm"
            placeholderTextColor={themeColors.icon}
            value={time}
            onChangeText={setTime}
            style={[styles.inputFlex, { color: themeColors.text }]}
          />
        </View>
        {errors.time ? <Text style={styles.errorText}>{errors.time}</Text> : null}

        {/* Seats and Price */}
        <View style={{ flexDirection: 'row', gap: 12, marginTop: 12 }}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.label, { color: themeColors.icon }]}>Seats</Text>
            <View style={[styles.inputRow, { borderColor: themeColors.icon, backgroundColor: themeColors.background }]}> 
              <Ionicons name="people-outline" size={18} color={themeColors.icon} />
              <TextInput
                placeholder="e.g., 3"
                placeholderTextColor={themeColors.icon}
                value={availableSeats}
                onChangeText={setAvailableSeats}
                keyboardType="number-pad"
                style={[styles.inputFlex, { color: themeColors.text }]}
              />
            </View>
            {errors.availableSeats ? <Text style={styles.errorText}>{errors.availableSeats}</Text> : null}
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.label, { color: themeColors.icon }]}>Price/Seat</Text>
            <View style={[styles.inputRow, { borderColor: themeColors.icon, backgroundColor: themeColors.background }]}> 
              <Ionicons name="cash-outline" size={18} color={themeColors.icon} />
              <TextInput
                placeholder="e.g., 50"
                placeholderTextColor={themeColors.icon}
                value={pricePerSeat}
                onChangeText={setPricePerSeat}
                keyboardType="decimal-pad"
                style={[styles.inputFlex, { color: themeColors.text }]}
              />
            </View>
            {errors.pricePerSeat ? <Text style={styles.errorText}>{errors.pricePerSeat}</Text> : null}
          </View>
        </View>

        <TouchableOpacity
          onPress={handleCreateRide}
          disabled={loading}
          style={[styles.primaryButton, { backgroundColor: themeColors.tint, opacity: loading ? 0.6 : 1 }]}
        >
          {loading ? (
            <ActivityIndicator color={themeColors.background} />
          ) : (
            <>
              <Ionicons name="car-outline" size={18} color={themeColors.background} style={{ marginRight: 8 }} />
              <Text style={[styles.primaryButtonText, { color: themeColors.background }]}>Post Ride</Text>
            </>
          )}
        </TouchableOpacity>
      </View>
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
  errorText: {
    color: '#F44336',
    fontSize: 12,
    marginTop: 4,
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
});
