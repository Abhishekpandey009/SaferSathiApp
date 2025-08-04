import { View, Text, Button } from 'react-native';
import { useRouter } from 'expo-router';

export default function DetailsScreen() {
  const router = useRouter();

  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
      <Text style={{ fontSize: 24 }}>Ride Details</Text>
      <Text style={{ marginVertical: 10 }}>Pickup: IIT Kanpur</Text>
      <Text>Drop: Z Square Mall</Text>
      <Text>Driver: Rahul Sharma</Text>
      <Text>Fare: ₹75</Text>

      {/* Go Back */}
      <Button title="Back to Explore" onPress={() => router.back()} />
    </View>
  );
}