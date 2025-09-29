import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Colors } from '../../constants/Colors';
import { useColorScheme } from '../../hooks/useColorScheme';
import SafetyService from '../../utils/safetyService';

interface Contact {
  id: string;
  name: string;
  phone: string;
  relationship: string;
  isActive: boolean;
}

export default function TrustedContacts() {
  const colorScheme = useColorScheme();
  const themeColors = Colors[colorScheme || 'light'];
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [showAddContact, setShowAddContact] = useState(false);
  const [newContact, setNewContact] = useState({
    name: '',
    phone: '',
    relationship: '',
    isActive: true,
  });
  const safetyService = SafetyService.getInstance();

  useEffect(() => {
    const loadContacts = async () => {
      const saved = await safetyService.getEmergencyContacts();
      setContacts(saved);
    };
    loadContacts();
  }, []);

  const handleAddContact = async () => {
    const contact: Contact = {
      id: Date.now().toString(),
      ...newContact,
    };
    await safetyService.addEmergencyContact(contact);
    const updated = await safetyService.getEmergencyContacts();
    setContacts(updated);
    setShowAddContact(false);
    setNewContact({ name: '', phone: '', relationship: '', isActive: true });
    Alert.alert('Success', 'Contact added successfully!');
  };

  const toggleContactStatus = async (id: string) => {
    const contactToUpdate = contacts.find(contact => contact.id === id);
    if (contactToUpdate) {
      const updatedContact = { ...contactToUpdate, isActive: !contactToUpdate.isActive };
      await safetyService.updateEmergencyContact(updatedContact);
      const updatedContacts = await safetyService.getEmergencyContacts();
      setContacts(updatedContacts);
    }
  };

  const removeContact = (id: string) => {
    Alert.alert(
      'Remove Contact',
      'Are you sure you want to remove this contact?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Remove', style: 'destructive', onPress: async () => {
          await safetyService.deleteEmergencyContact(id);
          const updated = await safetyService.getEmergencyContacts();
          setContacts(updated);
        }}
      ]
    );
  };

  const testContact = (contact: Contact) => {
    Alert.alert('Test Alert', `Test emergency alert would be sent to ${contact.name} at ${contact.phone}`);
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: themeColors.background }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: "#2196F3" }]}>
        <Text style={[styles.headerTitle, { color: "white" }]}>Trusted Contacts</Text>
        <Text style={[styles.headerSubtitle, { color: "white" }]}>Manage your emergency contact network</Text>
      </View>

      {/* Add Contact Button */}
      <TouchableOpacity 
        style={[styles.addButton, { backgroundColor: themeColors.card }] } 
        onPress={() => setShowAddContact(!showAddContact)}
      >
        <Ionicons name="add-circle-outline" size={24} color={themeColors.tint} />
        <Text style={[styles.addButtonText, { color: themeColors.tint }]}>Add New Contact</Text>
      </TouchableOpacity>

      {/* Add Contact Form */}
      {showAddContact && (
        <View style={[styles.addForm, { backgroundColor: themeColors.card }] }>
          <TextInput
            style={[styles.input, { backgroundColor: themeColors.background, color: themeColors.text, borderColor: themeColors.icon }]}
            placeholder="Contact Name *"
            placeholderTextColor={themeColors.icon}
            value={newContact.name}
            onChangeText={(text) => setNewContact({...newContact, name: text})}
          />
          <TextInput
            style={[styles.input, { backgroundColor: themeColors.background, color: themeColors.text, borderColor: themeColors.icon }]}
            placeholder="Phone Number *"
            placeholderTextColor={themeColors.icon}
            value={newContact.phone}
            onChangeText={(text) => setNewContact({...newContact, phone: text})}
            keyboardType="phone-pad"
          />
          <TextInput
            style={[styles.input, { backgroundColor: themeColors.background, color: themeColors.text, borderColor: themeColors.icon }]}
            placeholder="Relationship (e.g., Mother, Friend)"
            placeholderTextColor={themeColors.icon}
            value={newContact.relationship}
            onChangeText={(text) => setNewContact({...newContact, relationship: text})}
          />
          <View style={styles.formButtons}>
            <TouchableOpacity style={[styles.cancelButton, { borderColor: themeColors.icon }]} onPress={() => setShowAddContact(false)}>
              <Text style={[styles.cancelButtonText, { color: themeColors.icon }]}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.saveButton, { backgroundColor: themeColors.tint }]} onPress={handleAddContact}>
              <Text style={[styles.saveButtonText, { color: themeColors.background }]}>Add Contact</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Contacts List */}
      <View style={styles.contactsList}>
        <Text style={[styles.sectionTitle, { color: themeColors.text }]}>Your Trusted Contacts ({contacts.filter(c => c.isActive).length} active)</Text>
        
        {contacts.map((contact) => (
          <View key={contact.id} style={[styles.contactCard, { backgroundColor: themeColors.card }] }>
            <View style={styles.contactInfo}>
              <View style={styles.contactHeader}>
                <Text style={[styles.contactName, { color: themeColors.text }]}>{contact.name}</Text>
                <View style={[styles.statusBadge, { backgroundColor: contact.isActive ? themeColors.tint : themeColors.icon }] }>
                  <Text style={[styles.statusText, { color: themeColors.background }]}>{contact.isActive ? 'Active' : 'Inactive'}</Text>
                </View>
              </View>
              <Text style={[styles.contactPhone, { color: themeColors.icon }]}>{contact.phone}</Text>
              <Text style={[styles.contactRelationship, { color: themeColors.icon }]}>{contact.relationship}</Text>
            </View>
            
            <View style={styles.contactActions}>
              <TouchableOpacity 
                style={styles.actionButton}
                onPress={() => testContact(contact)}
              >
                <Ionicons name="send-outline" size={20} color={themeColors.tint} />
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={styles.actionButton}
                onPress={() => toggleContactStatus(contact.id)}
              >
                <Ionicons 
                  name={contact.isActive ? "toggle" : "toggle-outline"} 
                  size={20} 
                  color={contact.isActive ? themeColors.tint : themeColors.icon} 
                />
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={styles.actionButton}
                onPress={() => removeContact(contact.id)}
              >
                <Ionicons name="trash-outline" size={20} color="#F44336" />
              </TouchableOpacity>
            </View>
          </View>
        ))}
      </View>

      {/* Emergency Info */}
      <View style={[styles.infoSection, { backgroundColor: themeColors.card }] }>
        <Ionicons name="information-circle-outline" size={24} color={themeColors.tint} />
        <Text style={[styles.infoText, { color: themeColors.tint }] }>
          Active contacts will receive emergency alerts with your location when you use the SOS feature.
        </Text>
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
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    margin: 20,
    padding: 15,
    borderRadius: 50,
    elevation: 2,
  boxShadow: '0px 1px 2.22px rgba(0,0,0,0.22)',
  },
  addButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2196F3',
    marginLeft: 10,
  },
  addForm: {
    backgroundColor: 'white',
    margin: 20,
    marginTop: 0,
    padding: 20,
    borderRadius: 50,
    elevation: 2,
  boxShadow: '0px 1px 2.22px rgba(0,0,0,0.22)',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 30,
    padding: 12,
    marginBottom: 15,
    fontSize: 16,
  },
  formButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  cancelButton: {
    flex: 1,
    padding: 12,
    borderRadius: 30,
    borderWidth: 1,
    borderColor: '#ddd',
    marginRight: 10,
    alignItems: 'center',
  },
  cancelButtonText: {
    color: '#666',
    fontWeight: '600',
  },
  saveButton: {
    flex: 1,
    padding: 12,
    borderRadius: 30,
    backgroundColor: '#2196F3',
    marginLeft: 10,
    alignItems: 'center',
  },
  saveButtonText: {
    color: 'white',
    fontWeight: '600',
  },
  contactsList: {
    margin: 20,
    marginTop: 0,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
    color: '#333',
  },
  contactCard: {
    backgroundColor: 'white',
    padding: 15,
    borderRadius: 30,
    marginBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    elevation: 2,
  boxShadow: '0px 1px 2.22px rgba(0,0,0,0.22)',
  },
  contactInfo: {
    flex: 1,
  },
  contactHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 5,
  },
  contactName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 30,
  },
  statusText: {
    fontSize: 12,
    color: 'white',
    fontWeight: '600',
  },
  contactPhone: {
    fontSize: 14,
    color: '#666',
    marginBottom: 3,
  },
  contactRelationship: {
    fontSize: 12,
    color: '#999',
  },
  contactActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  actionButton: {
    padding: 8,
    marginLeft: 5,
  },
  infoSection: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E3F2FD',
    margin: 20,
    padding: 15,
    borderRadius: 50,
  },
  infoText: {
    flex: 1,
    marginLeft: 10,
    fontSize: 14,
    color: '#1976D2',
  },
});