import { Slot, useRootNavigationState } from 'expo-router';
import { useProtectedRoute } from '../hooks/useProtectedRoute';
import { ActivityIndicator, View } from 'react-native';

export default function RootLayout() {
  const navigationState = useRootNavigationState();
  useProtectedRoute();

  // Show a loading indicator while the navigation state is not ready.
  // This prevents the "stuck on loading" issue.
  if (!navigationState?.key) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#0000ff" />
      </View>
    );
  }

  return <Slot />;
}