import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function Home() {
  const [isLocationSharing, setIsLocationSharing] = useState(false);
  const [userName, setUserName] = useState('User');

  const handleSOS = () => {
    Alert.alert(
      'Emergency SOS',
      'Are you sure you want to send an emergency alert to your trusted contacts?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Send SOS', style: 'destructive', onPress: sendSOSAlert }
      ]
    );
  };

  const sendSOSAlert = () => {
    // TODO: Implement actual SOS functionality
    Alert.alert('SOS Sent!', 'Emergency alert sent to your trusted contacts with your current location.');
  };

  const toggleLocationSharing = () => {
    setIsLocationSharing(!isLocationSharing);
    Alert.alert(
      isLocationSharing ? 'Location Sharing Stopped' : 'Location Sharing Started',
      isLocationSharing 
        ? 'Your location is no longer being shared.' 
        : 'Your location is now being shared with trusted contacts.'
    );
  };

  return (
    <ScrollView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.welcomeText}>Welcome back, {userName}!</Text>
        <Text style={styles.safetyText}>Your safety is our priority 🛡️</Text>
      </View>

      {/* Emergency SOS Button */}
      <TouchableOpacity style={styles.sosButton} onPress={handleSOS}>
        <Ionicons name="warning" size={50} color="white" />
        <Text style={styles.sosText}>EMERGENCY SOS</Text>
        <Text style={styles.sosSubtext}>Tap for immediate help</Text>
      </TouchableOpacity>

      {/* Quick Actions */}
      <View style={styles.quickActions}>
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        
        <TouchableOpacity style={styles.actionButton} onPress={toggleLocationSharing}>
          <Ionicons 
            name={isLocationSharing ? "location" : "location-outline"} 
            size={24} 
            color={isLocationSharing ? "#4CAF50" : "#666"} 
          />
          <Text style={styles.actionText}>
            {isLocationSharing ? 'Stop Location Sharing' : 'Share Location'}
          </Text>
          <Text style={styles.actionSubtext}>
            {isLocationSharing ? 'Currently sharing with contacts' : 'Share with trusted contacts'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.actionButton}>
          <Ionicons name="people-outline" size={24} color="#666" />
          <Text style={styles.actionText}>Manage Contacts</Text>
          <Text style={styles.actionSubtext}>Add or edit trusted contacts</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.actionButton}>
          <Ionicons name="time-outline" size={24} color="#666" />
          <Text style={styles.actionText}>Schedule Check-in</Text>
          <Text style={styles.actionSubtext}>Set automatic safety check-ins</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.actionButton}>
          <Ionicons name="navigate-outline" size={24} color="#666" />
          <Text style={styles.actionText}>Safe Route</Text>
          <Text style={styles.actionSubtext}>Get safer route suggestions</Text>
        </TouchableOpacity>
      </View>

      {/* Status Section */}
      <View style={styles.statusSection}>
        <Text style={styles.sectionTitle}>Safety Status</Text>
        <View style={styles.statusItem}>
          <Ionicons name="shield-checkmark" size={20} color="#4CAF50" />
          <Text style={styles.statusText}>All systems active</Text>
        </View>
        <View style={styles.statusItem}>
          <Ionicons name="people" size={20} color="#4CAF50" />
          <Text style={styles.statusText}>3 trusted contacts available</Text>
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
  welcomeText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 5,
  },
  safetyText: {
    fontSize: 16,
    color: 'white',
    opacity: 0.9,
  },
  sosButton: {
    backgroundColor: '#F44336',
    margin: 20,
    borderRadius: 20,
    padding: 30,
    alignItems: 'center',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  sosText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
    marginTop: 10,
  },
  sosSubtext: {
    fontSize: 14,
    color: 'white',
    opacity: 0.9,
    marginTop: 5,
  },
  quickActions: {
    margin: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 15,
    color: '#333',
  },
  actionButton: {
    backgroundColor: 'white',
    padding: 15,
    borderRadius: 10,
    marginBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.22,
    shadowRadius: 2.22,
  },
  actionText: {
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 15,
    flex: 1,
    color: '#333',
  },
  actionSubtext: {
    fontSize: 12,
    color: '#666',
    marginLeft: 15,
    flex: 1,
    marginTop: 2,
  },
  statusSection: {
    margin: 20,
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 10,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.22,
    shadowRadius: 2.22,
  },
  statusItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  statusText: {
    marginLeft: 10,
    fontSize: 16,
    color: '#333',
  },
});
