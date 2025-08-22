import { View, Text, StyleSheet, TouchableOpacity, ScrollView, TextInput, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';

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
  const [toLocation, setToLocation] = useState('');
  const [routes, setRoutes] = useState<Route[]>([]);
  const [isSearching, setIsSearching] = useState(false);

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
    Alert.alert(
      'Route Selected',
      `You've selected the route with ${route.safetyScore}% safety score. Would you like to start navigation and share your location with trusted contacts?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Start Safe Journey', onPress: () => startSafeJourney(route) }
      ]
    );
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

  return (
    <ScrollView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Safe Routes</Text>
        <Text style={styles.headerSubtitle}>Find the safest path to your destination</Text>
      </View>

      {/* Search Section */}
      <View style={styles.searchSection}>
        <View style={styles.inputContainer}>
          <Ionicons name="location-outline" size={20} color="#666" style={styles.inputIcon} />
          <TextInput
            style={styles.input}
            placeholder="From (Current location)"
            value={fromLocation}
            onChangeText={setFromLocation}
          />
        </View>
        
        <View style={styles.inputContainer}>
          <Ionicons name="flag-outline" size={20} color="#666" style={styles.inputIcon} />
          <TextInput
            style={styles.input}
            placeholder="To (Destination)"
            value={toLocation}
            onChangeText={setToLocation}
          />
        </View>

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
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        
        <TouchableOpacity style={styles.quickActionButton}>
          <Ionicons name="location" size={24} color="#2196F3" />
          <View style={styles.quickActionText}>
            <Text style={styles.quickActionTitle}>Share Live Location</Text>
            <Text style={styles.quickActionSubtitle}>Share with trusted contacts</Text>
          </View>
        </TouchableOpacity>

        <TouchableOpacity style={styles.quickActionButton}>
          <Ionicons name="shield-checkmark" size={24} color="#4CAF50" />
          <View style={styles.quickActionText}>
            <Text style={styles.quickActionTitle}>Safety Check-in</Text>
            <Text style={styles.quickActionSubtitle}>Schedule automatic check-ins</Text>
          </View>
        </TouchableOpacity>

        <TouchableOpacity style={styles.quickActionButton}>
          <Ionicons name="call" size={24} color="#F44336" />
          <View style={styles.quickActionText}>
            <Text style={styles.quickActionTitle}>Emergency Services</Text>
            <Text style={styles.quickActionSubtitle}>Quick dial emergency numbers</Text>
          </View>
        </TouchableOpacity>
      </View>

      {/* Routes Results */}
      {routes.length > 0 && (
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

      {/* Safety Tips */}
      <View style={styles.tipsSection}>
        <Text style={styles.sectionTitle}>Safety Tips</Text>
        
        <View style={styles.tipItem}>
          <Ionicons name="bulb-outline" size={20} color="#FF9800" />
          <Text style={styles.tipText}>Travel during daylight hours when possible</Text>
        </View>
        
        <View style={styles.tipItem}>
          <Ionicons name="people-outline" size={20} color="#FF9800" />
          <Text style={styles.tipText}>Inform someone about your travel plans</Text>
        </View>
        
        <View style={styles.tipItem}>
          <Ionicons name="phone-portrait-outline" size={20} color="#FF9800" />
          <Text style={styles.tipText}>Keep your phone charged and accessible</Text>
        </View>
        
        <View style={styles.tipItem}>
          <Ionicons name="eye-outline" size={20} color="#FF9800" />
          <Text style={styles.tipText}>Stay alert and trust your instincts</Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    backgroundColor: '#2196F3',
    padding: 20,
    paddingTop: 50,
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
    borderRadius: 15,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 10,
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
    borderRadius: 10,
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
    borderRadius: 10,
    marginBottom: 10,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.22,
    shadowRadius: 2.22,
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
    borderRadius: 12,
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