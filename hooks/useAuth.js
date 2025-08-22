// hooks/useAuth.js
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import axios from 'axios';

const API_BASE_URL = 'http://192.168.137.140:5000/api/auth';

export default function useAuth() {
  const router = useRouter();

  const logout = async () => {
    try {
      // optional backend call (you can skip if not needed)
      await axios.post(`${API_BASE_URL}/logout`);

      // clear local token
      await AsyncStorage.removeItem('token');

      // navigate back to login screen
      router.replace('/auth/login');
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  return { logout };
}
