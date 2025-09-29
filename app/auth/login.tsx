import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { loginUser } from '../../utils/api';
import GoogleLoginButton from './GoogleLoginButton';

const LoginScreen = () => {
  const router = useRouter();
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleChange = (name: string, value: string) => {
    setFormData({ ...formData, [name]: value });
  };

  const handleLogin = async () => {
    // Input validation
    let valid = true;
    let newErrors: { email?: string; password?: string } = {};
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
    }
    setErrors(newErrors);
    if (!valid) return;
    setLoading(true);
    try {
      const response = await loginUser(formData);
      await AsyncStorage.setItem('token', response.token);
      Alert.alert('Success', 'Login successful!');
  router.replace('/tabs');
    } catch (error: any) {
      const message = error?.message || error?.response?.data?.message || 'Please check your credentials.';
      Alert.alert('Login Failed', message);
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
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 }}>
        <View style={{ width: '100%', maxWidth: 400, backgroundColor: 'rgba(255,255,255,0.95)', borderRadius: 28, padding: 36, alignItems: 'center', shadowColor: '#2196F3', shadowOpacity: 0.14, shadowRadius: 20, shadowOffset: { width: 0, height: 10 } }}>
          <Ionicons name="lock-closed" size={54} color="#2196F3" style={{ marginBottom: 18 }} />
          <Text style={{ fontSize: 32, fontWeight: 'bold', color: '#2196F3', marginBottom: 10, textAlign: 'center', letterSpacing: 1 }}>Login</Text>
          <Text style={{ fontSize: 16, color: '#666', marginBottom: 24, textAlign: 'center' }}>Welcome back! Please sign in to continue.</Text>
          <TextInput placeholder="Email" placeholderTextColor="#888" style={{ backgroundColor: '#e3f0ff', borderRadius: 14, padding: 16, marginBottom: 16, fontSize: 16, width: '100%', borderWidth: 1, borderColor: '#e3f0ff' }} value={formData.email} onChangeText={(value) => handleChange('email', value)} keyboardType="email-address" autoCapitalize="none" />
          {errors.email ? <Text style={{ color: '#F44336', fontSize: 13, marginBottom: 6, marginLeft: 4 }}>{errors.email}</Text> : null}
          <View style={{ position: 'relative', width: '100%' }}>
            <TextInput placeholder="Password" placeholderTextColor="#888" style={{ backgroundColor: '#e3f0ff', borderRadius: 14, padding: 16, marginBottom: 16, fontSize: 16, width: '100%', borderWidth: 1, borderColor: '#e3f0ff' }} value={formData.password} onChangeText={(value) => handleChange('password', value)} secureTextEntry={!showPassword} />
            <TouchableOpacity style={{ position: 'absolute', right: 16, top: 16, padding: 4, zIndex: 2 }} onPress={() => setShowPassword((v) => !v)}>
              <Text style={{ color: '#2196F3', fontWeight: 'bold' }}>{showPassword ? 'Hide' : 'Show'}</Text>
            </TouchableOpacity>
          </View>
          {errors.password ? <Text style={{ color: '#F44336', fontSize: 13, marginBottom: 6, marginLeft: 4 }}>{errors.password}</Text> : null}
          <TouchableOpacity style={{ backgroundColor: '#2196F3', borderRadius: 14, paddingVertical: 16, alignItems: 'center', marginBottom: 10, width: '100%', flexDirection: 'row', justifyContent: 'center', shadowColor: '#2196F3', shadowOpacity: 0.18, shadowRadius: 8, shadowOffset: { width: 0, height: 4 } }} onPress={handleLogin} disabled={loading}>
            <Ionicons name="log-in" size={22} color="#fff" style={{ marginRight: 8 }} />
            <Text style={{ color: '#fff', fontSize: 18, fontWeight: 'bold', letterSpacing: 0.5 }}>{loading ? 'Logging in...' : 'Login'}</Text>
          </TouchableOpacity>
          <GoogleLoginButton />
          <Text style={{ color: '#2196F3', textAlign: 'center', fontSize: 16, marginTop: 4 }}>
            Forgot password?
          </Text>
          <Text style={{ textAlign: 'center', fontSize: 16, marginTop: 16 }}>
            Don't have an account?{' '}
            <Text style={{ color: '#2196F3', fontWeight: 'bold' }} onPress={() => router.push('/auth/register')}>
              Register
            </Text>
          </Text>
        </View>
      </View>
    </LinearGradient>
  );
};

// Add your styles back here if they are not already in a separate file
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
  container: { flex: 1, justifyContent: 'center', padding: 20, backgroundColor: '#f5f5f5' },
  heading: { fontSize: 32, fontWeight: 'bold', marginBottom: 40, textAlign: 'center' },
  input: { height: 50, borderColor: '#ccc', borderWidth: 1, borderRadius: 8, marginBottom: 15, paddingHorizontal: 15, backgroundColor: '#fff' },
  button: { backgroundColor: '#007bff', padding: 15, borderRadius: 8, alignItems: 'center', marginBottom: 20 },
  buttonText: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
  linkText: { textAlign: 'center', fontSize: 16 },
  link: { color: '#007bff', fontWeight: 'bold' },
});

export default LoginScreen;