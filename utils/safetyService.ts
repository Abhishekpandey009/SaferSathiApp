// utils/safetyService.ts
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Location from 'expo-location';
import { Alert } from 'react-native';

interface EmergencyContact {
  id: string;
  name: string;
  phone: string;
  relationship: string;
  isActive: boolean;
}

interface SafetyAlert {
  type: 'SOS' | 'CHECK_IN' | 'LOCATION' | 'BATTERY_LOW';
  message: string;
  location?: {
    latitude: number;
    longitude: number;
    address?: string;
  };
  timestamp: Date;
  userId: string;
}

class SafetyService {
  private static instance: SafetyService;
  private isLocationSharing: boolean = false;
  private checkInTimer: ReturnType<typeof setInterval> | null = null;

  public static getInstance(): SafetyService {
    if (!SafetyService.instance) {
      SafetyService.instance = new SafetyService();
    }
    return SafetyService.instance;
  }

  // Emergency SOS Functions
  async sendSOSAlert(customMessage?: string): Promise<boolean> {
    try {
      const location = await this.getCurrentLocation();
      const contacts = await this.getEmergencyContacts();
      const activeContacts = contacts.filter(contact => contact.isActive);

      if (activeContacts.length === 0) {
        throw new Error('No active emergency contacts found');
      }

      const sosAlert: SafetyAlert = {
        type: 'SOS',
        message: customMessage || 'EMERGENCY ALERT: I need immediate help! Please check my location and contact me or emergency services.',
        location,
        timestamp: new Date(),
        userId: await this.getUserId(),
      };

      // Send to all active contacts
      const promises = activeContacts.map(contact => 
        this.sendAlertToContact(contact, sosAlert)
      );

      await Promise.all(promises);
      
      // Log the emergency
      await this.logEmergencyEvent(sosAlert);
      
      return true;
    } catch (error) {
      console.error('Failed to send SOS alert:', error);
      return false;
    }
  }

  // Location Services
  async getCurrentLocation(): Promise<{ latitude: number; longitude: number; address?: string }> {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        throw new Error('Location permission not granted');
      }

      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });

      // Reverse geocoding to get address
      const [address] = await Location.reverseGeocodeAsync({
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      });

      const addressString = address ? 
        `${address.street || ''} ${address.city || ''} ${address.region || ''} ${address.country || ''}`.trim() :
        'Address not available';

      return {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
        address: addressString,
      };
    } catch (error) {
      console.error('Failed to get location:', error);
      throw error;
    }
  }

  async startLocationSharing(): Promise<boolean> {
    try {
      const { status: fgStatus } = await Location.requestForegroundPermissionsAsync();
      const { status: bgStatus } = await Location.requestBackgroundPermissionsAsync();
      if (fgStatus !== 'granted' || bgStatus !== 'granted') {
        return false;
      }
      this.isLocationSharing = true;
      
      // Start background location updates
      await Location.startLocationUpdatesAsync('LOCATION_SHARING', {
        accuracy: Location.Accuracy.Balanced,
        timeInterval: 30000, // 30 seconds
        distanceInterval: 10, // 10 meters
      });

      return true;
    } catch (error) {
      console.error('Failed to start location sharing:', error);
      return false;
    }
  }

  async stopLocationSharing(): Promise<void> {
    try {
      this.isLocationSharing = false;
      await Location.stopLocationUpdatesAsync('LOCATION_SHARING');
    } catch (error) {
      console.error('Failed to stop location sharing:', error);
    }
  }

  // Check-in Functions
  async scheduleCheckIn(intervalMinutes: number): Promise<void> {
    try {
      // Clear existing timer
      if (this.checkInTimer) {
        clearInterval(this.checkInTimer);
      }

      // Schedule new check-in
      this.checkInTimer = setInterval(async () => {
        await this.sendCheckInReminder();
      }, intervalMinutes * 60 * 1000);

      // Save check-in schedule
      await AsyncStorage.setItem('checkInInterval', intervalMinutes.toString());
    } catch (error) {
      console.error('Failed to schedule check-in:', error);
    }
  }

  async sendCheckInReminder(): Promise<void> {
    try {
      // Use native alerts instead of notifications for Expo Go compatibility
      Alert.alert(
        'Safety Check-in',
        'Time for your scheduled safety check-in. Tap "I\'m Safe" to confirm you\'re safe.',
        [
          { text: 'Not Now', style: 'cancel' },
          { text: 'I\'m Safe', onPress: () => this.confirmCheckIn() }
        ]
      );
    } catch (error) {
      console.error('Failed to send check-in reminder:', error);
    }
  }

  async confirmCheckIn(): Promise<void> {
    try {
      const location = await this.getCurrentLocation();
      const contacts = await this.getEmergencyContacts();
      const activeContacts = contacts.filter(contact => contact.isActive);

      const checkInAlert: SafetyAlert = {
        type: 'CHECK_IN',
        message: 'Safety check-in: I\'m safe and well! 👍',
        location,
        timestamp: new Date(),
        userId: await this.getUserId(),
      };

      // Send to all active contacts
      const promises = activeContacts.map(contact => 
        this.sendAlertToContact(contact, checkInAlert)
      );

      await Promise.all(promises);
      
      // Log the check-in
      await this.logCheckInEvent(checkInAlert);
    } catch (error) {
      console.error('Failed to confirm check-in:', error);
    }
  }

  // Emergency Contacts Persistence
  async getEmergencyContacts(): Promise<EmergencyContact[]> {
    try {
      const contactsJson = await AsyncStorage.getItem('emergencyContacts');
      if (contactsJson) {
        return JSON.parse(contactsJson);
      }
      return [];
    } catch (error) {
      return [];
    }
  }

  async addEmergencyContact(contact: EmergencyContact): Promise<void> {
    const contacts = await this.getEmergencyContacts();
    contacts.push(contact);
    await AsyncStorage.setItem('emergencyContacts', JSON.stringify(contacts));
  }

  async deleteEmergencyContact(contactId: string): Promise<void> {
    const contacts = await this.getEmergencyContacts();
    const updated = contacts.filter(c => c.id !== contactId);
    await AsyncStorage.setItem('emergencyContacts', JSON.stringify(updated));
  }

  async updateEmergencyContact(updatedContact: EmergencyContact): Promise<void> {
    const contacts = await this.getEmergencyContacts();
    const updated = contacts.map(c => c.id === updatedContact.id ? updatedContact : c);
    await AsyncStorage.setItem('emergencyContacts', JSON.stringify(updated));
  }

  // Safety Scoring for Routes
  calculateRouteScore(routeData: any): number {
    // This would integrate with external APIs for real safety data
    // For now, we'll simulate based on various factors
    
    let score = 80; // Base score
    
    // Factors that increase safety score
    if (routeData.wellLit) score += 10;
    if (routeData.cctvCoverage) score += 8;
    if (routeData.policeStations) score += 7;
    if (routeData.mainRoads) score += 5;
    if (routeData.emergencyServices) score += 6;
    
    // Factors that decrease safety score
    if (routeData.darkAreas) score -= 15;
    if (routeData.highCrimeRate) score -= 20;
    if (routeData.isolatedAreas) score -= 10;
    if (routeData.poorLighting) score -= 12;
    
    // Ensure score is within bounds
    return Math.max(0, Math.min(100, score));
  }

  // Utility Functions
  private async sendAlertToContact(contact: EmergencyContact, alert: SafetyAlert): Promise<void> {
    try {
      // In a real app, this would send SMS/call via Twilio or similar service
      console.log(`Sending ${alert.type} alert to ${contact.name} (${contact.phone})`);
      console.log(`Message: ${alert.message}`);
      console.log(`Location: ${alert.location?.address || 'Location not available'}`);
      
      // For now, we'll simulate the message sending
      // await this.sendSMS(contact.phone, alert.message, alert.location);
      
      return Promise.resolve();
    } catch (error) {
      console.error(`Failed to send alert to ${contact.name}:`, error);
      throw error;
    }
  }

  private async logEmergencyEvent(alert: SafetyAlert): Promise<void> {
    try {
      const logs = await AsyncStorage.getItem('emergencyLogs');
      const existingLogs = logs ? JSON.parse(logs) : [];
      
      existingLogs.push(alert);
      
      // Keep only last 50 events
      if (existingLogs.length > 50) {
        existingLogs.splice(0, existingLogs.length - 50);
      }
      
      await AsyncStorage.setItem('emergencyLogs', JSON.stringify(existingLogs));
    } catch (error) {
      console.error('Failed to log emergency event:', error);
    }
  }

  private async logCheckInEvent(alert: SafetyAlert): Promise<void> {
    try {
      const logs = await AsyncStorage.getItem('checkInLogs');
      const existingLogs = logs ? JSON.parse(logs) : [];
      
      existingLogs.push(alert);
      
      // Keep only last 100 check-ins
      if (existingLogs.length > 100) {
        existingLogs.splice(0, existingLogs.length - 100);
      }
      
      await AsyncStorage.setItem('checkInLogs', JSON.stringify(existingLogs));
    } catch (error) {
      console.error('Failed to log check-in event:', error);
    }
  }

  private async getUserId(): Promise<string> {
    try {
      const userId = await AsyncStorage.getItem('userId');
      return userId || 'anonymous';
    } catch (error) {
      return 'anonymous';
    }
  }

  // Battery Level Monitoring
  async checkBatteryLevel(): Promise<number> {
    // In a real app, this would use expo-battery
    // For now, we'll simulate
    return Math.floor(Math.random() * 100);
  }

  async enableBatteryLowAlert(threshold: number = 20): Promise<void> {
    // This would set up monitoring for battery level
    console.log(`Battery low alert enabled for ${threshold}%`);
  }

  // Utility function to check if notifications are available
  isNotificationSupported(): boolean {
    // Since we removed expo-notifications, notifications are not supported in this version
    return false;
  }

  // Show info about notification limitations in Expo Go
  showNotificationInfo(): void {
    Alert.alert(
      'Notification Notice',
      'This app uses native alerts instead of push notifications for Expo Go compatibility.\n\nFor full notification features, consider using a development build.',
      [{ text: 'OK' }]
    );
  }
}

export default SafetyService;
export type { EmergencyContact, SafetyAlert };
