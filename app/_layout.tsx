// app/_layout.tsx
import { Slot, useRouter, useSegments } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, View, Text } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function RootLayout() {
  const router = useRouter();
  const segments = useSegments();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      console.log('Segments:', segments);
      if (segments[0] === undefined) return; // Wait until segments are available

      console.log('Checking token...');
      try {
        const token = await AsyncStorage.getItem('token');
        console.log('Token:', token);

        const inAuthGroup = segments[0] === 'auth';

        if (!token && !inAuthGroup) {
          console.log('No token found, redirecting...');
          router.replace('/auth/login');
        } else if (token && inAuthGroup) {
          console.log('Token found but in auth, redirecting to home...');
          router.replace('/tabs');
        } else {
          console.log('Token state and route OK.');
        }
      } catch (error) {
        console.error('AsyncStorage error:', error);
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, [segments]);

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text>Loading...</Text>
      </View>
    );
  }

  return <Slot />;
}
