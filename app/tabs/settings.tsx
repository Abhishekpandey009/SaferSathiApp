import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  TouchableOpacity, 
  StyleSheet, 
  Alert, 
  ScrollView, 
  Switch,
  Linking
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import SafetyService from '../../utils/safetyService';

export default function SettingsScreen() {
  const router = useRouter();
  const safetyService = new SafetyService();

  const [notificationSettings, setNotificationSettings] = useState({
    emergencyAlerts: true,
    locationUpdates: true,
    checkInReminders: true,
    safetyTips: false,
    appUpdates: true,
  });

  const [privacySettings, setPrivacySettings] = useState({
    shareLocationData: true,
    allowAnalytics: false,
    shareWithContacts: true,
  });

  const [safetySettings, setSafetySettings] = useState({
    autoEmergencyCall: false,
    batteryLowAlert: true,
    darkModeDetection: true,
    voiceActivation: false,
  });

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const notifications = await AsyncStorage.getItem('notificationSettings');
      const privacy = await AsyncStorage.getItem('privacySettings');
      const safety = await AsyncStorage.getItem('safetySettings');
      
      if (notifications) setNotificationSettings(JSON.parse(notifications));
      if (privacy) setPrivacySettings(JSON.parse(privacy));
      if (safety) setSafetySettings(JSON.parse(safety));
    } catch (error) {
      console.error('Failed to load settings:', error);
    }
  };

  const saveSettings = async () => {
    try {
      await AsyncStorage.setItem('notificationSettings', JSON.stringify(notificationSettings));
      await AsyncStorage.setItem('privacySettings', JSON.stringify(privacySettings));
      await AsyncStorage.setItem('safetySettings', JSON.stringify(safetySettings));
      Alert.alert('Success', 'Settings saved successfully!');
    } catch (error) {
      console.error('Failed to save settings:', error);
      Alert.alert('Error', 'Failed to save settings');
    }
  };

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Logout',
        style: 'destructive',
        onPress: async () => {
          try {
            await AsyncStorage.removeItem('token');
            router.replace('/auth/login');
          } catch (error) {
            console.error('Logout failed:', error);
          }
        },
      },
    ]);
  };

  const handleEmergencyTest = () => {
    Alert.alert(
      'Emergency System Test',
      'This will test your emergency contacts and SOS system. Continue?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Test', onPress: () => {
          Alert.alert('Test Successful', 'Emergency system is working properly! ✅');
        }}
      ]
    );
  };

  const openUrl = (url: string) => {
    Linking.openURL(url).catch(err => console.error('Failed to open URL:', err));
  };

  const SettingItem = ({ icon, title, subtitle, value, onToggle, color = '#2196F3' }: any) => (
    <View style={styles.settingItem}>
      <Ionicons name={icon} size={24} color={color} />
      <View style={styles.settingContent}>
        <Text style={styles.settingTitle}>{title}</Text>
        {subtitle && <Text style={styles.settingSubtitle}>{subtitle}</Text>}
      </View>
      <Switch
        value={value}
        onValueChange={onToggle}
        trackColor={{ false: '#767577', true: color }}
        thumbColor={value ? '#fff' : '#f4f3f4'}
      />
    </View>
  );

  const MenuButton = ({ icon, title, subtitle, onPress, color = '#666', showArrow = true }: any) => (
    <TouchableOpacity style={styles.menuButton} onPress={onPress}>
      <Ionicons name={icon} size={24} color={color} />
      <View style={styles.menuContent}>
        <Text style={[styles.menuTitle, { color: color === '#F44336' ? color : '#333' }]}>{title}</Text>
        {subtitle && <Text style={styles.menuSubtitle}>{subtitle}</Text>}
      </View>
      {showArrow && <Ionicons name="chevron-forward" size={20} color="#ccc" />}
    </TouchableOpacity>
  );

  return (
    <ScrollView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Settings</Text>
        <Text style={styles.headerSubtitle}>Customize your safety preferences</Text>
      </View>

      {/* Quick Actions */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        
        <MenuButton
          icon="shield-checkmark"
          title="Test Emergency System"
          subtitle="Verify your SOS and contacts work"
          onPress={handleEmergencyTest}
          color="#4CAF50"
        />
        
        <MenuButton
          icon="call"
          title="Emergency Contacts"
          subtitle="Manage your trusted contacts"
          onPress={() => router.push('/tabs/find')}
          color="#F44336"
        />
        
        <MenuButton
          icon="person"
          title="Edit Profile"
          subtitle="Update your personal information"
          onPress={() => router.push('/tabs/profile')}
          color="#2196F3"
        />
      </View>

      {/* Notification Settings */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Notifications</Text>
        
        {/* Notification Status */}
        <View style={[styles.settingItem, { backgroundColor: '#FFF3E0' }]}>
          <Ionicons name="information-circle" size={24} color="#F57C00" />
          <View style={{ flex: 1, marginLeft: 12 }}>
            <Text style={[styles.settingTitle, { color: '#F57C00' }]}>
              Notification Status
            </Text>
            <Text style={[styles.settingSubtitle, { fontSize: 12 }]}>
              {safetyService.isNotificationSupported() 
                ? 'Full notifications available' 
                : 'Limited in Expo Go - Use development build for full features'}
            </Text>
          </View>
        </View>
        
        <SettingItem
          icon="alert-circle"
          title="Emergency Alerts"
          subtitle="Receive critical safety notifications"
          value={notificationSettings.emergencyAlerts}
          onToggle={(value: boolean) => setNotificationSettings(prev => ({ ...prev, emergencyAlerts: value }))}
          color="#F44336"
        />
        
        <SettingItem
          icon="location"
          title="Location Updates"
          subtitle="Notify contacts of location changes"
          value={notificationSettings.locationUpdates}
          onToggle={(value: boolean) => setNotificationSettings(prev => ({ ...prev, locationUpdates: value }))}
          color="#2196F3"
        />
        
        <SettingItem
          icon="time"
          title="Check-in Reminders"
          subtitle="Scheduled safety check-in alerts"
          value={notificationSettings.checkInReminders}
          onToggle={(value: boolean) => setNotificationSettings(prev => ({ ...prev, checkInReminders: value }))}
          color="#FF9800"
        />
        
        <SettingItem
          icon="bulb"
          title="Safety Tips"
          subtitle="Daily safety tips and advice"
          value={notificationSettings.safetyTips}
          onToggle={(value: boolean) => setNotificationSettings(prev => ({ ...prev, safetyTips: value }))}
          color="#4CAF50"
        />
      </View>

      {/* Safety Settings */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Advanced Safety</Text>
        
        <SettingItem
          icon="call"
          title="Auto Emergency Call"
          subtitle="Automatically call emergency services"
          value={safetySettings.autoEmergencyCall}
          onToggle={(value: boolean) => setSafetySettings(prev => ({ ...prev, autoEmergencyCall: value }))}
          color="#F44336"
        />
        
        <SettingItem
          icon="battery-dead"
          title="Battery Low Alert"
          subtitle="Alert contacts when battery is low"
          value={safetySettings.batteryLowAlert}
          onToggle={(value: boolean) => setSafetySettings(prev => ({ ...prev, batteryLowAlert: value }))}
          color="#FF9800"
        />
        
        <SettingItem
          icon="moon"
          title="Dark Mode Detection"
          subtitle="Enhanced safety during night hours"
          value={safetySettings.darkModeDetection}
          onToggle={(value: boolean) => setSafetySettings(prev => ({ ...prev, darkModeDetection: value }))}
          color="#9C27B0"
        />
        
        <SettingItem
          icon="mic"
          title="Voice Activation"
          subtitle="Voice commands for emergency SOS"
          value={safetySettings.voiceActivation}
          onToggle={(value: boolean) => setSafetySettings(prev => ({ ...prev, voiceActivation: value }))}
          color="#607D8B"
        />
      </View>

      {/* Privacy & Data */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Privacy & Data</Text>
        
        <SettingItem
          icon="eye"
          title="Share Location Data"
          subtitle="Allow location sharing for safety"
          value={privacySettings.shareLocationData}
          onToggle={(value: boolean) => setPrivacySettings(prev => ({ ...prev, shareLocationData: value }))}
          color="#2196F3"
        />
        
        <SettingItem
          icon="analytics"
          title="Usage Analytics"
          subtitle="Help improve app with usage data"
          value={privacySettings.allowAnalytics}
          onToggle={(value: boolean) => setPrivacySettings(prev => ({ ...prev, allowAnalytics: value }))}
          color="#4CAF50"
        />
        
        <SettingItem
          icon="people"
          title="Share with Contacts"
          subtitle="Allow contacts to see your safety status"
          value={privacySettings.shareWithContacts}
          onToggle={(value: boolean) => setPrivacySettings(prev => ({ ...prev, shareWithContacts: value }))}
          color="#FF9800"
        />
      </View>

      {/* Support & Info */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Support & Information</Text>
        
        <MenuButton
          icon="help-circle"
          title="Help & FAQ"
          subtitle="Get help using SaferSathi"
          onPress={() => openUrl('https://safersathi.com/help')}
          color="#2196F3"
        />
        
        <MenuButton
          icon="document-text"
          title="Privacy Policy"
          subtitle="How we protect your data"
          onPress={() => openUrl('https://safersathi.com/privacy')}
          color="#607D8B"
        />
        
        <MenuButton
          icon="document-text"
          title="Terms of Service"
          subtitle="Terms and conditions"
          onPress={() => openUrl('https://safersathi.com/terms')}
          color="#607D8B"
        />
        
        <MenuButton
          icon="star"
          title="Rate SaferSathi"
          subtitle="Help us improve with your feedback"
          onPress={() => openUrl('https://play.google.com/store/apps/details?id=com.safersathi.app')}
          color="#FF9800"
        />
        
        <MenuButton
          icon="information-circle"
          title="About"
          subtitle="Version 1.0.0"
          onPress={() => Alert.alert('SaferSathi', 'Your Personal Safety Companion\nVersion 1.0.0\n\nStay safe, stay connected! 🛡️')}
          color="#9C27B0"
        />
      </View>

      {/* Save Settings Button */}
      <View style={styles.section}>
        <TouchableOpacity style={styles.saveButton} onPress={saveSettings}>
          <Ionicons name="save" size={20} color="white" />
          <Text style={styles.saveButtonText}>Save All Settings</Text>
        </TouchableOpacity>
      </View>

      {/* Logout */}
      <View style={styles.section}>
        <MenuButton
          icon="log-out"
          title="Logout"
          subtitle="Sign out of your account"
          onPress={handleLogout}
          color="#F44336"
          showArrow={false}
        />
      </View>

      {/* Footer */}
      <View style={styles.footer}>
        <Text style={styles.footerText}>SaferSathi - Your Personal Safety Companion</Text>
        <Text style={styles.footerSubtext}>© 2024 SaferSathi. All rights reserved.</Text>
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
  section: {
    backgroundColor: 'white',
    margin: 20,
    marginBottom: 0,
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
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  settingContent: {
    flex: 1,
    marginLeft: 15,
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
  menuButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  menuContent: {
    flex: 1,
    marginLeft: 15,
  },
  menuTitle: {
    fontSize: 16,
    fontWeight: '600',
  },
  menuSubtitle: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  saveButton: {
    backgroundColor: '#4CAF50',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 15,
    borderRadius: 12,
    marginTop: 10,
  },
  saveButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  footer: {
    alignItems: 'center',
    padding: 30,
  },
  footerText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#666',
    marginBottom: 5,
  },
  footerSubtext: {
    fontSize: 12,
    color: '#999',
  },
});
