// api.ts

// -------------------------
// BASE URLs
// -------------------------
const AUTH_BASE_URL = 'http://192.168.1.9:5000/api/auth';
const RIDE_BASE_URL = 'http://192.168.1.9:5000/api/rides';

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
  from: string;
  to: string;
  seatsAvailable: number;
  price: number;
  date: string;
}

export interface RideSearchParams {
  from?: string;
  to?: string;
  date?: string;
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
export const addRide = async (formData: RideFormData, token: string) => {
  const response = await fetch(`${RIDE_BASE_URL}/add`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    },
    body: JSON.stringify(formData),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.message || 'Something went wrong adding the ride');
  }

  return response.json();
};

export const getRides = async () => {
  const response = await fetch(`${RIDE_BASE_URL}/`);
  if (!response.ok) throw new Error('Failed to fetch rides');
  return response.json();
};

export const joinRide = async (rideId: string, token: string) => {
  const response = await fetch(`${RIDE_BASE_URL}/join`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    },
    body: JSON.stringify({ rideId }),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.message || 'Something went wrong joining the ride');
  }

  return response.json();
};

export const searchRides = async (params: RideSearchParams) => {
  const query = new URLSearchParams(params as any).toString();
  const response = await fetch(`${RIDE_BASE_URL}/search?${query}`);
  if (!response.ok) throw new Error('Failed to search rides');
  return response.json();
};
