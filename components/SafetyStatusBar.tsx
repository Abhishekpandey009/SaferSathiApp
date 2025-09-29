import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useColorScheme } from '../hooks/useColorScheme';

interface SafetyStatusBarProps {
  isLocationSharing: boolean;
  emergencyContactsCount: number;
  batteryLevel: number;
  onStatusPress?: () => void;
}

export default function SafetyStatusBar({
  isLocationSharing,
  emergencyContactsCount,
  batteryLevel,
  onStatusPress
}: SafetyStatusBarProps) {
  const colorScheme = useColorScheme();

  const getSafetyStatus = () => {
    if (emergencyContactsCount === 0) {
      return {
        status: 'Setup Required',
        color: '#F44336',
        icon: 'warning' as const,
        description: 'Add emergency contacts'
      };
    } else if (!isLocationSharing) {
      return {
        status: 'Partial Protection',
        color: '#FF9800',
        icon: 'shield-half' as const,
        description: 'Enable location sharing for full protection'
      };
    } else {
      return {
        status: 'Fully Protected',
        color: '#4CAF50',
        icon: 'shield-checkmark' as const,
        description: 'All safety features active'
      };
    }
  };

  const getBatteryStatus = () => {
    if (batteryLevel <= 15) {
      return { color: '#F44336', icon: 'battery-dead' as const };
    } else if (batteryLevel <= 30) {
      return { color: '#FF9800', icon: 'battery-half' as const };
    } else {
      return { color: '#4CAF50', icon: 'battery-full' as const };
    }
  };

  const safetyInfo = getSafetyStatus();
  const batteryInfo = getBatteryStatus();

  return (
    <TouchableOpacity 
      style={[
        styles.container, 
        { 
          backgroundColor: colorScheme === 'dark' ? '#2a2a3e' : '#fff',
          borderLeftColor: safetyInfo.color
        }
      ]}
      onPress={onStatusPress}
      activeOpacity={0.7}
    >
      <View style={styles.content}>
        {/* Safety Status */}
        <View style={styles.statusSection}>
          <View style={[styles.statusIcon, { backgroundColor: `${safetyInfo.color}15` }]}>
            <Ionicons name={safetyInfo.icon} size={20} color={safetyInfo.color} />
          </View>
          <View style={styles.statusText}>
            <Text style={[styles.statusTitle, { color: colorScheme === 'dark' ? '#fff' : '#333' }]}>
              {safetyInfo.status}
            </Text>
            <Text style={[styles.statusDescription, { color: colorScheme === 'dark' ? '#aaa' : '#666' }]}>
              {safetyInfo.description}
            </Text>
          </View>
        </View>

        {/* Right Side Indicators */}
        <View style={styles.indicators}>
          {/* Contacts Indicator */}
          <View style={styles.indicator}>
            <Ionicons name="people" size={16} color={emergencyContactsCount > 0 ? '#4CAF50' : '#ccc'} />
            <Text style={[styles.indicatorText, { color: colorScheme === 'dark' ? '#aaa' : '#666' }]}>
              {emergencyContactsCount}
            </Text>
          </View>

          {/* Location Indicator */}
          <View style={styles.indicator}>
            <Ionicons 
              name={isLocationSharing ? "location" : "location-outline"} 
              size={16} 
              color={isLocationSharing ? '#4CAF50' : '#ccc'} 
            />
          </View>

          {/* Battery Indicator */}
          <View style={styles.indicator}>
            <Ionicons name={batteryInfo.icon} size={16} color={batteryInfo.color} />
            <Text style={[styles.indicatorText, { color: colorScheme === 'dark' ? '#aaa' : '#666' }]}>
              {batteryLevel}%
            </Text>
          </View>

          {/* Chevron */}
          <Ionicons 
            name="chevron-forward" 
            size={16} 
            color={colorScheme === 'dark' ? '#666' : '#ccc'} 
          />
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    marginHorizontal: 20,
    marginBottom: 16,
    borderRadius: 12,
    borderLeftWidth: 4,
    elevation: 2,
  boxShadow: '0px 1px 4px rgba(0,0,0,0.1)',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
  },
  statusSection: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  statusIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  statusText: {
    flex: 1,
  },
  statusTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 2,
  },
  statusDescription: {
    fontSize: 12,
  },
  indicators: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  indicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  indicatorText: {
    fontSize: 12,
    fontWeight: '500',
  },
});
