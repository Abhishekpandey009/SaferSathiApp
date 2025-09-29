import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';

// Generic API helper
// Helper to resolve relative URLs to API base
const getDevHostIp = () => {
  // Try modern expoConfig.hostUri first, then legacy manifest.debuggerHost
  const exp: any = (Constants as any)?.expoConfig || {};
  const hostUri: string | undefined = exp.hostUri || (exp as any)?.debuggerHost;
  const legacyHost: string | undefined = (Constants as any)?.manifest?.debuggerHost;
  const source = hostUri || legacyHost;
  if (source && typeof source === 'string') {
    const host = source.split(':')[0];
    if (/^\d+\.\d+\.\d+\.\d+$/.test(host)) return host;
  }
  return null;
};

const API_ORIGIN = (process.env as any)?.EXPO_PUBLIC_API_URL
  || (getDevHostIp() ? `http://${getDevHostIp()}:5000` : undefined)
  || 'http://192.168.1.6:5000';

const AUTH_BASE_URL = `${API_ORIGIN}/api/auth`;
const RIDE_BASE_URL = `${API_ORIGIN}/api/rides`;
const USER_BASE_URL = `${API_ORIGIN}/api/user`;
const SAFETY_BASE_URL = `${API_ORIGIN}/api/safety`;
const NOTIF_BASE_URL = `${API_ORIGIN}/api/notification`;

const resolveUrl = (url: string) => {
  if (/^https?:\/\//.test(url)) return url;
  if (url.startsWith('/rides')) return `${RIDE_BASE_URL}${url.replace('/rides', '')}`;
  if (url.startsWith('/auth')) return `${AUTH_BASE_URL}${url.replace('/auth', '')}`;
  if (url.startsWith('/user')) return `${USER_BASE_URL}${url.replace('/user', '')}`;
  if (url.startsWith('/safety')) return `${SAFETY_BASE_URL}${url.replace('/safety', '')}`;
  if (url.startsWith('/notification')) return `${NOTIF_BASE_URL}${url.replace('/notification', '')}`;
  return `${API_ORIGIN}${url}`;
};

export const api = {
  post: async (url: string, data: any) => {
    const token = await AsyncStorage.getItem('token');
    const response = await fetch(resolveUrl(url), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify(data),
    });
    if (!response.ok) {
      const error = await response.json();
      throw { response: { data: error } };
    }
    return response.json();
  },
  get: async (url: string) => {
    const token = await AsyncStorage.getItem('token');
    const response = await fetch(resolveUrl(url), {
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    });
    if (!response.ok) {
      const error = await response.json();
      throw { response: { data: error } };
    }
    return response.json();
  },
  put: async (url: string, data: any) => {
    const token = await AsyncStorage.getItem('token');
    const response = await fetch(resolveUrl(url), {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify(data),
    });
    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      throw { response: { data: error } };
    }
    return response.json();
  },
};
// api.ts

// -------------------------
// BASE URLs
// -------------------------
// Note: AUTH_BASE_URL & RIDE_BASE_URL already defined above for resolveUrl

// -------------------------
// TYPES
// -------------------------
export interface AuthFormData {
  name?: string;
  email: string;
  password: string;
  phone?: string;
}

export interface RideFormData {
  pickup: string;
  destination: string;
  availableSeats: number;
  pricePerSeat: number;
  time: string; // ISO or 'YYYY-MM-DD HH:mm'
}

export interface RideSearchParams {
  pickup?: string;
  destination?: string;
  time?: string;
}

// -------------------------
// AUTH APIs
// -------------------------
export const registerUser = async (formData: AuthFormData) => {
  const response = await fetch(`${AUTH_BASE_URL}/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(formData),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.message || 'Something went wrong during registration');
  }

  return response.json();
};

export const loginUser = async (formData: AuthFormData) => {
  const response = await fetch(`${AUTH_BASE_URL}/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(formData),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.message || 'Something went wrong during login');
  }

  return response.json();
};

// -------------------------
// RIDE APIs
// -------------------------
export const addRide = async (formData: RideFormData) => {
  // Use generic api helper to include auth token automatically
  return api.post('/rides', formData);
};

export const getRides = async () => {
  const response = await fetch(`${RIDE_BASE_URL}/`);
  if (!response.ok) throw new Error('Failed to fetch rides');
  return response.json();
};

export const joinRide = async (rideId: string) => {
  // In current flow, passengers request a seat on a specific ride
  return api.post(`/rides/${rideId}/request`, {});
};

export const searchRides = async (params: RideSearchParams) => {
  const query = new URLSearchParams(params as any).toString();
  const response = await fetch(`${RIDE_BASE_URL}/${query ? `?${query}` : ''}`);
  if (!response.ok) throw new Error('Failed to search rides');
  return response.json();
};

// -------------------------
// USER APIs
// -------------------------
export const fetchMe = async () => {
  const token = await AsyncStorage.getItem('token');
  if (!token) throw new Error('Not authenticated');
  const response = await fetch(`${USER_BASE_URL}/me`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!response.ok) throw new Error('Failed to load profile');
  return response.json();
};

export const updateMe = async (data: any) => {
  return api.put('/user/me', data);
};