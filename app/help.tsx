import { FontAwesome5, Ionicons, MaterialIcons } from '@expo/vector-icons';
import * as React from 'react';
import { ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';

const helpTopics = [
  { icon: (color: string) => <Ionicons name="person-outline" size={32} color={color} />, label: 'Account', route: '/help/account' },
  { icon: (color: string) => <FontAwesome5 name="taxi" size={32} color={color} />, label: 'Book a Ride', highlight: true, route: '/help/booking' },
  { icon: (color: string) => <MaterialIcons name="payment" size={32} color={color} />, label: 'Payments', route: '/help/payments' },
  { icon: (color: string) => <MaterialIcons name="security" size={32} color={color} />, label: 'Safety', route: '/help/safety' },
];


export default function Help() {
  return (
    <ScrollView style={{ flex: 1, backgroundColor: '#f6f7fa' }} contentContainerStyle={{ alignItems: 'center', paddingBottom: 32 }}>
      {/* Header */}
      <View style={{ width: '100%', backgroundColor: '#2563eb', paddingTop: 48, paddingBottom: 28, alignItems: 'center', borderBottomLeftRadius: 32, borderBottomRightRadius: 32, marginBottom: 18 }}>
        <Text style={{ color: '#fff', fontSize: 28, fontWeight: 'bold', marginBottom: 8 }}>Help Center</Text>
        <View style={{ backgroundColor: '#fff', borderRadius: 16, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, height: 44, width: 320, maxWidth: '90%' }}>
          <Ionicons name="search" size={20} color="#888" style={{ marginRight: 8 }} />
          <TextInput
            placeholder="Search for help topics..."
            placeholderTextColor="#888"
            style={{ flex: 1, fontSize: 15, color: '#222' }}
            editable={false}
          />
        </View>
      </View>
      {/* Help Topics */}
      <View style={{ width: 320, maxWidth: '95%', marginTop: 18 }}>
        <Text style={{ fontWeight: 'bold', color: '#222', fontSize: 18, marginBottom: 12 }}>Popular Topics</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12, justifyContent: 'space-between' }}>
          {helpTopics.map((t, i) => (
            <TouchableOpacity key={i} style={{ backgroundColor: '#fff', borderRadius: 14, flexDirection: 'row', alignItems: 'center', paddingVertical: 16, paddingHorizontal: 18, marginBottom: 10, width: '48%', shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 4, shadowOffset: { width: 0, height: 2 } }} activeOpacity={0.85}>
              {t.icon('#2563eb')}
              <Text style={{ fontWeight: '600', color: '#222', fontSize: 16, marginLeft: 10 }}>{t.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
      {/* Contact Us */}
      <View style={{ backgroundColor: '#fff', borderRadius: 16, width: 320, maxWidth: '95%', padding: 20, marginTop: 24, shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 4, shadowOffset: { width: 0, height: 2 } }}>
        <Text style={{ fontWeight: 'bold', color: '#222', fontSize: 18, marginBottom: 8 }}>Contact Us</Text>
        <Text style={{ color: '#444', fontSize: 15, marginBottom: 18 }}>Need assistance? Contact our support team or check the FAQ for answers to common questions.</Text>
        <TouchableOpacity style={{ backgroundColor: '#2563eb', borderRadius: 12, paddingVertical: 14, alignItems: 'center' }}>
          <Text style={{ color: '#fff', fontWeight: 'bold', fontSize: 17 }}>Get in Touch</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}
