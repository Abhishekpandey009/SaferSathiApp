import { useRouter, useSegments, useRootNavigationState } from 'expo-router';
import { useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export function useProtectedRoute() {
  const segments = useSegments();
  const router = useRouter();
  const navigationState = useRootNavigationState();

  useEffect(() => {
    // Wait until the navigation state is ready before checking the auth status.
    if (!navigationState?.key) {
      return;
    }

    const inAuthGroup = segments[0] === 'auth';

    const checkAuth = async () => {
      const token = await AsyncStorage.getItem('token');

      // If the user is not signed in and is not in the auth group,
      // redirect them to the login screen.
      if (!token && !inAuthGroup) {
        router.replace('/auth/login');
      }
      // If the user is signed in and is in the auth group (e.g., login screen),
      // redirect them to the main app screen.
      else if (token && inAuthGroup) {
        router.replace('/tabs/profile');
      }
    };

    checkAuth();
  }, [navigationState?.key, segments]); // Re-run the effect when navigation state or segments change.
}