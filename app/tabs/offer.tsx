import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, Linking, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import SafetyService from '../../utils/safetyService';
import { Colors } from '../../constants/Colors';
import { useColorScheme } from '../../hooks/useColorScheme';

interface Route {
  id: string;
  from: string;
  to: string;
  distance: string;
  duration: string;
  safetyScore: number;
  features: string[];
}

export default function SafeRoutes() {
  const [fromLocation, setFromLocation] = useState('');
  const [showLocationDropdown, setShowLocationDropdown] = useState(false);
  const allRecommendations = ["Home", "Work", "Central Park", "Airport", "Mall Road", "Railway Station", "Hospital", "School", "Office", "Cafe"];
  const [locationRecommendations, setLocationRecommendations] = useState<string[]>(allRecommendations);
  const [showToDropdown, setShowToDropdown] = useState(false);
  const [toRecommendations, setToRecommendations] = useState<string[]>(allRecommendations);
  const handleToFocus = () => {
    setShowToDropdown(true);
    setToRecommendations(allRecommendations);
  };

  const handleToChange = (text: string) => {
    setToLocation(text);
    if (text.length === 0) {
      setToRecommendations(allRecommendations);
    } else {
      setToRecommendations(
        allRecommendations.filter(rec => rec.toLowerCase().includes(text.toLowerCase()))
      );
    }
    setShowToDropdown(true);
  };

  const handleToSelect = (option: string) => {
    setToLocation(option);
    setShowToDropdown(false);
  };
  const handleLocationFocus = () => {
    setShowLocationDropdown(true);
    setLocationRecommendations(allRecommendations);
  };

  const handleLocationChange = (text: string) => {
    setFromLocation(text);
    if (text.length === 0) {
      setLocationRecommendations(allRecommendations);
    } else {
      setLocationRecommendations(
        allRecommendations.filter(rec => rec.toLowerCase().includes(text.toLowerCase()))
      );
    }
    setShowLocationDropdown(true);
  };

  const handleLocationSelect = async (option: string) => {
    if (option === 'Use Current Location') {
      await handleUseCurrentLocation();
    } else {
      setFromLocation(option);
    }
    setShowLocationDropdown(false);
  };
  const [currentLocation, setCurrentLocation] = useState<string>('');
  const handleUseCurrentLocation = async () => {
    try {
      const loc = await safetyService.getCurrentLocation();
      setFromLocation(loc.address || `${loc.latitude}, ${loc.longitude}`);
      setCurrentLocation(loc.address || `${loc.latitude}, ${loc.longitude}`);
      Alert.alert('Current Location Used', `From location set to: ${loc.address || `${loc.latitude}, ${loc.longitude}`}`);
    } catch (error) {
      Alert.alert('Error', 'Unable to fetch current location. Please check permissions.');
    }
  };
  const [toLocation, setToLocation] = useState('');
  const [routes, setRoutes] = useState<Route[]>([]);
  const [selectedRoute, setSelectedRoute] = useState<Route | null>(null);
  const [showMapModal, setShowMapModal] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [isLocationSharing, setIsLocationSharing] = useState(false);
  const router = useRouter();
  const safetyService = SafetyService.getInstance();

  const toggleLocationSharing = async () => {
    try {
      if (isLocationSharing) {
        await safetyService.stopLocationSharing();
        setIsLocationSharing(false);
        Alert.alert('Location Sharing Stopped', 'Your location is no longer being shared.');
      } else {
        const success = await safetyService.startLocationSharing();
        if (success) {
          setIsLocationSharing(true);
          Alert.alert('Location Sharing Started', 'Your location is now being shared with trusted contacts.');
        } else {
          Alert.alert('Permission Required', 'Location permission is required for this feature.');
        }
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to toggle location sharing.');
    }
  };

  const handleEmergencyServices = () => {
    Alert.alert(
      'Emergency Services',
      'Choose a number to dial:',
      [
        { text: 'General (112)', onPress: () => Linking.openURL('tel:112') },
        { text: 'Police (100)', onPress: () => Linking.openURL('tel:100') },
        { text: 'Fire (101)', onPress: () => Linking.openURL('tel:101') },
        { text: 'Ambulance (102)', onPress: () => Linking.openURL('tel:102') },
        { text: 'Cancel', style: 'cancel' },
      ]
    );
  };

  const searchRoutes = () => {
    if (!fromLocation || !toLocation) {
      Alert.alert('Error', 'Please enter both source and destination');
      return;
    }

    setIsSearching(true);
    
    // Simulate API call
    setTimeout(() => {
      const mockRoutes: Route[] = [
        {
          id: '1',
          from: fromLocation,
          to: toLocation,
          distance: '8.2 km',
          duration: '22 mins',
          safetyScore: 95,
          features: ['Well-lit streets', 'CCTV coverage', 'Police stations nearby']
        },
        {
          id: '2',
          from: fromLocation,
          to: toLocation,
          distance: '7.8 km',
          duration: '18 mins',
          safetyScore: 78,
          features: ['Main roads', 'Good traffic', 'Some dark areas']
        },
        {
          id: '3',
          from: fromLocation,
          to: toLocation,
          distance: '9.1 km',
          duration: '25 mins',
          safetyScore: 88,
          features: ['Highway route', 'Emergency services', 'Well-maintained']
        }
      ];
      
      setRoutes(mockRoutes.sort((a, b) => b.safetyScore - a.safetyScore));
      setIsSearching(false);
    }, 2000);
  };

  const selectRoute = (route: Route) => {
  setSelectedRoute(route);
  setShowMapModal(true);
  };

  const startSafeJourney = (route: Route) => {
    Alert.alert(
      'Safe Journey Started',
      'Your location is now being shared with your trusted contacts. Have a safe trip! 🛡️'
    );
  };

  const getSafetyColor = (score: number) => {
    if (score >= 90) return '#4CAF50';
    if (score >= 70) return '#FF9800';
    return '#F44336';
  };

  const getSafetyLabel = (score: number) => {
    if (score >= 90) return 'Very Safe';
    if (score >= 70) return 'Moderately Safe';
    return 'Use Caution';
  };

  const colorScheme = useColorScheme();
  const themeColors = colorScheme === 'dark' ? Colors.dark : Colors.light;

  return (
    <ScrollView style={[styles.container, { backgroundColor: themeColors.background }]}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={[styles.headerTitle, { color: "white" }]}>Safe Routes</Text>
        <Text style={[styles.headerSubtitle, { color: "white" }]}>Find the safest path to your destination</Text>
      </View>

      {/* Search Section */}
      <View style={[styles.searchSection, { backgroundColor: themeColors.card }]}>
        <View style={styles.inputContainer}>
          <Ionicons name="location-outline" size={20} color="#666" style={styles.inputIcon} />
          <TextInput
            style={[styles.input, { color: themeColors.text }]}
            placeholder="From (Current location)"
            value={fromLocation}
            onChangeText={handleLocationChange}
            onFocus={handleLocationFocus}
            placeholderTextColor={themeColors.text}
          />
        </View>
        {showLocationDropdown && (
          <View style={styles.dropdownFullScreen} pointerEvents="box-none">
            <TouchableOpacity style={styles.dropdownBackdrop} activeOpacity={1} onPress={() => setShowLocationDropdown(false)} />
            <View style={styles.dropdownContainerAbsolute}>
              <TouchableOpacity style={styles.dropdownItem} onPress={() => handleLocationSelect('Use Current Location')}>
                <Text style={styles.dropdownText}>Use Current Location</Text>
              </TouchableOpacity>
              <ScrollView style={styles.dropdownScroll}>
                {locationRecommendations.map((rec, idx) => (
                  <TouchableOpacity key={idx} style={styles.dropdownItem} onPress={() => handleLocationSelect(rec)}>
                    <Text style={styles.dropdownText}>{rec}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          </View>
        )}
        
        <View style={styles.inputContainer}>
          <Ionicons name="flag-outline" size={20} color="#666" style={styles.inputIcon} />
          <TextInput
            style={styles.input}
            placeholder="To (Destination)"
            value={toLocation}
            onChangeText={handleToChange}
            onFocus={handleToFocus}
            placeholderTextColor={themeColors.text}
          />
        </View>
        {showToDropdown && (
          <View style={styles.dropdownFullScreen} pointerEvents="box-none">
            <TouchableOpacity style={styles.dropdownBackdrop} activeOpacity={1} onPress={() => setShowToDropdown(false)} />
            <View style={styles.dropdownContainerAbsolute}>
              <ScrollView style={styles.dropdownScroll}>
                {toRecommendations.map((rec, idx) => (
                  <TouchableOpacity key={idx} style={styles.dropdownItem} onPress={() => handleToSelect(rec)}>
                    <Text style={styles.dropdownText}>{rec}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          </View>
        )}

        <TouchableOpacity 
          style={[styles.searchButton, isSearching && styles.searchButtonDisabled]} 
          onPress={searchRoutes}
          disabled={isSearching}
        >
          <Ionicons name="search" size={20} color="white" />
          <Text style={styles.searchButtonText}>
            {isSearching ? 'Finding Safe Routes...' : 'Find Safe Routes'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Quick Actions */}
      <View style={styles.quickActions}>
        <Text style={[styles.sectionTitle, { color: themeColors.text }]}>Quick Actions</Text>
        {/* Share Live Location */}
        <TouchableOpacity style={[styles.quickActionButton, { backgroundColor: themeColors.card }]} onPress={toggleLocationSharing}>
          <Ionicons name={isLocationSharing ? "location" : "location-outline"} size={24} color="#2196F3" />
          <View style={styles.quickActionText}>
            <Text style={[styles.quickActionTitle, { color: themeColors.text }]}>{isLocationSharing ? 'Stop Location Sharing' : 'Share Live Location'}</Text>
            <Text style={[styles.quickActionSubtitle, { color: themeColors.text }]}>{isLocationSharing ? 'Currently sharing with contacts' : 'Share with trusted contacts'}</Text>
          </View>
        </TouchableOpacity>

        {/* Safety Check-in */}
        <TouchableOpacity style={[styles.quickActionButton, { backgroundColor: themeColors.card }]} onPress={() => router.navigate('/tabs/profile')}>
          <Ionicons name="shield-checkmark" size={24} color="#4CAF50" />
          <View style={styles.quickActionText}>
            <Text style={[styles.quickActionTitle, { color: themeColors.text }]}>Safety Check-in</Text>
            <Text style={[styles.quickActionSubtitle, { color: themeColors.text }]}>Schedule automatic check-ins</Text>
          </View>
        </TouchableOpacity>

        {/* Emergency Services */}
        <TouchableOpacity style={[styles.quickActionButton, { backgroundColor: themeColors.card }]} onPress={handleEmergencyServices}>
          <Ionicons name="call" size={24} color="#F44336" />
          <View style={styles.quickActionText}>
            <Text style={[styles.quickActionTitle, { color: themeColors.text }]}>Emergency Services</Text>
            <Text style={[styles.quickActionSubtitle, { color: themeColors.text }]}>Quick dial emergency numbers</Text>
          </View>
        </TouchableOpacity>
      </View>

      {/* Routes Results */}
      {routes.length > 0 && !selectedRoute && (
        <View style={styles.routesSection}>
          <Text style={styles.sectionTitle}>Recommended Routes</Text>
          {routes.map((route, index) => (
            <TouchableOpacity 
              key={route.id} 
              style={styles.routeCard}
              onPress={() => selectRoute(route)}
            >
              <View style={styles.routeHeader}>
                <View style={styles.routeInfo}>
                  <Text style={styles.routeTitle}>Route {index + 1}</Text>
                  <Text style={styles.routeDetails}>{route.distance} • {route.duration}</Text>
                </View>
                <View style={[styles.safetyBadge, { backgroundColor: getSafetyColor(route.safetyScore) }]}>
                  <Text style={styles.safetyScore}>{route.safetyScore}%</Text>
                  <Text style={styles.safetyLabel}>{getSafetyLabel(route.safetyScore)}</Text>
                </View>
              </View>
              <View style={styles.routeFeatures}>
                {route.features.map((feature, idx) => (
                  <View key={idx} style={styles.featureTag}>
                    <Ionicons name="checkmark-circle" size={14} color="#4CAF50" />
                    <Text style={styles.featureText}>{feature}</Text>
                  </View>
                ))}
              </View>
              <View style={styles.selectButton}>
                <Text style={styles.selectButtonText}>Select This Route</Text>
                <Ionicons name="arrow-forward" size={16} color="#2196F3" />
              </View>
            </TouchableOpacity>
          ))}
        </View>
      )}
      {/* Show selected route and map modal */}
      {selectedRoute && (
        <View style={styles.routesSection}>
          <Text style={styles.sectionTitle}>Selected Route</Text>
          <View style={styles.routeCard}>
            <View style={styles.routeHeader}>
              <View style={styles.routeInfo}>
                <Text style={styles.routeTitle}>Safest Route</Text>
                <Text style={styles.routeDetails}>{selectedRoute.distance} • {selectedRoute.duration}</Text>
              </View>
              <View style={[styles.safetyBadge, { backgroundColor: getSafetyColor(selectedRoute.safetyScore) }]}>
                <Text style={styles.safetyScore}>{selectedRoute.safetyScore}%</Text>
                <Text style={styles.safetyLabel}>{getSafetyLabel(selectedRoute.safetyScore)}</Text>
              </View>
            </View>
            <View style={styles.routeFeatures}>
              {selectedRoute.features.map((feature, idx) => (
                <View key={idx} style={styles.featureTag}>
                  <Ionicons name="checkmark-circle" size={14} color="#4CAF50" />
                  <Text style={styles.featureText}>{feature}</Text>
                </View>
              ))}
            </View>
            <View style={styles.selectButton}>
              <Text style={styles.selectButtonText}>Open Map</Text>
              <Ionicons name="map" size={16} color="#2196F3" />
            </View>
          </View>
        </View>
      )}
      {/* Map Modal */}
      {showMapModal && selectedRoute && (
        <View style={styles.mapModalBackdrop}>
          <View style={styles.mapModalContainer}>
            <Text style={{ fontWeight: 'bold', fontSize: 18, marginBottom: 10 }}>Route Map</Text>
            {/* Replace below with actual map component if available */}
            <View style={{ height: 200, backgroundColor: '#e3e3e3', borderRadius: 12, justifyContent: 'center', alignItems: 'center' }}>
              <Ionicons name="map" size={64} color="#2196F3" />
              <Text style={{ marginTop: 10 }}>Map preview for route from {selectedRoute.from} to {selectedRoute.to}</Text>
            </View>
            <TouchableOpacity style={{ marginTop: 20, alignSelf: 'center', backgroundColor: '#2196F3', padding: 10, borderRadius: 8 }} onPress={() => setShowMapModal(false)}>
              <Text style={{ color: 'white', fontWeight: 'bold' }}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Safety Tips */}
      <View style={[styles.tipsSection, { backgroundColor: themeColors.card }]}>
        <Text style={[styles.sectionTitle, { color: themeColors.text }]}>Safety Tips</Text>

        <View style={styles.tipItem}>
          <Ionicons name="bulb-outline" size={20} color="#FF9800" />
          <Text style={[styles.tipText, { color: themeColors.text }]}>Travel during daylight hours when possible</Text>
        </View>
        
        <View style={styles.tipItem}>
          <Ionicons name="people-outline" size={20} color="#FF9800" />
          <Text style={[styles.tipText, { color: themeColors.text }]}>Inform someone about your travel plans</Text>
        </View>
        
        <View style={styles.tipItem}>
          <Ionicons name="phone-portrait-outline" size={20} color="#FF9800" />
          <Text style={[styles.tipText, { color: themeColors.text }]}>Keep your phone charged and accessible</Text>
        </View>
        
        <View style={styles.tipItem}>
          <Ionicons name="eye-outline" size={20} color="#FF9800" />
          <Text style={[styles.tipText, { color: themeColors.text }]}>Stay alert and trust your instincts</Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  mapModalBackdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.25)',
    zIndex: 99999,
    justifyContent: 'center',
    alignItems: 'center',
  },
  mapModalContainer: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 24,
    width: '85%',
    elevation: 20,
  boxShadow: '0px 8px 16px rgba(0,0,0,0.35)',
    alignItems: 'center',
  },
  dropdownFullScreen: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 99999,
    elevation: 99,
    justifyContent: 'flex-start',
    alignItems: 'center',
  },
  dropdownContainerAbsolute: {
    position: 'absolute',
    top: 110, // Adjust to just below the input field, above Quick Actions
    left: '5%',
    width: '90%',
    backgroundColor: 'white',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    elevation: 20,
    zIndex: 99999,
    paddingVertical: 8,
    paddingHorizontal: 4,
  boxShadow: '0px 8px 16px rgba(0,0,0,0.35)',
  },
  dropdownScroll: {
    maxHeight: 200,
  },
  dropdownBackdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.08)',
    zIndex: 9998,
  },
  dropdownContainer: {
    position: 'absolute',
    top: 50,
    left: 0,
    right: 0,
    backgroundColor: 'white',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    elevation: 20,
    zIndex: 9999,
    paddingVertical: 8,
    paddingHorizontal: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.35,
    shadowRadius: 16,
  },
  dropdownItem: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  dropdownText: {
    fontSize: 15,
    color: '#2196F3',
  },
  useCurrentButton: {
    backgroundColor: '#E3F2FD',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    marginLeft: 10,
    alignSelf: 'center',
  },
  useCurrentButtonText: {
    color: '#2196F3',
    fontWeight: '600',
    fontSize: 13,
  },
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    backgroundColor: '#2196F3',
    padding: 20,
    paddingTop: 50,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 5,
  },
  headerSubtitle: {
    fontSize: 16,
    color: 'white',
    opacity: 0.9,
  },
  searchSection: {
    backgroundColor: 'white',
    margin: 20,
    padding: 20,
    borderRadius: 30,
    elevation: 3,
  boxShadow: '0px 2px 3.84px rgba(0,0,0,0.25)',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 30,
    marginBottom: 15,
    paddingHorizontal: 15,
  },
  inputIcon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    padding: 12,
    fontSize: 16,
  },
  searchButton: {
    backgroundColor: '#2196F3',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 15,
    borderRadius: 40,
    marginTop: 10,
  },
  searchButtonDisabled: {
    backgroundColor: '#ccc',
  },
  searchButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  quickActions: {
    margin: 20,
    marginTop: 0,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
    color: '#333',
  },
  quickActionButton: {
    backgroundColor: 'white',
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    borderRadius: 50,
    marginBottom: 10,
    elevation: 2,
  boxShadow: '0px 1px 2.22px rgba(0,0,0,0.22)',
  },
  quickActionText: {
    marginLeft: 15,
    flex: 1,
  },
  quickActionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  quickActionSubtitle: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  routesSection: {
    margin: 20,
    marginTop: 0,
  },
  routeCard: {
    backgroundColor: 'white',
    padding: 15,
    borderRadius: 12,
    marginBottom: 15,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.22,
    shadowRadius: 2.22,
  },
  routeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  routeInfo: {
    flex: 1,
  },
  routeTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  routeDetails: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  safetyBadge: {
    padding: 8,
    borderRadius: 8,
    alignItems: 'center',
    minWidth: 80,
  },
  safetyScore: {
    fontSize: 14,
    fontWeight: 'bold',
    color: 'white',
  },
  safetyLabel: {
    fontSize: 10,
    color: 'white',
    marginTop: 1,
  },
  routeFeatures: {
    marginBottom: 15,
  },
  featureTag: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 5,
  },
  featureText: {
    fontSize: 12,
    color: '#666',
    marginLeft: 5,
  },
  selectButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    backgroundColor: '#E3F2FD',
    borderRadius: 8,
  },
  selectButtonText: {
    color: '#2196F3',
    fontWeight: '600',
    marginRight: 5,
  },
  tipsSection: {
    margin: 20,
    marginTop: 0,
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 30,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.22,
    shadowRadius: 2.22,
  },
  tipItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  tipText: {
    flex: 1,
    marginLeft: 10,
    fontSize: 14,
    color: '#666',
  },
});