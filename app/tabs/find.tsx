import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

interface Contact {
  id: string;
  name: string;
  phone: string;
  relationship: string;
  isActive: boolean;
}

export default function TrustedContacts() {
  const [contacts, setContacts] = useState<Contact[]>([
    {
      id: '1',
      name: 'Mom',
      phone: '+91 98765 43210',
      relationship: 'Mother',
      isActive: true,
    },
    {
      id: '2',
      name: 'Dad',
      phone: '+91 98765 43211',
      relationship: 'Father',
      isActive: true,
    },
    {
      id: '3',
      name: 'Best Friend',
      phone: '+91 98765 43212',
      relationship: 'Friend',
      isActive: false,
    },
  ]);

  const [showAddContact, setShowAddContact] = useState(false);
  const [newContact, setNewContact] = useState({
    name: '',
    phone: '',
    relationship: '',
  });

  const addContact = () => {
    if (!newContact.name || !newContact.phone) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    const contact: Contact = {
      id: Date.now().toString(),
      name: newContact.name,
      phone: newContact.phone,
      relationship: newContact.relationship || 'Contact',
      isActive: true,
    };

    setContacts([...contacts, contact]);
    setNewContact({ name: '', phone: '', relationship: '' });
    setShowAddContact(false);
    Alert.alert('Success', 'Contact added successfully!');
  };

  const toggleContactStatus = (id: string) => {
    setContacts(contacts.map(contact => 
      contact.id === id ? { ...contact, isActive: !contact.isActive } : contact
    ));
  };

  const removeContact = (id: string) => {
    Alert.alert(
      'Remove Contact',
      'Are you sure you want to remove this contact?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Remove', style: 'destructive', onPress: () => {
          setContacts(contacts.filter(contact => contact.id !== id));
        }}
      ]
    );
  };

  const testContact = (contact: Contact) => {
    Alert.alert('Test Alert', `Test emergency alert would be sent to ${contact.name} at ${contact.phone}`);
  };

  return (
    <ScrollView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Trusted Contacts</Text>
        <Text style={styles.headerSubtitle}>Manage your emergency contact network</Text>
      </View>

      {/* Add Contact Button */}
      <TouchableOpacity 
        style={styles.addButton} 
        onPress={() => setShowAddContact(!showAddContact)}
      >
        <Ionicons name="add-circle-outline" size={24} color="#2196F3" />
        <Text style={styles.addButtonText}>Add New Contact</Text>
      </TouchableOpacity>

      {/* Add Contact Form */}
      {showAddContact && (
        <View style={styles.addForm}>
          <TextInput
            style={styles.input}
            placeholder="Contact Name *"
            value={newContact.name}
            onChangeText={(text) => setNewContact({...newContact, name: text})}
          />
          <TextInput
            style={styles.input}
            placeholder="Phone Number *"
            value={newContact.phone}
            onChangeText={(text) => setNewContact({...newContact, phone: text})}
            keyboardType="phone-pad"
          />
          <TextInput
            style={styles.input}
            placeholder="Relationship (e.g., Mother, Friend)"
            value={newContact.relationship}
            onChangeText={(text) => setNewContact({...newContact, relationship: text})}
          />
          <View style={styles.formButtons}>
            <TouchableOpacity style={styles.cancelButton} onPress={() => setShowAddContact(false)}>
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.saveButton} onPress={addContact}>
              <Text style={styles.saveButtonText}>Add Contact</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Contacts List */}
      <View style={styles.contactsList}>
        <Text style={styles.sectionTitle}>Your Trusted Contacts ({contacts.filter(c => c.isActive).length} active)</Text>
        
        {contacts.map((contact) => (
          <View key={contact.id} style={styles.contactCard}>
            <View style={styles.contactInfo}>
              <View style={styles.contactHeader}>
                <Text style={styles.contactName}>{contact.name}</Text>
                <View style={[styles.statusBadge, { backgroundColor: contact.isActive ? '#4CAF50' : '#FF9800' }]}>
                  <Text style={styles.statusText}>{contact.isActive ? 'Active' : 'Inactive'}</Text>
                </View>
              </View>
              <Text style={styles.contactPhone}>{contact.phone}</Text>
              <Text style={styles.contactRelationship}>{contact.relationship}</Text>
            </View>
            
            <View style={styles.contactActions}>
              <TouchableOpacity 
                style={styles.actionButton}
                onPress={() => testContact(contact)}
              >
                <Ionicons name="send-outline" size={20} color="#2196F3" />
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={styles.actionButton}
                onPress={() => toggleContactStatus(contact.id)}
              >
                <Ionicons 
                  name={contact.isActive ? "toggle" : "toggle-outline"} 
                  size={20} 
                  color={contact.isActive ? "#4CAF50" : "#666"} 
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
      <View style={styles.infoSection}>
        <Ionicons name="information-circle-outline" size={24} color="#2196F3" />
        <Text style={styles.infoText}>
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
    borderRadius: 10,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.22,
    shadowRadius: 2.22,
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
    borderRadius: 10,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.22,
    shadowRadius: 2.22,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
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
    borderRadius: 8,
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
    borderRadius: 8,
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
    borderRadius: 10,
    marginBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.22,
    shadowRadius: 2.22,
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
    borderRadius: 12,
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
    borderRadius: 10,
  },
  infoText: {
    flex: 1,
    marginLeft: 10,
    fontSize: 14,
    color: '#1976D2',
  },
});