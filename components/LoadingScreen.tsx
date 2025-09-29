import { useColorScheme } from '../hooks/useColorScheme';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import * as React from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

interface LoadingScreenProps {
  message?: string;
  showIcon?: boolean;
}

export default function LoadingScreen({ 
  message = 'Loading...', 
  showIcon = true 
}: LoadingScreenProps) {
  const colorScheme = useColorScheme();

  return (
    <LinearGradient
      colors={colorScheme === 'dark' ? ['#2a2a3e', '#1a1a2e'] : ['#9C27B0', '#673AB7']}
      style={styles.container}
    >
      <View style={styles.content}>
        {showIcon && (
          <View style={styles.iconContainer}>
            <Ionicons name="shield-checkmark" size={64} color="white" />
          </View>
        )}
        
        <ActivityIndicator size="large" color="white" style={styles.spinner} />
        
        <Text style={styles.appName}>SaferSathi</Text>
        <Text style={styles.tagline}>Your Safety Companion</Text>
        
        <Text style={styles.message}>{message}</Text>
        
        <View style={styles.dots}>
          <View style={[styles.dot, styles.dotActive]} />
          <View style={[styles.dot, styles.dotActive]} />
          <View style={[styles.dot, styles.dotActive]} />
        </View>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  iconContainer: {
    marginBottom: 30,
    padding: 20,
    borderRadius: 50,
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  spinner: {
    marginBottom: 30,
  },
  appName: {
    fontSize: 32,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 8,
    textAlign: 'center',
  },
  tagline: {
    fontSize: 16,
    color: 'white',
    opacity: 0.9,
    marginBottom: 40,
    textAlign: 'center',
  },
  message: {
    fontSize: 16,
    color: 'white',
    textAlign: 'center',
    marginBottom: 30,
    opacity: 0.8,
  },
  dots: {
    flexDirection: 'row',
    gap: 8,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255,255,255,0.3)',
  },
  dotActive: {
    backgroundColor: 'white',
  },
});
