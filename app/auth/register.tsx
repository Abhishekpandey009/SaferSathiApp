// abhishekpandey009/safersathiapp/SaferSathiApp-2f8b3d804e9cfadccf6b904e39c5d69e943f4afe/app/auth/register.tsx

import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import * as React from 'react';
import { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { registerUser } from '../../utils/api'; // Correct: Import the api utility


function RegisterScreen() {
  const styles = StyleSheet.create({
    errorText: {
      color: '#F44336',
      fontSize: 13,
      marginBottom: 6,
      marginLeft: 4,
    },
    showHide: {
      position: 'absolute',
      right: 16,
      top: 16,
      padding: 4,
      zIndex: 2,
    },
    container: {
      flexGrow: 1,
      justifyContent: 'center',
      padding: 20,
      backgroundColor: '#f5f5f5',
    },
    heading: {
      fontSize: 32,
      fontWeight: 'bold',
      marginBottom: 40,
      textAlign: 'center',
    },
    input: {
      height: 50,
      borderColor: '#ccc',
      borderWidth: 1,
      borderRadius: 8,
      marginBottom: 15,
      paddingHorizontal: 15,
      backgroundColor: '#fff',
    },
    button: {
      backgroundColor: '#007bff',
      padding: 15,
      borderRadius: 8,
      alignItems: 'center',
      marginBottom: 20,
    },
    buttonText: {
      color: '#fff',
      fontSize: 18,
      fontWeight: 'bold',
    },
    linkText: {
      textAlign: 'center',
      fontSize: 16,
    },
    link: {
      color: '#007bff',
      fontWeight: 'bold',
    },
  });
  const router = useRouter();
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [errors, setErrors] = useState<{ name?: string; phone?: string; email?: string; password?: string; confirmPassword?: string }>({});
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleChange = (name: string, value: string) => {
    setFormData({ ...formData, [name]: value });
  };

  const handleRegister = async () => {
    let valid = true;
    let newErrors: { name?: string; phone?: string; email?: string; password?: string; confirmPassword?: string } = {};
    if (!formData.name) {
      newErrors.name = 'Name is required';
      valid = false;
    }
    if (formData.phone && !/^\d{10}$/.test(formData.phone)) {
      newErrors.phone = 'Phone must be 10 digits';
      valid = false;
    }
    if (!formData.email) {
      newErrors.email = 'Email is required';
      valid = false;
    } else if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(formData.email)) {
      newErrors.email = 'Invalid email format';
      valid = false;
    }
    if (!formData.password) {
      newErrors.password = 'Password is required';
      valid = false;
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
      valid = false;
    }
    if (!formData.confirmPassword) {
      newErrors.confirmPassword = 'Confirm password is required';
      valid = false;
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
      valid = false;
    }
    setErrors(newErrors);
    if (!valid) return;
    setLoading(true);
    const { name, phone, email, password, confirmPassword } = formData;

    if (!name || !email || !password || !confirmPassword) {
      Alert.alert('Error', 'Name, email and password are required');
      setLoading(false);
      return;
    }

    if (password !== confirmPassword) {
      Alert.alert('Error', 'Passwords do not match');
      setLoading(false);
      return;
    }

    try {
      const response = await registerUser({
        name,
        ...(phone ? { phone } : {}),
        email,
        password,
      } as any);
      // Auto-login on successful register if token returned
      if (response?.token) {
        try {
          const AsyncStorage = (await import('@react-native-async-storage/async-storage')).default;
          await AsyncStorage.setItem('token', response.token);
        } catch {}
      }
  Alert.alert('Success', 'Registration successful');
  router.replace('/auth/login');
    } catch (error: any) {
      console.error('Registration error:', error);
      const message = error?.message || error?.response?.data?.message || 'Please try again later';
      Alert.alert('Registration Failed', message);
    }
    setLoading(false);
  };

  return (
      <LinearGradient
        colors={["#2196F3", "#e3f0ff", "#fff"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{ flex: 1 }}
      >
        <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', alignItems: 'center', padding: 24 }}>
          <View style={{ width: '100%', maxWidth: 400, backgroundColor: 'rgba(255,255,255,0.95)', borderRadius: 28, padding: 36, alignItems: 'center', shadowColor: '#2196F3', shadowOpacity: 0.14, shadowRadius: 20, shadowOffset: { width: 0, height: 10 } }}>
            <Ionicons name="person-add" size={54} color="#2196F3" style={{ marginBottom: 18 }} />
            <Text style={{ fontSize: 32, fontWeight: 'bold', color: '#2196F3', marginBottom: 10, textAlign: 'center', letterSpacing: 1 }}>Register</Text>
            <Text style={{ fontSize: 16, color: '#666', marginBottom: 24, textAlign: 'center' }}>Create your account to get started.</Text>
            <TextInput placeholder="Name" placeholderTextColor="#888" style={{ backgroundColor: '#e3f0ff', borderRadius: 14, padding: 16, marginBottom: 16, fontSize: 16, width: '100%', borderWidth: 1, borderColor: '#e3f0ff' }} value={formData.name} onChangeText={(value) => handleChange('name', value)} />
            <TextInput placeholder="Phone Number" placeholderTextColor="#888" style={{ backgroundColor: '#e3f0ff', borderRadius: 14, padding: 16, marginBottom: 16, fontSize: 16, width: '100%', borderWidth: 1, borderColor: '#e3f0ff' }} value={formData.phone} onChangeText={(value) => handleChange('phone', value)} keyboardType="phone-pad" />
            {errors.phone ? <Text style={{ color: '#F44336', fontSize: 13, marginBottom: 6, marginLeft: 4 }}>{errors.phone}</Text> : null}
            <TextInput placeholder="Email" placeholderTextColor="#888" style={{ backgroundColor: '#e3f0ff', borderRadius: 14, padding: 16, marginBottom: 16, fontSize: 16, width: '100%', borderWidth: 1, borderColor: '#e3f0ff' }} value={formData.email} onChangeText={(value) => handleChange('email', value)} keyboardType="email-address" autoCapitalize="none" />
            {errors.email ? <Text style={{ color: '#F44336', fontSize: 13, marginBottom: 6, marginLeft: 4 }}>{errors.email}</Text> : null}
            <View style={{ position: 'relative', width: '100%' }}>
              <TextInput placeholder="Password" placeholderTextColor="#888" style={{ backgroundColor: '#e3f0ff', borderRadius: 14, padding: 16, marginBottom: 16, fontSize: 16, width: '100%', borderWidth: 1, borderColor: '#e3f0ff' }} value={formData.password} onChangeText={(value) => handleChange('password', value)} secureTextEntry={!showPassword} />
              <TouchableOpacity style={{ position: 'absolute', right: 16, top: 16, padding: 4, zIndex: 2 }} onPress={() => setShowPassword((v) => !v)}>
                <Text style={{ color: '#2196F3', fontWeight: 'bold' }}>{showPassword ? 'Hide' : 'Show'}</Text>
              </TouchableOpacity>
            </View>
            {errors.password ? <Text style={{ color: '#F44336', fontSize: 13, marginBottom: 6, marginLeft: 4 }}>{errors.password}</Text> : null}
            <View style={{ position: 'relative', width: '100%' }}>
              <TextInput placeholder="Confirm Password" placeholderTextColor="#888" style={{ backgroundColor: '#e3f0ff', borderRadius: 14, padding: 16, marginBottom: 16, fontSize: 16, width: '100%', borderWidth: 1, borderColor: '#e3f0ff' }} value={formData.confirmPassword} onChangeText={(value) => handleChange('confirmPassword', value)} secureTextEntry={!showConfirmPassword} />
              <TouchableOpacity style={{ position: 'absolute', right: 16, top: 16, padding: 4, zIndex: 2 }} onPress={() => setShowConfirmPassword((v) => !v)}>
                <Text style={{ color: '#2196F3', fontWeight: 'bold' }}>{showConfirmPassword ? 'Hide' : 'Show'}</Text>
              </TouchableOpacity>
            </View>
            {errors.confirmPassword ? <Text style={{ color: '#F44336', fontSize: 13, marginBottom: 6, marginLeft: 4 }}>{errors.confirmPassword}</Text> : null}
            <TouchableOpacity style={{ backgroundColor: '#2196F3', borderRadius: 14, paddingVertical: 16, alignItems: 'center', marginBottom: 10, width: '100%', flexDirection: 'row', justifyContent: 'center', shadowColor: '#2196F3', shadowOpacity: 0.18, shadowRadius: 8, shadowOffset: { width: 0, height: 4 } }} onPress={handleRegister} disabled={loading}>
              <Ionicons name="person-add" size={22} color="#fff" style={{ marginRight: 8 }} />
              <Text style={{ color: '#fff', fontSize: 18, fontWeight: 'bold', letterSpacing: 0.5 }}>{loading ? 'Registering...' : 'Register'}</Text>
            </TouchableOpacity>
            <Text style={{ textAlign: 'center', fontSize: 16, marginTop: 16 }}>
              Already have an account?{' '}
              <Text style={{ color: '#2196F3', fontWeight: 'bold' }} onPress={() => router.push('/auth/login')}>
                Login
              </Text>
            </Text>
          </View>
        </ScrollView>
      </LinearGradient>
    );

}

export default RegisterScreen;