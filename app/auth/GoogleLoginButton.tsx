import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as AuthSession from 'expo-auth-session';
import { useRouter } from 'expo-router';
import * as React from 'react';
import { StyleSheet, Text, TouchableOpacity } from 'react-native';

const GOOGLE_CLIENT_ID = '730237209803-5gmv6rrs1javpn90ha2k4vldpio2ktvp.apps.googleusercontent.com'; // <-- Android client ID

export default function GoogleLoginButton() {
  const router = useRouter();
  const redirectUri = 'https://auth.expo.io/@abhishekpandey009/SaferSathiApp';
  console.log('Expo Redirect URI:', redirectUri);
  const [request, response, promptAsync] = AuthSession.useAuthRequest({
    clientId: GOOGLE_CLIENT_ID,
    redirectUri,
    scopes: ['profile', 'email'],
    responseType: 'token',
    usePKCE: false,
  }, {
    authorizationEndpoint: 'https://accounts.google.com/o/oauth2/v2/auth',
  });

  React.useEffect(() => {
    if (response?.type === 'success' && response.params?.access_token) {
      (async () => {
        const res = await fetch('http://10.139.93.199:5000/api/auth/google/callback?access_token=' + response.params.access_token);
        const data = await res.json();
        if (data.token) {
          await AsyncStorage.setItem('token', data.token);
          router.replace('/tabs');
        }
      })();
    }
  }, [response]);

  return (
    <TouchableOpacity style={styles.button} onPress={() => promptAsync()} disabled={!request}>
      <Ionicons name="logo-google" size={22} color="#fff" style={{ marginRight: 8 }} />
      <Text style={styles.text}>Sign in with Google</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    backgroundColor: '#4285F4',
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 24,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 12,
  },
  text: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
