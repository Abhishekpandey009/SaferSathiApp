// import { useColorScheme } from '@/hooks/useColorScheme';
// If you have useColorScheme in your project, update the path below:
// import { useColorScheme } from '../hooks/useColorScheme';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useState } from 'react';
import { Dimensions, ScrollView, StatusBar, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

const { width, height } = Dimensions.get('window');

interface OnboardingStep {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
}

interface OnboardingProps {
  onComplete: () => void;
  visible: boolean;
}

export default function Onboarding({ onComplete, visible }: OnboardingProps) {
  // const colorScheme = useColorScheme();
  const [currentStep, setCurrentStep] = useState(0);

  const steps: OnboardingStep[] = [
    {
      id: 'welcome',
      title: 'Welcome to SaferSathi',
      subtitle: 'Your trusted safety companion',
      description: 'Stay safe, stay connected, and get help when you need it most. SaferSathi is designed to keep you protected.',
      icon: 'shield-checkmark',
      color: '#9C27B0',
    },
    {
      id: 'emergency',
      title: 'Emergency SOS',
      subtitle: 'Quick help when you need it',
      description: 'Send instant emergency alerts to your trusted contacts with your location. Help is just one tap away.',
      icon: 'warning',
      color: '#F44336',
    },
    {
      id: 'contacts',
      title: 'Trusted Contacts',
      subtitle: 'Connect with people you trust',
      description: 'Add family and friends as emergency contacts. They\'ll be notified automatically during emergencies.',
      icon: 'people',
      color: '#2196F3',
    },
    {
      id: 'location',
      title: 'Smart Location Sharing',
      subtitle: 'Share your location safely',
      description: 'Let your trusted contacts know where you are. Location sharing is private and secure.',
      icon: 'location',
      color: '#4CAF50',
    },
    {
      id: 'routes',
      title: 'Safe Routes',
      subtitle: 'Find the safest path',
      description: 'Get AI-powered route recommendations based on safety factors like lighting, CCTV coverage, and foot traffic.',
      icon: 'navigate',
      color: '#FF9800',
    },
  ];

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      onComplete();
    }
  };

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSkip = () => {
    onComplete();
  };

  if (!visible) return null;

  const step = steps[currentStep];

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      
      <LinearGradient
        colors={[step.color, `${step.color}DD`]}
        style={styles.background}
      >
        {/* Skip Button */}
        <TouchableOpacity style={styles.skipButton} onPress={handleSkip}>
          <Text style={styles.skipText}>Skip</Text>
        </TouchableOpacity>

        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          {/* Step Indicator */}
          <View style={styles.stepIndicator}>
            {steps.map((_, index) => (
              <View
                key={index}
                style={[
                  styles.stepDot,
                  {
                    backgroundColor: index <= currentStep ? 'white' : 'rgba(255,255,255,0.3)',
                    width: index === currentStep ? 24 : 8,
                  },
                ]}
              />
            ))}
          </View>

          {/* Icon */}
          <View style={styles.iconContainer}>
            <View style={styles.iconCircle}>
              <Ionicons name={step.icon} size={80} color="white" />
            </View>
          </View>

          {/* Content */}
          <View style={styles.textContent}>
            <Text style={styles.title}>{step.title}</Text>
            <Text style={styles.subtitle}>{step.subtitle}</Text>
            <Text style={styles.description}>{step.description}</Text>
          </View>

          {/* Navigation */}
          <View style={styles.navigation}>
            <TouchableOpacity
              style={[styles.navButton, styles.previousButton]}
              onPress={handlePrevious}
              disabled={currentStep === 0}
            >
              <Ionicons 
                name="chevron-back" 
                size={24} 
                color={currentStep === 0 ? 'rgba(255,255,255,0.3)' : 'white'} 
              />
            </TouchableOpacity>

            <Text style={styles.stepText}>
              {currentStep + 1} of {steps.length}
            </Text>

            <TouchableOpacity style={[styles.navButton, styles.nextButton]} onPress={handleNext}>
              {currentStep === steps.length - 1 ? (
                <Text style={styles.nextText}>Get Started</Text>
              ) : (
                <Ionicons name="chevron-forward" size={24} color="white" />
              )}
            </TouchableOpacity>
          </View>
        </ScrollView>

        {/* Bottom Decoration */}
        <View style={styles.bottomDecoration}>
          <View style={styles.decorativeCircle1} />
          <View style={styles.decorativeCircle2} />
        </View>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  background: {
    flex: 1,
  },
  skipButton: {
    position: 'absolute',
    top: 60,
    right: 20,
    zIndex: 10,
    padding: 12,
  },
  skipText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  content: {
    flex: 1,
    paddingHorizontal: 40,
    paddingTop: 120,
    paddingBottom: 40,
    justifyContent: 'space-between',
  },
  stepIndicator: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    marginBottom: 60,
  },
  stepDot: {
    height: 8,
    borderRadius: 4,
  },
  iconContainer: {
    alignItems: 'center',
    marginBottom: 60,
  },
  iconCircle: {
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  textContent: {
    alignItems: 'center',
    marginBottom: 60,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: 'white',
    textAlign: 'center',
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 18,
    color: 'white',
    opacity: 0.9,
    textAlign: 'center',
    marginBottom: 24,
  },
  description: {
    fontSize: 16,
    color: 'white',
    opacity: 0.8,
    textAlign: 'center',
    lineHeight: 24,
  },
  navigation: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  navButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  previousButton: {
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  nextButton: {
    backgroundColor: 'rgba(255,255,255,0.9)',
  },
  nextText: {
    color: '#333',
    fontSize: 14,
    fontWeight: 'bold',
  },
  stepText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  bottomDecoration: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 200,
    overflow: 'hidden',
  },
  decorativeCircle1: {
    position: 'absolute',
    bottom: -100,
    left: -50,
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  decorativeCircle2: {
    position: 'absolute',
    bottom: -150,
    right: -75,
    width: 300,
    height: 300,
    borderRadius: 150,
    backgroundColor: 'rgba(255,255,255,0.05)',
  },
});
