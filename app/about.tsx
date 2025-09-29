import * as React from 'react';
import { Image, ScrollView, Text, View } from 'react-native';

const team = [
  { name: 'Priya Sharma', role: 'CEO', img: require('../assets/images/image.png') },
  { name: 'Rahul Singh', role: 'CTO', img: require('../assets/images/image.png') },
  { name: 'Ananya Mehta', role: 'Head of Operations', img: require('../assets/images/image.png') },
];

export default function About() {
  return (
    <ScrollView style={{ flex: 1, backgroundColor: '#f6f7fa' }} contentContainerStyle={{ alignItems: 'center', paddingBottom: 32 }}>
      {/* Logo and Title */}
      <View style={{ alignItems: 'center', marginTop: 36, marginBottom: 12 }}>
        <Image source={require('../assets/images/OIP.webp')} style={{ width: 48, height: 48, marginBottom: 8, borderRadius: 24 }} />
        <Text style={{ fontSize: 28, fontWeight: 'bold', color: '#222', marginBottom: 2 }}>SafarSathi</Text>
        <Text style={{ fontSize: 26, fontWeight: 'bold', color: '#1db954', marginTop: 8, marginBottom: 8 }}>About Us</Text>
        <Text style={{ fontSize: 18, color: '#222', textAlign: 'center', marginBottom: 18, paddingHorizontal: 16 }}>
          Connecting India for safe, affordable, and eco-friendly travel
        </Text>
      </View>

      {/* Mission & Values Cards */}
      <View style={{ flexDirection: 'row', width: 360, maxWidth: '95%', marginBottom: 12, gap: 12 }}>
        <View style={{ flex: 1, backgroundColor: '#4848a0', borderRadius: 18, padding: 18, minHeight: 120, justifyContent: 'center' }}>
          <Text style={{ color: '#fff', fontWeight: 'bold', fontSize: 18, marginBottom: 8 }}>Our Mission</Text>
          <Text style={{ color: '#e3e3ff', fontSize: 15 }}>
            To provide convenient, safe, reliable, and community-focused travel.
          </Text>
        </View>
        <View style={{ flex: 1, backgroundColor: '#4fd18b', borderRadius: 18, padding: 18, minHeight: 120, justifyContent: 'center' }}>
          <Text style={{ color: '#fff', fontWeight: 'bold', fontSize: 18, marginBottom: 8 }}>Our Values</Text>
          <Text style={{ color: '#eafff3', fontSize: 15 }}>
            We enable safe, sustainable, and community-driven journeys for everyone.
          </Text>
        </View>
      </View>

      <View style={{ flexDirection: 'row', width: 360, maxWidth: '95%', marginBottom: 12, gap: 12 }}>
        <View style={{ flex: 1, backgroundColor: '#fff', borderRadius: 18, padding: 18, minHeight: 120, justifyContent: 'center', shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 4, shadowOffset: { width: 0, height: 2 } }}>
          <Text style={{ color: '#222', fontWeight: 'bold', fontSize: 18, marginBottom: 8 }}>Our Values</Text>
          <View style={{ gap: 6 }}>
            <Text style={{ color: '#1db954', fontSize: 16 }}>● <Text style={{ color: '#222' }}>Safety</Text></Text>
            <Text style={{ color: '#1db954', fontSize: 16 }}>● <Text style={{ color: '#222' }}>Sustainability</Text></Text>
            <Text style={{ color: '#1db954', fontSize: 16 }}>● <Text style={{ color: '#222' }}>Community</Text></Text>
            <Text style={{ color: '#1db954', fontSize: 16 }}>● <Text style={{ color: '#222' }}>Innovation</Text></Text>
          </View>
        </View>
        <View style={{ flex: 1, backgroundColor: '#4848a0', borderRadius: 18, padding: 18, minHeight: 120, justifyContent: 'center', alignItems: 'center' }}>
          <View style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: '#eafff3', alignItems: 'center', justifyContent: 'center', marginBottom: 8 }}>
            <Text style={{ fontSize: 28, color: '#4848a0' }}>🛣️</Text>
          </View>
          <Text style={{ color: '#e3e3ff', fontSize: 15, textAlign: 'center' }}>
            We are committed to innovation and reliability in every journey.
          </Text>
        </View>
      </View>

      {/* Meet the Team */}
      <View style={{ width: 360, maxWidth: '95%', backgroundColor: '#fff', borderRadius: 18, padding: 18, marginTop: 10, shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 4, shadowOffset: { width: 0, height: 2 } }}>
        <Text style={{ fontWeight: 'bold', color: '#222', fontSize: 18, marginBottom: 16 }}>Meet the Team</Text>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 8 }}>
          {team.map((member, i) => (
            <View key={i} style={{ alignItems: 'center', flex: 1 }}>
              <View style={{ width: 64, height: 64, borderRadius: 32, backgroundColor: '#e3e3e3', overflow: 'hidden', marginBottom: 6 }}>
                <Image source={member.img} style={{ width: 64, height: 64, borderRadius: 32 }} />
              </View>
              <Text style={{ fontWeight: 'bold', color: '#222', fontSize: 15 }}>{member.name}</Text>
              <Text style={{ color: '#888', fontSize: 13 }}>{member.role}</Text>
            </View>
          ))}
        </View>
      </View>
    </ScrollView>
  );
}
