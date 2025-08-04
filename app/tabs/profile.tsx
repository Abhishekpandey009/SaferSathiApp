import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TextInput, FlatList, SafeAreaView } from 'react-native';
import * as Location from 'expo-location';

const dummyRides = [
  { id: '1', name: 'Rahul Sharma', destination: 'Kanpur Central', time: '8:30 AM' },
  { id: '2', name: 'Priya Verma', destination: 'IIT Kanpur', time: '9:15 AM' },
  { id: '3', name: 'Amit Singh', destination: 'Z Square Mall', time: '10:00 AM' },
];

const HomeScreen = () => {
  const [location, setLocation] = useState<string>('Fetching location...');
  const [search, setSearch] = useState('');

  useEffect(() => {
    (async () => {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setLocation('Permission denied');
        return;
      }

      let loc = await Location.getCurrentPositionAsync({});
      setLocation(`Lat: ${loc.coords.latitude.toFixed(2)}, Lon: ${loc.coords.longitude.toFixed(2)}`);
    })();
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.heading}>Welcome to SafarSathi 👋</Text>
      <Text style={styles.subHeading}>Your location: {location}</Text>

      <TextInput
        style={styles.input}
        placeholder="Search destination..."
        value={search}
        onChangeText={setSearch}
      />

      <Text style={styles.sectionTitle}>Nearby Ride Offers</Text>
      <FlatList
        data={dummyRides.filter(ride => ride.destination.toLowerCase().includes(search.toLowerCase()))}
        keyExtractor={item => item.id}
        renderItem={({ item }) => (
          <View style={styles.rideCard}>
            <Text style={styles.rideText}>{item.name} → {item.destination}</Text>
            <Text style={styles.rideTime}>Departure: {item.time}</Text>
          </View>
        )}
      />
    </SafeAreaView>
  );
};

export default HomeScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: '#fff',
  },
  heading: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  subHeading: {
    fontSize: 14,
    marginBottom: 12,
    color: 'gray',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    padding: 10,
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 10,
  },
  rideCard: {
    padding: 12,
    borderWidth: 1,
    borderColor: '#eee',
    borderRadius: 10,
    marginBottom: 10,
    backgroundColor: '#f9f9f9',
  },
  rideText: {
    fontSize: 16,
    fontWeight: '500',
  },
  rideTime: {
    fontSize: 14,
    color: '#666',
  },
});
