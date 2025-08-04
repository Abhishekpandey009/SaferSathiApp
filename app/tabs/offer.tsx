import { View, Text, Button } from 'react-native';
import { Link } from 'expo-router';

export default function ExploreScreen() {
  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
      <Text style={{ fontSize: 24 }}>Explore Rides</Text>
      <Text style={{ marginTop: 10 }}>See available shared rides around you.</Text>

      {/* Navigate to Details Screen */}
      <Link href="/tabs/details" asChild>
        <Button title="View Ride Details" />
      </Link>
    </View>
  );
}