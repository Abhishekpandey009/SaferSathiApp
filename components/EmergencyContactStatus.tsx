import { useColorScheme } from '@/hooks/useColorScheme';
import { Ionicons } from '@expo/vector-icons';
import * as React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Colors } from '../constants/Colors';

interface EmergencyContactStatusProps {
  contactCount: number;
  onAddContact: () => void;
  onViewContacts: () => void;
}

export default function EmergencyContactStatus({ 
  contactCount, 
  onAddContact, 
  onViewContacts 
}: EmergencyContactStatusProps) {
  const colorScheme = useColorScheme();
  const themeColors = Colors[colorScheme ?? 'light'];

  const getStatusInfo = () => {
    if (contactCount === 0) {
      return {
        title: 'No Emergency Contacts',
        subtitle: 'Add trusted contacts for safety alerts',
        icon: 'person-add-outline' as const,
        color: '#F44336',
        action: 'Add Contact',
        onPress: onAddContact,
      };
    } else if (contactCount < 3) {
      return {
        title: `${contactCount} Emergency Contact${contactCount > 1 ? 's' : ''}`,
        subtitle: 'Consider adding more trusted contacts',
        icon: 'people-outline' as const,
        color: '#FF9800',
        action: 'Add More',
        onPress: onAddContact,
      };
    } else {
      return {
        title: `${contactCount} Emergency Contacts`,
        subtitle: 'Your safety network is ready',
        icon: 'shield-checkmark' as const,
        color: '#4CAF50',
        action: 'View All',
        onPress: onViewContacts,
      };
    }
  };

  const statusInfo = getStatusInfo();

  return (
    <View style={[styles.container, { backgroundColor: colorScheme === 'dark' ? '#2a2a3e' : '#fff' }]}>
      <View style={styles.content}>
        <View style={styles.leftSection}>
          <View style={[styles.iconContainer, { backgroundColor: `${statusInfo.color}15` }]}>
            <Ionicons name={statusInfo.icon} size={24} color={statusInfo.color} />
          </View>
          <View style={styles.textContainer}>
            <Text style={[styles.title, { color: themeColors.text }]}>{statusInfo.title}</Text>
            <Text style={[styles.subtitle, { color: themeColors.icon }]}>{statusInfo.subtitle}</Text>
          </View>
        </View>
        
        <TouchableOpacity 
          style={[styles.actionButton, { backgroundColor: statusInfo.color }]}
          onPress={statusInfo.onPress}
        >
          <Text style={styles.actionText}>{statusInfo.action}</Text>
        </TouchableOpacity>
      </View>
      
      {/* Progress Indicator */}
      <View style={styles.progressContainer}>
        <View style={styles.progressBar}>
          <View 
            style={[
              styles.progressFill, 
              { 
                width: `${Math.min((contactCount / 3) * 100, 100)}%`,
                backgroundColor: statusInfo.color 
              }
            ]} 
          />
        </View>
        <Text style={[styles.progressText, { color: themeColors.icon }]}>
          {contactCount}/3 recommended
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 16,
    padding: 20,
    margin: 20,
    marginBottom: 0,
    elevation: 3,
  boxShadow: '0px 2px 6px rgba(0,0,0,0.1)',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  leftSection: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  textContainer: {
    flex: 1,
  },
  title: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
  },
  actionButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  actionText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  progressBar: {
    flex: 1,
    height: 4,
    backgroundColor: 'rgba(0,0,0,0.1)',
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 2,
  },
  progressText: {
    fontSize: 12,
    fontWeight: '500',
  },
});
