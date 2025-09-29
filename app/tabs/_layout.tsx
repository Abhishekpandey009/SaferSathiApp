import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import { Colors } from '../../constants/Colors';
import { useColorScheme } from '../../hooks/useColorScheme';

export default function TabLayout() {
	const colorScheme = useColorScheme();
	const themeColors = Colors[colorScheme || 'light'];
	return (
		<Tabs
			screenOptions={{
				headerShown: false,
				tabBarStyle: {
					backgroundColor: themeColors.card,
					borderTopColor: themeColors.icon,
				},
				tabBarActiveTintColor: themeColors.tint,
				tabBarInactiveTintColor: themeColors.icon,
				tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
			}}
		>
			{/* 4 primary tabs only */}
			<Tabs.Screen
				name="index"
				options={{
					title: 'Home',
					tabBarIcon: ({ color, focused }: { color: string; focused: boolean }) => (
						<Ionicons name={focused ? 'home' : 'home-outline'} size={24} color={color} />
					),
				}}
			/>
			<Tabs.Screen
				name="find"
				options={{
					title: 'Contacts',
					tabBarIcon: ({ color, focused }: { color: string; focused: boolean }) => (
						<Ionicons name={focused ? 'people' : 'people-outline'} size={24} color={color} />
					),
				}}
			/>
			<Tabs.Screen
				name="offer"
				options={{
					title: 'Safe Routes',
					tabBarIcon: ({ color, focused }: { color: string; focused: boolean }) => (
						<Ionicons name={focused ? 'navigate' : 'navigate-outline'} size={24} color={color} />
					),
				}}
			/>
			<Tabs.Screen
				name="profile"
				options={{
					title: 'Profile',
					tabBarIcon: ({ color, focused }: { color: string; focused: boolean }) => (
						<Ionicons name={focused ? 'person' : 'person-outline'} size={24} color={color} />
					),
				}}
			/>

			{/* Hide non-primary screens from the tab bar */}
			<Tabs.Screen name="CreateRideScreen" options={{ href: null }} />
			<Tabs.Screen name="SearchRideScreen" options={{ href: null }} />
			<Tabs.Screen name="MyRidesScreen" options={{ href: null }} />
			<Tabs.Screen name="RideDetailsScreen" options={{ href: null }} />
		</Tabs>
	);
}
