import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import * as React from 'react';
import { Animated, Image, ScrollView, Text, TouchableOpacity, View } from 'react-native';

const features = [
  { icon: 'search', label: 'Find Rides Easily' },
  { icon: 'cash-outline', label: 'Share Costs Fairly' },
  { icon: 'shield-checkmark', label: 'Secure & Verified Drivers' },
  { icon: 'leaf-outline', label: 'Eco-friendly Travel' },
];

const testimonials = [
  { name: 'Saanvi', text: 'Once I found out about this app, my commute became much safer and more affordable.' },
  { name: 'Teammates', text: 'Over and over, SaferSathi gives me peace of mind when traveling late.' },
  { name: 'Aarav', text: 'The trusted contacts and SOS features are a lifesaver.' },
];

export default function AppIndex() {
  const router = useRouter();
  const [featurePage, setFeaturePage] = React.useState(0);
  const featureScrollRef = React.useRef(null);

  // For pagination dots under features
  const handleFeatureScroll = (e: import('react-native').NativeSyntheticEvent<import('react-native').NativeScrollEvent>) => {
    const page = Math.round(e.nativeEvent.contentOffset.x / 320);
    setFeaturePage(page);
  };

  return (
    <View style={{ flex: 1, backgroundColor: '#fff' }}>
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingTop: 48, alignItems: 'center', paddingBottom: 24 }} showsVerticalScrollIndicator={false}>
        {/* Logo and App Name */}
        <View style={{ alignItems: 'flex-start', marginBottom: 8, width: 320, maxWidth: '90%' }}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Image source={require('../assets/images/OIP.webp')} style={{ width: 36, height: 36, marginRight: 8, marginBottom: 0 }} />
            <Text style={{ fontSize: 20, fontWeight: 'bold', color: '#222', textAlign: 'center', alignSelf: 'center', letterSpacing: 0.5, marginBottom: 12, marginTop: 12 ,marginLeft: -11}}>SafarSathi</Text>
          </View>
          <GradientTitle text="SafarSathi" />
        </View>
        <View style={{ width: 380, alignItems: 'center', marginTop: -12, marginBottom: 0, position: 'relative' }}>
          {/* Top Wave SVG */}
          <View style={{ position: 'absolute', top: 0, left: 0, width: 380, height: 48, zIndex: 2 }} pointerEvents="none">
            {/* @ts-ignore */}
            {React.createElement(require('react-native-svg').Svg, { width: 380, height: 48, viewBox: '0 0 380 48', style: { position: 'absolute', top: 0, left: 0 } },
              React.createElement(require('react-native-svg').Path, {
                d: 'M0,24 Q95,0 190,24 T380,24 V0 H0 Z',
                fill: '#fff'
              })
            )}
          </View>
          <Image
            source={require('../assets/images/hero-illustration.png')}
            style={{
              width: 380,
              height: 380,
              resizeMode: 'contain',
            }}
          />
          {/* Bottom Wave SVG */}
          <View style={{ position: 'absolute', bottom: 0, left: 0, width: 380, height: 48, zIndex: 2 }} pointerEvents="none">
            {/* @ts-ignore */}
            {React.createElement(require('react-native-svg').Svg, { width: 380, height: 48, viewBox: '0 0 380 48', style: { position: 'absolute', bottom: 0, left: 0 } },
              React.createElement(require('react-native-svg').Path, {
                d: 'M0,24 Q95,48 190,24 T380,24 V48 H0 Z',
                fill: '#fff'
              })
            )}
          </View>
        </View>
        {/* Login/Sign Up Buttons */}
        <View style={{ flexDirection: 'row', width: 320, maxWidth: '90%', marginBottom: 24, gap: 16, alignSelf: 'center' }}>
          <TouchableOpacity style={{ flex: 1, backgroundColor: '#2563eb', borderRadius: 50, paddingVertical: 16, alignItems: 'center', shadowColor: '#2563eb', shadowOpacity: 0.12, shadowRadius: 8, shadowOffset: { width: 0, height: 4 }, elevation: 2 }} onPress={() => router.push('/auth/login')}>
            <Text style={{ color: '#fff', fontWeight: 'bold', fontSize: 20 }}>Login</Text>
          </TouchableOpacity>
          <TouchableOpacity style={{ flex: 1, borderColor: '#2563eb', borderWidth: 2, borderRadius: 50, paddingVertical: 16, alignItems: 'center', backgroundColor: '#fff' }} onPress={() => router.push('/auth/register')}>
            <Text style={{ color: '#2563eb', fontWeight: 'bold', fontSize: 20 }}>Sign Up</Text>
          </TouchableOpacity>
        </View>
        {/* Key Features */}
        <Text style={{ fontWeight: 'bold', color: '#222', fontSize: 18, marginBottom: 8, alignSelf: 'flex-start', marginLeft: 24 }}>Key Features</Text>
        <ScrollView
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          style={{ width: 320, maxWidth: '90%', marginBottom: 8 }}
          contentContainerStyle={{}}
          onScroll={handleFeatureScroll}
          scrollEventThrottle={16}
          ref={featureScrollRef}
        >
          <View style={{ flexDirection: 'row', width: 320 }}>
            {features.map((f, i) => (
              <View key={i} style={{ alignItems: 'center', flex: 1 }}>
                <Ionicons name={f.icon as any} size={32} color="#2563eb" style={{ marginBottom: 6 }} />
                <Text style={{ fontSize: 14, color: '#444', textAlign: 'center', fontWeight: '500' }}>{f.label}</Text>
              </View>
            ))}
          </View>
        </ScrollView>
        {/* Pagination Dots */}
        <View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginBottom: 18 }}>
          {[0, 1, 2, 3].map((i) => (
            <View key={i} style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: featurePage === i ? '#2563eb' : '#e3e3e3', marginHorizontal: 4 }} />
          ))}
        </View>
        {/* Why Choose Section */}
        <Text style={{ fontWeight: 'bold', color: '#222', fontSize: 18, marginBottom: 8, alignSelf: 'flex-start', marginLeft: 24 }}>Why Choose SafarSathi?</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ width: 320, maxWidth: '90%', marginBottom: 16 }} contentContainerStyle={{ gap: 12 }}>
          {testimonials.map((t, i) => (
            <View key={i} style={{ backgroundColor: '#f6f7fa', borderRadius: 16, padding: 16, minWidth: 200, maxWidth: 220, alignItems: 'center', borderWidth: 1, borderColor: '#e3e3e3' }}>
              <Ionicons name="person-circle" size={40} color="#2563eb" style={{ marginBottom: 8 }} />
              <Text style={{ fontWeight: 'bold', color: '#2563eb', fontSize: 15, marginBottom: 4 }}>{t.name}</Text>
              <Text style={{ fontSize: 13, color: '#444', textAlign: 'center' }}>{t.text}</Text>
            </View>
          ))}
        </ScrollView>
        {/* Bottom Links */}
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', width: 320, maxWidth: '90%', marginTop: 16, alignSelf: 'center' }}>
          <TouchableOpacity onPress={() => router.push({ pathname: '/about' })}><Text style={{ color: '#2563eb', fontWeight: 'bold', fontSize: 16 }}>About</Text></TouchableOpacity>
          <TouchableOpacity onPress={() => router.push({ pathname: '/help' })}><Text style={{ color: '#2563eb', fontWeight: 'bold', fontSize: 16 }}>Help</Text></TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

// GradientTitle component for special effect
function GradientTitle({ text }: { text: string }) {
  const animatedWidth = React.useRef(new Animated.Value(0)).current;
  React.useEffect(() => {
    Animated.timing(animatedWidth, {
      toValue: 1,
      duration: 900,
      useNativeDriver: false,
    }).start();
  }, [animatedWidth]);

  return (
    <View style={{ alignSelf: 'center', marginTop: 12, marginBottom: 12 }}>
      <LinearGradient
        colors={["#2563eb", "#00c6fb"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={{ borderRadius: 8 }}
      >
        <Text
          style={{
            fontSize: 32,
            fontWeight: 'bold',
            textAlign: 'center',
            letterSpacing: 0.5,
            backgroundColor: 'transparent',
            color: '#fff',
            textShadowColor: '#2563eb55',
            textShadowOffset: { width: 0, height: 4 },
            textShadowRadius: 12,
            paddingHorizontal: 12,
            paddingVertical: 2,
          }}
        >
          {text}
        </Text>
      </LinearGradient>
      <Animated.View
        style={{
          height: 4,
          borderRadius: 2,
          marginTop: 4,
          backgroundColor: '#2563eb',
          width: animatedWidth.interpolate({ inputRange: [0, 1], outputRange: [0, 120] }),
          alignSelf: 'center',
        }}
      />
    </View>
  );
}
