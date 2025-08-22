import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Image,
  Alert,
  ScrollView,
  Switch,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import AsyncStorage from "@react-native-async-storage/async-storage";

export default function ProfileScreen() {
  const [profile, setProfile] = useState<any>({
    name: "",
    email: "",
    phone: "",
    photo: "",
    emergencyContact: "",
    bloodGroup: "",
    medicalConditions: "",
  });

  const [safetySettings, setSafetySettings] = useState({
    locationSharing: true,
    autoSOS: false,
    nightModeAlert: true,
    checkInReminders: true,
    emergencyServices: true,
  });

  const [stats, setStats] = useState({
    safeTrips: 127,
    activeDays: 45,
    emergencyContacts: 3,
    checkIns: 89,
  });

  // Load profile data
  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      const savedProfile = await AsyncStorage.getItem('userProfile');
      const savedSettings = await AsyncStorage.getItem('safetySettings');
      
      if (savedProfile) {
        setProfile(JSON.parse(savedProfile));
      }
      if (savedSettings) {
        setSafetySettings(JSON.parse(savedSettings));
      }
    } catch (error) {
      console.error('Failed to load profile:', error);
    }
  };

  const saveProfile = async () => {
    try {
      await AsyncStorage.setItem('userProfile', JSON.stringify(profile));
      await AsyncStorage.setItem('safetySettings', JSON.stringify(safetySettings));
      Alert.alert("Success", "Profile updated successfully!");
    } catch (error) {
      console.error('Failed to save profile:', error);
      Alert.alert("Error", "Failed to update profile.");
    }
  };

  const pickImage = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });

    if (!result.canceled) {
      setProfile({ ...profile, photo: result.assets[0].uri });
    }
  };

  const toggleSetting = (setting: string) => {
    setSafetySettings(prev => ({
      ...prev,
      [setting]: !prev[setting as keyof typeof prev]
    }));
  };

  const StatCard = ({ icon, title, value, color }: any) => (
    <View style={styles.statCard}>
      <Ionicons name={icon} size={24} color={color} />
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statTitle}>{title}</Text>
    </View>
  );

  return (
    <ScrollView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>My Profile</Text>
        <Text style={styles.headerSubtitle}>Manage your safety profile</Text>
      </View>

      {/* Profile Picture and Basic Info */}
      <View style={styles.profileSection}>
        <TouchableOpacity onPress={pickImage} style={styles.avatarContainer}>
          {profile.photo ? (
            <Image source={{ uri: profile.photo }} style={styles.avatar} />
          ) : (
            <View style={[styles.avatar, styles.avatarPlaceholder]}>
              <Ionicons name="person" size={40} color="#999" />
            </View>
          )}
          <View style={styles.cameraIcon}>
            <Ionicons name="camera" size={16} color="white" />
          </View>
        </TouchableOpacity>

        <Text style={styles.userName}>{profile.name || 'Your Name'}</Text>
        <Text style={styles.userEmail}>{profile.email || 'your.email@example.com'}</Text>
      </View>

      {/* Safety Stats */}
      <View style={styles.statsSection}>
        <Text style={styles.sectionTitle}>Safety Stats</Text>
        <View style={styles.statsGrid}>
          <StatCard icon="shield-checkmark" title="Safe Trips" value={stats.safeTrips} color="#4CAF50" />
          <StatCard icon="calendar" title="Active Days" value={stats.activeDays} color="#2196F3" />
          <StatCard icon="people" title="Contacts" value={stats.emergencyContacts} color="#FF9800" />
          <StatCard icon="checkmark-circle" title="Check-ins" value={stats.checkIns} color="#9C27B0" />
        </View>
      </View>

      {/* Personal Information */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Personal Information</Text>
        
        <View style={styles.inputGroup}>
          <Text style={styles.inputLabel}>Full Name</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter your full name"
            value={profile.name}
            onChangeText={(val) => setProfile({ ...profile, name: val })}
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.inputLabel}>Phone Number</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter your phone number"
            value={profile.phone}
            onChangeText={(val) => setProfile({ ...profile, phone: val })}
            keyboardType="phone-pad"
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.inputLabel}>Email</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter your email"
            value={profile.email}
            onChangeText={(val) => setProfile({ ...profile, email: val })}
            keyboardType="email-address"
          />
        </View>
      </View>

      {/* Emergency Information */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Emergency Information</Text>
        
        <View style={styles.inputGroup}>
          <Text style={styles.inputLabel}>Primary Emergency Contact</Text>
          <TextInput
            style={styles.input}
            placeholder="Emergency contact number"
            value={profile.emergencyContact}
            onChangeText={(val) => setProfile({ ...profile, emergencyContact: val })}
            keyboardType="phone-pad"
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.inputLabel}>Blood Group</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g., A+, B-, O+"
            value={profile.bloodGroup}
            onChangeText={(val) => setProfile({ ...profile, bloodGroup: val })}
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.inputLabel}>Medical Conditions (Optional)</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Any medical conditions, allergies, or medications"
            value={profile.medicalConditions}
            onChangeText={(val) => setProfile({ ...profile, medicalConditions: val })}
            multiline
            numberOfLines={3}
          />
        </View>
      </View>

      {/* Safety Settings */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Safety Settings</Text>
        
        <View style={styles.settingItem}>
          <View style={styles.settingInfo}>
            <Text style={styles.settingTitle}>Location Sharing</Text>
            <Text style={styles.settingSubtitle}>Share location with trusted contacts</Text>
          </View>
          <Switch
            value={safetySettings.locationSharing}
            onValueChange={() => toggleSetting('locationSharing')}
            trackColor={{ false: '#767577', true: '#4CAF50' }}
            thumbColor={safetySettings.locationSharing ? '#fff' : '#f4f3f4'}
          />
        </View>

        <View style={styles.settingItem}>
          <View style={styles.settingInfo}>
            <Text style={styles.settingTitle}>Auto SOS</Text>
            <Text style={styles.settingSubtitle}>Automatic emergency alert if no movement</Text>
          </View>
          <Switch
            value={safetySettings.autoSOS}
            onValueChange={() => toggleSetting('autoSOS')}
            trackColor={{ false: '#767577', true: '#4CAF50' }}
            thumbColor={safetySettings.autoSOS ? '#fff' : '#f4f3f4'}
          />
        </View>

        <View style={styles.settingItem}>
          <View style={styles.settingInfo}>
            <Text style={styles.settingTitle}>Night Mode Alerts</Text>
            <Text style={styles.settingSubtitle}>Extra safety measures during night hours</Text>
          </View>
          <Switch
            value={safetySettings.nightModeAlert}
            onValueChange={() => toggleSetting('nightModeAlert')}
            trackColor={{ false: '#767577', true: '#4CAF50' }}
            thumbColor={safetySettings.nightModeAlert ? '#fff' : '#f4f3f4'}
          />
        </View>

        <View style={styles.settingItem}>
          <View style={styles.settingInfo}>
            <Text style={styles.settingTitle}>Check-in Reminders</Text>
            <Text style={styles.settingSubtitle}>Remind to check-in at scheduled times</Text>
          </View>
          <Switch
            value={safetySettings.checkInReminders}
            onValueChange={() => toggleSetting('checkInReminders')}
            trackColor={{ false: '#767577', true: '#4CAF50' }}
            thumbColor={safetySettings.checkInReminders ? '#fff' : '#f4f3f4'}
          />
        </View>

        <View style={styles.settingItem}>
          <View style={styles.settingInfo}>
            <Text style={styles.settingTitle}>Emergency Services</Text>
            <Text style={styles.settingSubtitle}>Quick access to emergency numbers</Text>
          </View>
          <Switch
            value={safetySettings.emergencyServices}
            onValueChange={() => toggleSetting('emergencyServices')}
            trackColor={{ false: '#767577', true: '#4CAF50' }}
            thumbColor={safetySettings.emergencyServices ? '#fff' : '#f4f3f4'}
          />
        </View>
      </View>

      {/* Action Buttons */}
      <View style={styles.actionSection}>
        <TouchableOpacity style={styles.saveButton} onPress={saveProfile}>
          <Text style={styles.saveButtonText}>Save Changes</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.emergencyButton}>
          <Ionicons name="call" size={20} color="white" />
          <Text style={styles.emergencyButtonText}>Emergency Contacts</Text>
        </TouchableOpacity>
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
  profileSection: {
    backgroundColor: 'white',
    alignItems: 'center',
    padding: 30,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    marginBottom: 20,
  },
  avatarContainer: {
    position: 'relative',
    marginBottom: 15,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
  },
  avatarPlaceholder: {
    borderWidth: 2,
    borderColor: '#ddd',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
  },
  cameraIcon: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: '#2196F3',
    borderRadius: 15,
    width: 30,
    height: 30,
    justifyContent: 'center',
    alignItems: 'center',
  },
  userName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  userEmail: {
    fontSize: 16,
    color: '#666',
  },
  statsSection: {
    margin: 20,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  statCard: {
    backgroundColor: 'white',
    padding: 15,
    borderRadius: 12,
    alignItems: 'center',
    width: '48%',
    marginBottom: 10,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.22,
    shadowRadius: 2.22,
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 5,
  },
  statTitle: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  section: {
    backgroundColor: 'white',
    margin: 20,
    marginTop: 0,
    padding: 20,
    borderRadius: 15,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.22,
    shadowRadius: 2.22,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
    color: '#333',
  },
  inputGroup: {
    marginBottom: 15,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#555',
    marginBottom: 5,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 10,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#fafafa',
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  settingInfo: {
    flex: 1,
  },
  settingTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  settingSubtitle: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  actionSection: {
    margin: 20,
    marginTop: 0,
  },
  saveButton: {
    backgroundColor: '#2196F3',
    padding: 15,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 15,
  },
  saveButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  emergencyButton: {
    backgroundColor: '#F44336',
    padding: 15,
    borderRadius: 12,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
  },
  emergencyButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
});