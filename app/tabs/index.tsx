import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';
import Constants from 'expo-constants';
import * as Location from 'expo-location';
import { useRouter } from 'expo-router';
import * as React from 'react';
import { useEffect, useRef, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import { Colors } from '../../constants/Colors';
import { useColorScheme } from '../../hooks/useColorScheme';
import SafetyService from '../../utils/safetyService';

export default function Home() {
  // Search bar state (must be inside component)
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [isLocationSharing, setIsLocationSharing] = useState(false);
  const [userName, setUserName] = useState('User');
  const [batteryLevel, setBatteryLevel] = useState(100);
  const [lastCheckIn, setLastCheckIn] = useState<Date | null>(null);
  const [emergencyContactsCount, setEmergencyContactsCount] = useState(0);
  const [checkingAuth, setCheckingAuth] = useState(true);

  const safetyService = SafetyService.getInstance();
  const router = useRouter();
  const colorScheme = useColorScheme();
  const themeColors = Colors[colorScheme || 'light'];
  const mapRef = useRef<MapView>(null);
  const [hasLocationPermission, setHasLocationPermission] = useState(false);
  const [selectedMarker, setSelectedMarker] = useState<{ latitude: number; longitude: number } | null>(null);
  const searchAbortRef = useRef<AbortController | null>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [currentCoord, setCurrentCoord] = useState<{ latitude: number; longitude: number } | null>(null);
  const GOOGLE_PLACES_KEY = (process.env as any)?.EXPO_PUBLIC_GOOGLE_PLACES_KEY || (Constants as any)?.expoConfig?.extra?.googlePlacesKey;
  const [sessionToken, setSessionToken] = useState<string | null>(null);
  const [userCity, setUserCity] = useState<string | null>(null);
  // India bounds and helpers for hard clamp
  const INDIA_BOUNDS = { minLat: 6.753515, maxLat: 35.5087, minLng: 68.162386, maxLng: 97.395561 };
  const isInIndia = (lat: number, lng: number) => lat >= INDIA_BOUNDS.minLat && lat <= INDIA_BOUNDS.maxLat && lng >= INDIA_BOUNDS.minLng && lng <= INDIA_BOUNDS.maxLng;
  const clampToIndia = (lat: number, lng: number) => ({
    latitude: Math.min(INDIA_BOUNDS.maxLat, Math.max(INDIA_BOUNDS.minLat, lat)),
    longitude: Math.min(INDIA_BOUNDS.maxLng, Math.max(INDIA_BOUNDS.minLng, lng)),
  });
  // Text relevance scoring for OSM/Photon to avoid wrong picks like address streets containing the query
  const norm = (s: string) => (s || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const KW = ['college','university','school','institute','polytechnic','campus','engineering','medical','degree'];
  const COMMON = new Set(['the','and','of','road','rd','street','st','nagar','city','town','village','mandal','district','state','india']);
  const computeScore = (
    query: string,
    label: string,
    opt?: { importance?: number; distanceKm?: number; name?: string; category?: string; type?: string }
  ) => {
    const qn = norm(query);
    const ln = norm(label);
    if (!qn || !ln) return 0;
    const qTokens = qn.split(' ');
    const lTokens = ln.split(' ');
    const qSet = new Set(qTokens);
    let overlap = 0;
    for (const t of qSet) {
      if (t && lTokens.includes(t)) overlap += 1;
    }
    const tokenScore = overlap / Math.max(1, qSet.size); // 0..1
    const phrase = ln.includes(qn) ? 1 : 0; // exact phrase inside label
    const starts = ln.startsWith(qn) ? 0.3 : 0; // starts-with boost
    const kwInQ = KW.some(k => qSet.has(k));
    const kwInL = KW.some(k => lTokens.includes(k));
    const kwBoost = kwInQ && kwInL ? 0.2 : 0;
    // Prefer matches in the entity's proper name vs address text
    const nameNorm = norm(opt?.name || '');
    const nameTokens = nameNorm ? nameNorm.split(' ') : [];
    let nameOverlap = 0;
    for (const t of qSet) {
      if (t && nameTokens.includes(t)) nameOverlap += 1;
    }
    const nameBoost = nameOverlap > 0 ? Math.min(0.7, 0.3 + nameOverlap * 0.2) : 0;
    // Penalize when salient query tokens are missing from the entity name (helps "subhash degree college" vs address-only matches)
    const salientTokens = Array.from(qSet).filter(t => t && !COMMON.has(t));
    const nameMissCount = salientTokens.filter(t => !nameTokens.includes(t)).length;
    const nameMissPenalty = nameMissCount > 0 ? Math.max(-0.6, -0.25 * nameMissCount) : 0;
    // Penalize if only common/address words match (no salient tokens)
    const salientOverlap = Array.from(qSet).some(t => t && !COMMON.has(t) && lTokens.includes(t));
    const salientPenalty = salientOverlap ? 0 : -0.4;
    // Category/type boost for education places
    const catStr = `${opt?.category || ''} ${opt?.type || ''}`.toLowerCase();
    const catBoost = /(college|university|school|institute)/.test(catStr) ? 0.2 : 0;
    const imp = Math.max(0, Math.min(1, (opt?.importance ?? 0)));
    const impBoost = imp * 0.15;
    let distBoost = 0;
    if (typeof opt?.distanceKm === 'number') {
      const d = opt.distanceKm;
      // up to 50km gets up to +0.25, decays linearly
      distBoost = Math.max(0, 1 - Math.min(1, d / 50)) * 0.25;
    }
    return phrase + starts + kwBoost + nameBoost + catBoost + salientPenalty + nameMissPenalty + tokenScore * 0.8 + impBoost + distBoost; // typical range ~-1..3
  };

  // Move function definitions above useEffect
  const loadUserData = async () => {
    try {
      setUserName('User'); // Placeholder
    } catch (error) {
      console.error('Failed to load user data:', error);
    }
  };

  const checkBatteryLevel = async () => {
    try {
      const level = await safetyService.checkBatteryLevel();
      setBatteryLevel(level);
    } catch (error) {
      console.error('Failed to check battery level:', error);
    }
  };

  const loadEmergencyContacts = async () => {
    try {
      const contacts = await safetyService.getEmergencyContacts();
      setEmergencyContactsCount(contacts.filter(c => c.isActive).length);
    } catch (error) {
      console.error('Failed to load emergency contacts:', error);
    }
  };

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const token = await AsyncStorage.getItem('token');
        if (!token) {
          router.replace('/auth/login');
          return;
        }
      } catch (e) {}
      setCheckingAuth(false);
    };
    checkAuth();
    loadUserData();
    checkBatteryLevel();
    loadEmergencyContacts();
  }, []);

  // Try to get current coord without prompting; if already granted, capture once for local biasing
  useEffect(() => {
    (async () => {
      try {
        const perm = await Location.getForegroundPermissionsAsync();
        if (perm.status === 'granted') {
          setHasLocationPermission(true);
          const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
          if (isInIndia(pos.coords.latitude, pos.coords.longitude)) {
            setCurrentCoord({ latitude: pos.coords.latitude, longitude: pos.coords.longitude });
          }
        }
      } catch {}
    })();
  }, []);

  // Reverse geocode city to bias text queries (helps disambiguate duplicate college names across India)
  useEffect(() => {
    (async () => {
      try {
        if (currentCoord) {
          const r = await Location.reverseGeocodeAsync({ latitude: currentCoord.latitude, longitude: currentCoord.longitude });
          const first = Array.isArray(r) && r.length > 0 ? r[0] : undefined;
          const city = first?.city || first?.subregion || first?.district || first?.region || null;
          if (city) setUserCity(city);
        }
      } catch {}
    })();
  }, [currentCoord]);

  // Debounced geocoding suggestions via Nominatim
  useEffect(() => {
    const q = (searchQuery || '').trim();
    if (!q) {
      setSearchResults([]);
      if (debounceRef.current) clearTimeout(debounceRef.current);
      if (searchAbortRef.current) searchAbortRef.current.abort();
      setSessionToken(null);
      return;
    }
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(async () => {
      try {
        if (searchAbortRef.current) searchAbortRef.current.abort();
        const ctrl = new AbortController();
        searchAbortRef.current = ctrl;
  if (GOOGLE_PLACES_KEY) {
          // Generate or reuse a session token for Places billing/session affinity
          const token = sessionToken || Math.random().toString(36).slice(2) + Date.now().toString(36);
          if (!sessionToken) setSessionToken(token);
          const params = new URLSearchParams({
            input: q,
            key: GOOGLE_PLACES_KEY,
            sessiontoken: token,
            language: 'en-IN',
          } as any);
          if (currentCoord) {
            params.append('location', `${currentCoord.latitude},${currentCoord.longitude}`);
            params.append('radius', '50000'); // 50km bias
          }
          // Bias to India for relevance
          params.append('components', 'country:in');
          // Prefer establishments (POIs), then geocode if empty
          params.append('types', 'establishment');
          let url = `https://maps.googleapis.com/maps/api/place/autocomplete/json?${params.toString()}`;
          let resp = await fetch(url, { signal: ctrl.signal });
          let data = await resp.json();
          let predictions = Array.isArray(data?.predictions) ? data.predictions : [];
          if (!predictions.length) {
            params.set('types', 'geocode');
            url = `https://maps.googleapis.com/maps/api/place/autocomplete/json?${params.toString()}`;
            resp = await fetch(url, { signal: ctrl.signal });
            data = await resp.json();
            predictions = Array.isArray(data?.predictions) ? data.predictions : [];
          }
          const mapped = predictions.map((p: any) => ({
            id: p.place_id,
            main_text: p.structured_formatting?.main_text || p.description,
            secondary_text: p.structured_formatting?.secondary_text || '',
            description: p.description,
            source: 'google',
          }));
          setSearchResults(mapped);
        } else {
          // OSM/Nominatim fallback
          const isEducationQuery = /\b(college|degree|university|institute|school|polytechnic)\b/i.test(q);
          const effectiveQ = isEducationQuery && !/\bcollege\b/i.test(q) ? `${q} college` : q;
          const paramsBase: any = { q: effectiveQ, format: 'jsonv2', addressdetails: '1', namedetails: '1', extratags: '1', dedupe: '1', limit: '8', countrycodes: 'in' };
          const headers: any = {
            'Accept': 'application/json',
            'Accept-Language': 'en,hi;q=0.8',
            'User-Agent': 'SaferSathiApp/1.0 (Nominatim usage; contact: app@example.com)'
          };
          const urls: string[] = [];
          // City-biased query first if we know the user's city
          if (userCity) {
            const cityParams = new URLSearchParams({ ...paramsBase, q: `${effectiveQ} ${userCity}` } as any).toString();
            urls.push(`https://nominatim.openstreetmap.org/search?${cityParams}`);
          }
          if (currentCoord) {
            const lat = currentCoord.latitude;
            const lon = currentCoord.longitude;
            const latPad = 0.35;
            const lonPad = 0.35;
            const minLon = (lon - lonPad).toFixed(6);
            const maxLon = (lon + lonPad).toFixed(6);
            const minLat = (lat - latPad).toFixed(6);
            const maxLat = (lat + latPad).toFixed(6);
            const nearParams = new URLSearchParams({
              ...paramsBase,
              viewbox: `${minLon},${maxLat},${maxLon},${minLat}`,
              bounded: '1',
            } as any).toString();
            urls.push(`https://nominatim.openstreetmap.org/search?${nearParams}`);
          }
          const globalParams = new URLSearchParams(paramsBase).toString();
          urls.push(`https://nominatim.openstreetmap.org/search?${globalParams}`);
          const indiaParams = new URLSearchParams({ ...paramsBase, q: `${q} India` } as any).toString();
          urls.push(`https://nominatim.openstreetmap.org/search?${indiaParams}`);

          let results: any[] = [];
          for (let i = 0; i < urls.length; i++) {
            try {
              const resp = await fetch(urls[i], { signal: ctrl.signal, headers });
              if (!resp.ok) continue;
              const data = await resp.json();
              if (Array.isArray(data) && data.length) {
                results = results.concat(data);
              }
            } catch {}
          }
          // Filter strictly to India for Nominatim
          if (Array.isArray(results) && results.length) {
            results = results.filter((r: any) => {
              const cc = (r?.address?.country_code || '').toLowerCase();
              return cc === 'in' || /(^|,\s*)india(,|$)/i.test(r?.display_name || '');
            });
          }
          // Photon as an additional source to enrich candidates
          if ((!results || results.length < 8)) {
            try {
              const p = new URLSearchParams({ q: effectiveQ, lang: 'en', limit: '8' } as any);
              if (currentCoord) {
                p.append('lat', String(currentCoord.latitude));
                p.append('lon', String(currentCoord.longitude));
              }
              if (isEducationQuery) {
                p.append('osm_tag', 'amenity:college');
                p.append('osm_tag', 'amenity:university');
                p.append('osm_tag', 'amenity:school');
              }
              const photonUrl = `https://photon.komoot.io/api/?${p.toString()}`;
              const presp = await fetch(photonUrl, { signal: ctrl.signal, headers: { 'Accept': 'application/json' } });
              if (presp.ok) {
                const pdata = await presp.json();
                const feats = Array.isArray(pdata?.features) ? pdata.features : [];
                const mapped = feats.map((f: any) => {
                  const coords = f?.geometry?.coordinates || [];
                  const lon = coords[0];
                  const lat = coords[1];
                  const props = f?.properties || {};
                  const parts = [props.name, props.city || props.town || props.village, props.state, props.country].filter(Boolean);
                  return {
                    display_name: parts.join(', '),
                    lat: String(lat),
                    lon: String(lon),
                    _countrycode: props?.countrycode,
                    namedetails: { name: props?.name },
                    category: props?.osm_key,
                    type: props?.osm_value,
                  };
                });
                results = results.concat(mapped);
              }
            } catch {}
          }
          // Deduplicate by coordinate + name
          if (Array.isArray(results) && results.length) {
            const seen = new Set<string>();
            results = results.filter((r: any) => {
              const key = `${r.display_name}|${r.lat}|${r.lon}`;
              if (seen.has(key)) return false;
              seen.add(key);
              return true;
            });
          }
          // Filter Photon results to India
          if (Array.isArray(results) && results.length) {
            results = results.filter((r: any) => (r?._countrycode || '').toLowerCase() === 'in' || /(^|,\s*)india(,|$)/i.test(r?.display_name || ''));
          }
          // Score by text relevance first, then distance as tiebreaker
          if (Array.isArray(results)) {
            const toRad = (d: number) => (d * Math.PI) / 180;
            const R = 6371;
            const lat1 = currentCoord?.latitude ?? NaN;
            const lon1 = currentCoord?.longitude ?? NaN;
            const withScore = results.map((r: any) => {
              const la = parseFloat(r.lat), loa = parseFloat(r.lon);
              let dist = Number.isFinite(lat1) && Number.isFinite(lon1) && Number.isFinite(la) && Number.isFinite(loa)
                ? 2 * R * Math.asin(Math.sqrt(
                    Math.sin((toRad(la - lat1)) / 2) ** 2 +
                    Math.cos(toRad(lat1)) * Math.cos(toRad(la)) *
                    Math.sin((toRad(loa - lon1)) / 2) ** 2
                  ))
                : NaN;
              const importance = typeof r.importance === 'number' ? r.importance : undefined;
              const firstName = typeof r.display_name === 'string' ? r.display_name.split(',')[0] : '';
              const score = computeScore(q, r.display_name || '', {
                importance,
                distanceKm: Number.isFinite(dist) ? dist : undefined,
                name: r.namedetails?.name || r.name || firstName,
                category: r.category || r.class,
                type: r.type,
              });
              return { ...r, __score: score, __dist: Number.isFinite(dist) ? dist : 1e9 };
            });
            withScore.sort((a: any, b: any) => {
              if (b.__score !== a.__score) return b.__score - a.__score;
              return a.__dist - b.__dist;
            });
            setSearchResults(withScore);
          } else {
            setSearchResults([]);
          }
        }
      } catch (e) {
        if ((e as any)?.name === 'AbortError') return;
        // ignore errors silently for UX
      }
    }, 350);
  }, [searchQuery, currentCoord]);

  useFocusEffect(
    React.useCallback(() => {
      loadEmergencyContacts();
    }, [])
  );

  if (checkingAuth) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: themeColors.background }}>
        <Text style={{ color: themeColors.text }}>Checking authentication...</Text>
      </View>
    );
  }

  const handleSOS = () => {
    Alert.alert(
      'Emergency SOS',
      'Are you sure you want to send an emergency alert to your trusted contacts?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Send SOS', style: 'destructive', onPress: sendSOSAlert }
      ]
    );
  };

  const sendSOSAlert = async () => {
    try {
      const success = await safetyService.sendSOSAlert();
      if (success) {
        Alert.alert('SOS Sent!', 'Emergency alert sent to your trusted contacts with your current location.');
      } else {
        Alert.alert('Failed', 'Failed to send SOS alert. Please check your emergency contacts.');
      }
    } catch (error) {
      Alert.alert('Error', 'Something went wrong while sending the SOS alert.');
    }
  };

  const centerOnUser = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission needed', 'Location permission is required to show your position.');
        return;
      }
      setHasLocationPermission(true);
      const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
      const lat = pos.coords.latitude;
      const lng = pos.coords.longitude;
      if (!isInIndia(lat, lng)) {
        Alert.alert('Outside India', 'This app limits map navigation to India.');
        mapRef.current?.animateToRegion({ latitude: 28.6139, longitude: 77.2090, latitudeDelta: 0.05, longitudeDelta: 0.05 }, 800);
        return;
      }
      const region = { latitude: lat, longitude: lng, latitudeDelta: 0.015, longitudeDelta: 0.015 };
      mapRef.current?.animateToRegion(region, 800);
    } catch (e) {
      Alert.alert('Location error', 'Unable to fetch your current location.');
    }
  };

  const toggleLocationSharing = async () => {
    try {
      if (isLocationSharing) {
        await safetyService.stopLocationSharing();
        setIsLocationSharing(false);
        Alert.alert('Location Sharing Stopped', 'Your location is no longer being shared.');
      } else {
        const success = await safetyService.startLocationSharing();
        if (success) {
          setIsLocationSharing(true);
          Alert.alert('Location Sharing Started', 'Your location is now being shared with trusted contacts.');
        } else {
          Alert.alert('Permission Required', 'Location permission is required for this feature.');
        }
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to toggle location sharing.');
    }
  };

  const handleQuickCheckIn = async () => {
    try {
      await safetyService.confirmCheckIn();
      setLastCheckIn(new Date());
      Alert.alert('Check-in Sent', 'Your safety status has been shared with your contacts.');
    } catch (error) {
      Alert.alert('Error', 'Failed to send check-in.');
    }
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: themeColors.background }] }>
      {/* Gradient Header */}
  <View style={{ height: 160, marginBottom: -30, zIndex: 2 }}>
    <View style={{ position: 'absolute', width: '100%', height: '100%', zIndex: 0 }}>
      <View style={{ flex: 1, backgroundColor: '#2196F3', borderBottomLeftRadius: 40, borderBottomRightRadius: 40 }} />
    </View>
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', paddingTop: 40, position: 'relative', zIndex: 1 }}>
      <View pointerEvents="none" style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        borderTopLeftRadius: 40,
        borderTopRightRadius: 40,
        backgroundColor: 'rgba(0,0,0,0.18)',
        zIndex: 1,
      }} />
      <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 20 }}>
        <Ionicons name="shield-checkmark" size={48} color="white" style={{ marginRight: 12 }} />
        <View>
          <Text style={{ fontSize: 26, fontWeight: 'bold', color: '#fff', textShadowColor: 'rgba(0,0,0,0.25)', textShadowOffset: {width: 0, height: 2}, textShadowRadius: 4 }}>
            Welcome back, {userName}!
          </Text>
          <Text style={{ fontSize: 16, color: 'white', opacity: 0.9 }}>Your safety is our priority 🛡️</Text>
        </View>
      </View>
    </View>
  </View>

  {/* Search Bar - Positioned overlapping header and map */}
  <View
    style={{
      position: 'absolute',
      top: 130,
      left: 0,
      right: 0,
      zIndex: 10,
      alignItems: 'center',
      width: '100%',
    }}
    pointerEvents="box-none"
  >
    <View
      style={{
        width: '90%',
        backgroundColor: '#fff',
        borderRadius: 30,
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 18,
        paddingVertical: 10,
        elevation: 4,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.15,
        shadowRadius: 4,
      }}
    >
      <Ionicons name="search-outline" size={22} color="#888" style={{ marginRight: 8 }} />
      <TextInput
        style={{ color: '#222', fontSize: 16, flex: 1 }}
        placeholder="Search destination, address or place"
        placeholderTextColor="#888"
        value={searchQuery}
        onChangeText={setSearchQuery}
        onSubmitEditing={() => {
          // If there is at least one result, center to it
          if (searchResults && searchResults.length > 0) {
            const r: any = searchResults[0];
            if (r.source === 'google' && GOOGLE_PLACES_KEY) {
              (async () => {
                const pid = r.id || r.place_id;
                if (!pid) return;
                const token = sessionToken || Math.random().toString(36).slice(2) + Date.now().toString(36);
                if (!sessionToken) setSessionToken(token);
                const params = new URLSearchParams({ place_id: String(pid), key: GOOGLE_PLACES_KEY, sessiontoken: token, fields: 'geometry,name,formatted_address', language: 'en-IN' } as any);
                const url = `https://maps.googleapis.com/maps/api/place/details/json?${params.toString()}`;
                const resp = await fetch(url);
                const data = await resp.json();
                const loc = data?.result?.geometry?.location;
                if (loc && Number.isFinite(loc.lat) && Number.isFinite(loc.lng) && isInIndia(loc.lat, loc.lng)) {
                  const region = { latitude: loc.lat, longitude: loc.lng, latitudeDelta: 0.02, longitudeDelta: 0.02 };
                  setSelectedMarker({ latitude: loc.lat, longitude: loc.lng });
                  mapRef.current?.animateToRegion(region, 800);
                  setSearchQuery(r.description || r.main_text);
                  setSearchResults([]);
                } else {
                  Alert.alert('Not in India', 'Search is limited to India.');
                }
                setSessionToken(null);
              })();
            } else if (typeof r.lat !== 'undefined' && typeof r.lon !== 'undefined') {
              const lat = parseFloat(r.lat);
              const lon = parseFloat(r.lon);
              if (Number.isFinite(lat) && Number.isFinite(lon) && isInIndia(lat, lon)) {
                const region = { latitude: lat, longitude: lon, latitudeDelta: 0.02, longitudeDelta: 0.02 };
                setSelectedMarker({ latitude: lat, longitude: lon });
                mapRef.current?.animateToRegion(region, 800);
                setSearchQuery(r.display_name);
                setSearchResults([]);
              } else {
                Alert.alert('Not in India', 'Search is limited to India.');
              }
            }
          }
        }}
        autoCorrect={false}
        autoCapitalize="none"
      />
    </View>
  {searchQuery.length > 0 && (
      <View
        style={{
          width: '90%',
          backgroundColor: '#fff',
          borderRadius: 16,
          marginTop: 4,
          elevation: 3,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 1 },
          shadowOpacity: 0.12,
          shadowRadius: 2,
          maxHeight: 180,
        }}
      >
        {searchResults.length > 0 ? searchResults.map((result: any, idx: number) => (
          <TouchableOpacity
            key={(result.id || result.place_id || result.display_name || result.description || 'res') + idx}
            style={{
              paddingVertical: 10,
              paddingHorizontal: 16,
              borderBottomWidth: idx !== searchResults.length - 1 ? 1 : 0,
              borderBottomColor: '#eee',
            }}
            onPress={() => {
              const handleOSM = () => {
                const lat = parseFloat(result.lat);
                const lon = parseFloat(result.lon);
                if (!Number.isFinite(lat) || !Number.isFinite(lon) || !isInIndia(lat, lon)) {
                  Alert.alert('Not in India', 'Search is limited to India.');
                  return;
                }
                setSearchQuery(result.display_name);
                setSearchResults([]);
                const region = { latitude: lat, longitude: lon, latitudeDelta: 0.02, longitudeDelta: 0.02 };
                mapRef.current?.animateToRegion(region, 800);
                setSelectedMarker({ latitude: lat, longitude: lon });
                setSessionToken(null); // end session
              };
              const handleGoogle = async () => {
                try {
                  const pid = result.id || result.place_id;
                  if (!pid || !GOOGLE_PLACES_KEY) return;
                  const token = sessionToken || Math.random().toString(36).slice(2) + Date.now().toString(36);
                  if (!sessionToken) setSessionToken(token);
                  const params = new URLSearchParams({
                    place_id: String(pid),
                    key: GOOGLE_PLACES_KEY,
                    sessiontoken: token,
                    fields: 'geometry,name,formatted_address',
                    language: 'en-IN'
                  } as any);
                  const url = `https://maps.googleapis.com/maps/api/place/details/json?${params.toString()}`;
                  const resp = await fetch(url);
                  const data = await resp.json();
                  const loc = data?.result?.geometry?.location;
                  if (loc && Number.isFinite(loc.lat) && Number.isFinite(loc.lng) && isInIndia(loc.lat, loc.lng)) {
                    const region = { latitude: loc.lat, longitude: loc.lng, latitudeDelta: 0.02, longitudeDelta: 0.02 };
                    setSearchQuery(result.description || result.main_text);
                    setSearchResults([]);
                    mapRef.current?.animateToRegion(region, 800);
                    setSelectedMarker({ latitude: loc.lat, longitude: loc.lng });
                  } else {
                    Alert.alert('Not in India', 'Search is limited to India.');
                  }
                } finally {
                  setSessionToken(null); // end session after selection
                }
              };
              if (result.source === 'google') {
                handleGoogle();
              } else if (typeof result.lat !== 'undefined' && typeof result.lon !== 'undefined') {
                handleOSM();
              } else {
                // default fallback
                handleOSM();
              }
            }}
          >
            {result.source === 'google' ? (
              <View>
                <Text style={{ color: '#222', fontSize: 15 }}>{result.main_text}</Text>
                {!!result.secondary_text && (
                  <Text style={{ color: '#777', fontSize: 12 }}>{result.secondary_text}</Text>
                )}
              </View>
            ) : (
              <View>
                <Text style={{ color: '#222', fontSize: 15 }} numberOfLines={1}>
                  {(typeof result.display_name === 'string' ? result.display_name.split(',')[0] : result.display_name) || 'Place'}
                </Text>
                {typeof result.display_name === 'string' && result.display_name.includes(',') ? (
                  <Text style={{ color: '#777', fontSize: 12 }} numberOfLines={1}>
                    {result.display_name.substring(result.display_name.indexOf(',') + 1).trim()}
                  </Text>
                ) : null}
              </View>
            )}
          </TouchableOpacity>
        )) : (
          <View style={{ paddingVertical: 12, paddingHorizontal: 16 }}>
            <Text style={{ color: '#666' }}>No results found. Try full name (e.g., "MPGI College") or tap the locate button to bias nearby results.</Text>
          </View>
        )}
        {searchResults.length > 0 && searchResults.some((r: any) => r.source === 'google') && (
          <View style={{ paddingVertical: 6, paddingHorizontal: 12, alignItems: 'flex-end' }}>
            <Text style={{ color: '#999', fontSize: 10 }}>Powered by Google</Text>
          </View>
        )}
      </View>
    )}
  </View>


      {/* Map View with Current Location Button */}
      <View style={{ width: '100%', height: 350, marginTop: -30, borderRadius: 16, overflow: 'hidden', position: 'relative' }}>
        <MapView
          ref={mapRef}
          style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}
          initialRegion={{
            latitude: 28.6139, // New Delhi
            longitude: 77.2090,
            latitudeDelta: 0.05,
            longitudeDelta: 0.05,
          }}
          showsUserLocation={hasLocationPermission}
          onRegionChangeComplete={(region) => {
            const clamped = clampToIndia(region.latitude, region.longitude);
            if (Math.abs(clamped.latitude - region.latitude) > 1e-4 || Math.abs(clamped.longitude - region.longitude) > 1e-4) {
              mapRef.current?.animateToRegion({ ...region, latitude: clamped.latitude, longitude: clamped.longitude }, 200);
            }
          }}
        >
          {/* Optional: Add a marker */}
          {selectedMarker ? (
            <Marker coordinate={selectedMarker} />
          ) : (
            <Marker coordinate={{ latitude: 28.6139, longitude: 77.2090 }} />
          )}
        </MapView>
        <TouchableOpacity onPress={centerOnUser} activeOpacity={0.8} style={styles.myLocationBtn}>
          <Ionicons name="locate" size={22} color="#1e88e5" />
        </TouchableOpacity>
      </View>

      {/* Quick Actions */}
      <View style={styles.quickActions}>
        <Text style={[styles.sectionTitle,{color: themeColors.text}]}>Quick Actions</Text>
  <View style={{ gap: 12 }}>
          {/* Share Location */}
          <TouchableOpacity style={[styles.actionButton, { backgroundColor: themeColors.card }]} onPress={toggleLocationSharing}>
            <Ionicons
              name={isLocationSharing ? "location" : "location-outline"}
              size={24}
              color={isLocationSharing ? "#4CAF50" : "#666"}
            />
            <View style={{ flex: 1 }}>
              <Text style={[styles.actionText, { color: themeColors.text }]}>
                {isLocationSharing ? 'Stop Location Sharing' : 'Share Location'}
              </Text>
              <Text style={[styles.actionSubtext, { color: themeColors.text }]}>
                {isLocationSharing ? 'Currently sharing with contacts' : 'Share with trusted contacts'}
              </Text>
            </View>
          </TouchableOpacity>
          {/* Create Ride (Driver) */}
          <TouchableOpacity style={[styles.actionButton, { backgroundColor: themeColors.card }]} onPress={() => router.push('/tabs/CreateRideScreen')}>
            <Ionicons name="car-outline" size={24} color="#666" />
            <View style={{ flex: 1 }}>
              <Text style={[styles.actionText, { color: themeColors.text }]}>Offer a Ride</Text>
              <Text style={[styles.actionSubtext, { color: themeColors.text }]}>Create a new ride as driver</Text>
            </View>
          </TouchableOpacity>

          {/* Search Rides (Passenger) */}
          <TouchableOpacity style={[styles.actionButton, { backgroundColor: themeColors.card }]} onPress={() => router.push('/tabs/SearchRideScreen')}>
            <Ionicons name="search-outline" size={24} color="#666" />
            <View style={{ flex: 1 }}>
              <Text style={[styles.actionText, { color: themeColors.text }]}>Find a Ride</Text>
              <Text style={[styles.actionSubtext, { color: themeColors.text }]}>Search rides near you</Text>
            </View>
          </TouchableOpacity>

          {/* My Rides (Driver management) */}
          <TouchableOpacity style={[styles.actionButton, { backgroundColor: themeColors.card }]} onPress={() => router.push('/tabs/MyRidesScreen')}>
            <Ionicons name="list-outline" size={24} color="#666" />
            <View style={{ flex: 1 }}>
              <Text style={[styles.actionText, { color: themeColors.text }]}>My Rides</Text>
              <Text style={[styles.actionSubtext, { color: themeColors.text }]}>View and manage your rides</Text>
            </View>
          </TouchableOpacity>

          {/* Manage Contacts */}
          <TouchableOpacity style={[styles.actionButton, { backgroundColor: themeColors.card }]} onPress={() => router.navigate('/tabs/find')}>
            <Ionicons name="people-outline" size={24} color="#666" />
            <View style={{ flex: 1 }}>
              <Text style={[styles.actionText, { color: themeColors.text }]}>Manage Contacts</Text>
              <Text style={[styles.actionSubtext, { color: themeColors.text }]}>Add or edit trusted contacts</Text>
            </View>
          </TouchableOpacity>

          {/* Schedule Check-in */}
          <TouchableOpacity style={[styles.actionButton, { backgroundColor: themeColors.card }]} onPress={() => router.navigate('/tabs/profile')}>
            <Ionicons name="time-outline" size={24} color="#666" />
            <View style={{ flex: 1 }}>
              <Text style={[styles.actionText, { color: themeColors.text }]}>Schedule Check-in</Text>
              <Text style={[styles.actionSubtext, { color: themeColors.text }]}>Set automatic safety check-ins</Text>
            </View>
          </TouchableOpacity>

          {/* Safe Route */}
          <TouchableOpacity style={[styles.actionButton, { backgroundColor: themeColors.card }]} onPress={() => router.navigate('/tabs/offer')}>
            <Ionicons name="navigate-outline" size={24} color="#666" />
            <View style={{ flex: 1 }}>
              <Text style={[styles.actionText, { color: themeColors.text }]}>Safe Route</Text>
              <Text style={[styles.actionSubtext, { color: themeColors.text }]}>Get safer route suggestions</Text>
            </View>
          </TouchableOpacity>
        </View>
      </View>

      {/* Status Section */}
      <View style={[styles.statusSection, { backgroundColor: themeColors.card }]}> 
        <Text style={[styles.sectionTitle, { color: themeColors.text }]}>Safety Status</Text>
        <View style={styles.statusItem}>
          <Ionicons name="shield-checkmark" size={20} color="#4CAF50" />
          <Text style={[styles.statusText, { color: themeColors.text }]}>All systems active</Text>
        </View>
        <View style={styles.statusItem}>
          <Ionicons name="people" size={20} color="#4CAF50" />
          <Text style={[styles.statusText, { color: themeColors.text }]}>{emergencyContactsCount} trusted contacts available</Text>
        </View>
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
  welcomeText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 5,
  },
  safetyText: {
    fontSize: 16,
    color: 'white',
    opacity: 0.9,
  },
  sosButton: {
    backgroundColor: '#F44336',
    margin: 20,
    borderRadius: 200,
    padding: 30,
    alignItems: 'center',
    elevation: 5,
    // boxShadow is not supported in React Native, use elevation for Android and shadow props for iOS
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  sosText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
    marginTop: 10,
  },
  sosSubtext: {
    fontSize: 14,
    color: 'white',
    opacity: 0.9,
    marginTop: 5,
  },
  quickActions: {
    margin: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 15,
    color: '#333',
  },
  actionButton: {
    backgroundColor: 'white',
    padding: 15,
    borderRadius: 30, // Make buttons rounder
    marginBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.22,
    shadowRadius: 2.22,
  },
  actionText: {
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 15,
    flex: 1,
    color: '#333',
  },
  actionSubtext: {
    fontSize: 12,
    color: '#666',
    marginLeft: 15,
    flex: 1,
    marginTop: 2,
  },
  statusSection: {
    margin: 20,
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 30, // Make status section rounder
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.22,
    shadowRadius: 2.22,
  },
  statusItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  statusText: {
    marginLeft: 10,
    fontSize: 16,
    color: '#333',
  },
  myLocationBtn: {
    position: 'absolute',
    right: 12,
    bottom: 12,
    backgroundColor: '#fff',
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
  },
});