import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as ImagePicker from "expo-image-picker";
import { useRouter } from 'expo-router';
import * as React from "react";
import { useEffect, useState } from "react";
import {
    Alert,
    Image,
    Linking,
    Modal,
    ScrollView,
    StyleSheet,
    Switch,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from "react-native";
import { useThemeContext } from '../../components/ThemeContext';
import { Colors } from "../../constants/Colors";
import { useColorScheme } from "../../hooks/useColorScheme";
import { fetchMe, updateMe } from '../../utils/api';

export default function ProfileScreen() {
  const handlePrivacyPolicy = () => {
    Linking.openURL('https://neon-smakager-d6c048.netlify.app/#');
  };
  const { theme, setTheme } = useThemeContext();
  const colorScheme = useColorScheme ? useColorScheme() : 'light';
  const themeColors = Colors[colorScheme || 'light'];
  const [settingsVisible, setSettingsVisible] = useState(false);
  const darkMode = theme === 'dark';
  const [profile, setProfile] = useState({
    name: '',
    email: '',
    phone: '',
    photo: '',
    emergencyContact: '',
    bloodGroup: '',
    medicalConditions: ''
  });
  const [saving, setSaving] = useState(false);
  const [stats, setStats] = useState({
    safeTrips: 0,
    activeDays: 0,
    emergencyContacts: 0,
    checkIns: 0
  });
  const router = useRouter();

  // Handlers
  const handleEditProfile = () => {
    Alert.alert('Edit Profile', 'Edit profile functionality coming soon!');
  };
  const handleLogout = async () => {
    await AsyncStorage.removeItem('token');
    Alert.alert('Logged out', 'You have been logged out.');
    router.replace('/auth/login');
  };
  const handleHelp = () => {
    Alert.alert('Help & Support', 'Contact support at support@safersathi.com');
  };
  const handleAbout = () => {
    Alert.alert('About', 'SaferSathi App v1.0');
  };
  const saveProfile = async () => {
    try {
      setSaving(true);
      const payload = {
        name: profile.name,
        phone: profile.phone,
        photo: profile.photo,
        emergencyContact: profile.emergencyContact,
        bloodGroup: profile.bloodGroup,
        medicalConditions: profile.medicalConditions,
      };
      const updated = await updateMe(payload);
      // Merge returned values to ensure consistency
      setProfile((prev) => ({
        ...prev,
        name: updated.name || prev.name,
        email: updated.email || prev.email,
        phone: updated.phone || prev.phone,
        photo: updated.photo || prev.photo,
        emergencyContact: updated.emergencyContact ?? prev.emergencyContact,
        bloodGroup: updated.bloodGroup ?? prev.bloodGroup,
        medicalConditions: updated.medicalConditions ?? prev.medicalConditions,
      }));
      Alert.alert('Profile Saved', 'Your changes have been saved.');
    } catch (e: any) {
      const msg = e?.response?.data?.message || e?.message || 'Failed to save profile';
      Alert.alert('Save Failed', msg);
    } finally {
      setSaving(false);
    }
  };
  const pickImage = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 1,
    });
    if (!result.canceled && result.assets && result.assets.length > 0) {
      setProfile({ ...profile, photo: result.assets[0].uri });
    }
  };

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const me = await fetchMe();
        setProfile({
          name: me.name || '',
          email: me.email || '',
          phone: me.phone || '',
          photo: me.photo || '',
          emergencyContact: me.emergencyContact || '',
          bloodGroup: me.bloodGroup || '',
          medicalConditions: me.medicalConditions || '',
        });
      } catch (e) {
        // If unauthenticated redirect happens elsewhere
      }
    };
    loadProfile();
  }, []);

  // StatCard
  const StatCard = ({ icon, title, value, color }: any) => (
    <View style={styles.statCard}>
      <Ionicons name={icon} size={24} color={color} />
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statTitle}>{title}</Text>
    </View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: themeColors.background }}>
      <ScrollView style={[styles.container, { backgroundColor: themeColors.background }] }>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: "#2196F3" }]}>
        <Text style={[styles.headerTitle, { color: "white" }]}>My Profile</Text>
        <Text style={[styles.headerSubtitle, { color: "white" }]}>
          Manage your safety profile
        </Text>
        <TouchableOpacity
          style={modalStyles.settingsIconButton}
          onPress={() => setSettingsVisible(true)}
        >
          <Ionicons name="ellipsis-vertical" size={28} color="#1b2025ff" />
        </TouchableOpacity>
      </View>

        {/* Profile Picture and Basic Info */}
  <View style={[styles.profileSection, { backgroundColor: themeColors.background }] }>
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
          <Text style={[styles.userName, { color: themeColors.text }]}>{profile.name || 'Your Name'}</Text>
          <Text style={[styles.userEmail, { color: themeColors.text }]}>{profile.email || 'your.email@example.com'}</Text>
        </View>

        {/* Safety Stats */}
        <View style={[styles.statsSection, { backgroundColor: themeColors.background }] }>
          <Text style={[styles.sectionTitle, { color: themeColors.text }]}>Safety Stats</Text>
          <View style={styles.statsGrid}>
            <View style={[styles.statCard, { backgroundColor: themeColors.card, borderColor: themeColors.icon, borderWidth: 1 }]}>
              <Ionicons name="shield-checkmark" size={24} color="#4CAF50" />
              <Text style={[styles.statValue, { color: themeColors.text }]}>0</Text>
              <Text style={[styles.statTitle, { color: themeColors.icon }]}>Safe Trips</Text>
            </View>
            <View style={[styles.statCard, { backgroundColor: themeColors.card, borderColor: themeColors.icon, borderWidth: 1 }]}>
              <Ionicons name="calendar" size={24} color="#2196F3" />
              <Text style={[styles.statValue, { color: themeColors.text }]}>0</Text>
              <Text style={[styles.statTitle, { color: themeColors.icon }]}>Active Days</Text>
            </View>
            <View style={[styles.statCard, { backgroundColor: themeColors.card, borderColor: themeColors.icon, borderWidth: 1 }]}>
              <Ionicons name="call" size={24} color="#F44336" />
              <Text style={[styles.statValue, { color: themeColors.text }]}>0</Text>
              <Text style={[styles.statTitle, { color: themeColors.icon }]}>Emergency Contacts</Text>
            </View>
            <View style={[styles.statCard, { backgroundColor: themeColors.card, borderColor: themeColors.icon, borderWidth: 1 }]}>
              <Ionicons name="checkmark-done" size={24} color="#FF9800" />
              <Text style={[styles.statValue, { color: themeColors.text }]}>0</Text>
              <Text style={[styles.statTitle, { color: themeColors.icon }]}>Check-ins</Text>
            </View>
          </View>
        </View>

        {/* Profile Details */}
        <View style={[styles.section, { backgroundColor: themeColors.card }] }>
          <Text style={[styles.sectionTitle, { color: themeColors.text }]}>Personal Details</Text>
          <View style={styles.inputGroup}>
            <Text style={[styles.inputLabel, { color: themeColors.icon }]}>Full Name</Text>
            <TextInput
              style={[styles.input, { backgroundColor: themeColors.background, color: themeColors.text, borderColor: themeColors.icon }]}
              placeholder="Enter your full name"
              placeholderTextColor={themeColors.icon}
              value={profile.name}
              onChangeText={(val) => setProfile({ ...profile, name: val })}
            />
          </View>
          <View style={styles.inputGroup}>
            <Text style={[styles.inputLabel, { color: themeColors.icon }]}>Phone Number</Text>
            <TextInput
              style={[styles.input, { backgroundColor: themeColors.background, color: themeColors.text, borderColor: themeColors.icon }]}
              placeholder="Enter your phone number"
              placeholderTextColor={themeColors.icon}
              value={profile.phone}
              onChangeText={(val) => setProfile({ ...profile, phone: val })}
              keyboardType="phone-pad"
            />
          </View>
          <View style={styles.inputGroup}>
            <Text style={[styles.inputLabel, { color: themeColors.icon }]}>Email</Text>
            <TextInput
              style={[styles.input, { backgroundColor: themeColors.background, color: themeColors.text, borderColor: themeColors.icon }]}
              placeholder="Enter your email"
              placeholderTextColor={themeColors.icon}
              value={profile.email}
              onChangeText={(val) => setProfile({ ...profile, email: val })}
              keyboardType="email-address"
            />
          </View>
        </View>

        {/* Emergency Information */}
        <View style={[styles.section, { backgroundColor: themeColors.card }] }>
          <Text style={[styles.sectionTitle, { color: themeColors.text }]}>Emergency Information</Text>
          <View style={styles.inputGroup}>
            <Text style={[styles.inputLabel, { color: themeColors.icon }]}>Primary Emergency Contact</Text>
            <TextInput
              style={[styles.input, { backgroundColor: themeColors.background, color: themeColors.text, borderColor: themeColors.icon }]}
              placeholder="Emergency contact number"
              placeholderTextColor={themeColors.icon}
              value={profile.emergencyContact}
              onChangeText={(val) => setProfile({ ...profile, emergencyContact: val })}
              keyboardType="phone-pad"
            />
          </View>
          <View style={styles.inputGroup}>
            <Text style={[styles.inputLabel, { color: themeColors.icon }]}>Blood Group</Text>
            <TextInput
              style={[styles.input, { backgroundColor: themeColors.background, color: themeColors.text, borderColor: themeColors.icon }]}
              placeholder="e.g., A+, B-, O+"
              placeholderTextColor={themeColors.icon}
              value={profile.bloodGroup}
              onChangeText={(val) => setProfile({ ...profile, bloodGroup: val })}
            />
          </View>
          <View style={styles.inputGroup}>
            <Text style={[styles.inputLabel, { color: themeColors.icon }]}>Medical Conditions (Optional)</Text>
            <TextInput
              style={[styles.input, styles.textArea, { backgroundColor: themeColors.background, color: themeColors.text, borderColor: themeColors.icon }]}
              placeholder="Any medical conditions, allergies, or medications"
              placeholderTextColor={themeColors.icon}
              value={profile.medicalConditions}
              onChangeText={(val) => setProfile({ ...profile, medicalConditions: val })}
              multiline
              numberOfLines={3}
            />
          </View>
        </View>

        {/* Action Buttons */}
        <View style={styles.actionSection}>
          <TouchableOpacity style={[styles.saveButton, saving ? { opacity: 0.7 } : null]} onPress={saveProfile} disabled={saving}>
            {saving ? (
              <Text style={styles.saveButtonText}>Saving...</Text>
            ) : (
              <Text style={styles.saveButtonText}>Save Changes</Text>
            )}
          </TouchableOpacity>
          <TouchableOpacity style={styles.emergencyButton}>
            <Ionicons name="call" size={20} color="white" />
            <Text style={styles.emergencyButtonText}>Emergency Contacts</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Settings Modal */}
      <Modal
        visible={settingsVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setSettingsVisible(false)}
      >
        <View style={modalStyles.modalOverlay}>
          <View style={[modalStyles.modalContent, { backgroundColor: themeColors.background }]}> 
            <Text style={[modalStyles.settingsTitle, { color: themeColors.text }]}>Settings</Text>
            <View style={modalStyles.menuItem}>
              <Ionicons name="create-outline" size={22} color={themeColors.text} />
              <TouchableOpacity onPress={handleEditProfile} style={modalStyles.menuButton}>
                <Text style={[modalStyles.menuText, { color: themeColors.text }]}>Edit Profile</Text>
              </TouchableOpacity>
            </View>
            <View style={modalStyles.menuItem}>
              <Ionicons name="log-out-outline" size={22} color="#F44336" />
              <TouchableOpacity onPress={handleLogout} style={modalStyles.menuButton}>
                <Text style={[modalStyles.menuText, { color: '#F44336' }]}>Logout</Text>
              </TouchableOpacity>
            </View>
            <View style={modalStyles.menuItem}>
              <Ionicons name="help-circle-outline" size={22} color={themeColors.text} />
              <TouchableOpacity onPress={handlePrivacyPolicy} style={modalStyles.menuButton}>
                <Text style={[modalStyles.menuText, { color: themeColors.text }]}>Privacy Policy</Text>
              </TouchableOpacity>
            </View>
            <View style={modalStyles.menuItem}>
              <Ionicons name="help-circle-outline" size={22} color={themeColors.text} />
              <TouchableOpacity onPress={handleHelp} style={modalStyles.menuButton}>
                <Text style={[modalStyles.menuText, { color: themeColors.text }]}>Help & Support</Text>
              </TouchableOpacity>
            </View>
            <View style={modalStyles.menuItem}>
              <Ionicons name="information-circle-outline" size={22} color={themeColors.text} />
              <TouchableOpacity onPress={handleAbout} style={modalStyles.menuButton}>
                <Text style={[modalStyles.menuText, { color: themeColors.text }]}>About</Text>
              </TouchableOpacity>
            </View>
            <View style={modalStyles.settingRow}>
              <Ionicons name="moon" size={24} color={themeColors.text} />
              <Text style={[modalStyles.label, { color: themeColors.text }]}>Dark Mode</Text>
              <Switch
                value={darkMode}
                onValueChange={(val) => setTheme(val ? 'dark' : 'light')}
                trackColor={{ false: '#767577', true: themeColors.tint }}
                thumbColor={darkMode ? themeColors.tint : '#f4f3f4'}
              />
            </View>
            <TouchableOpacity
              style={modalStyles.closeButton}
              onPress={() => setSettingsVisible(false)}
            >
              <Text style={modalStyles.closeButtonText}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

// --- Modal Styles ---
const modalStyles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    width: '85%',
    borderRadius: 20,
    padding: 24,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },
  settingsTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 18,
    alignSelf: 'center',
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  menuButton: {
    marginLeft: 12,
    paddingVertical: 6,
  },
  menuText: {
    fontSize: 18,
    fontWeight: '500',
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 18,
    marginBottom: 10,
  },
  label: {
    fontSize: 16,
    marginLeft: 10,
    flex: 1,
  },
  closeButton: {
    backgroundColor: '#2196F3',
    borderRadius: 10,
    paddingVertical: 10,
    marginTop: 18,
    alignItems: 'center',
  },
  closeButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  settingsIconButton: {
    position: 'absolute',
    top: 45,
    right: 10,
    padding: 8,
  },
});

// --- Main Styles ---
const styles = StyleSheet.create({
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
    borderRadius: 25,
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
    borderRadius: 30,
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
    borderRadius: 25,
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
    borderRadius: 25,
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
    borderRadius: 25,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
  },
  emergencyButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8
  }
});
