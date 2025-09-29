import * as Location from 'expo-location';
import { useLocalSearchParams } from 'expo-router';
import * as React from 'react';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Alert, Button, Keyboard, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import { useThemeContext } from '../../components/ThemeContext';
import { api, fetchMe } from '../../utils/api';

interface RideDetails {
  _id: string;
  pickup: string;
  destination: string;
  time: string;
  availableSeats: number;
  pricePerSeat: number;
  started?: boolean;
  ended?: boolean;
  status?: string;
  paymentStatus?: 'pending' | 'paid';
  driverAvgRating?: number | null;
  driverRatingCount?: number;
  driver?: {
    _id: string;
    name: string;
    vehicleNo?: string;
  };
  passengers?: { _id?: string; name: string }[];
  bookings?: { _id: string; status: 'pending' | 'accepted' | 'rejected'; passenger: { _id: string; name: string } }[];
}

interface LiveLocationsResp {
  driverLocation?: { lat: number; lng: number } | null;
  passengerLocations?: { passenger: { _id: string; name?: string } | string; lat: number; lng: number }[];
  started?: boolean;
  ended?: boolean;
}

interface SplitRespItem {
  passenger: { _id: string; name?: string };
  owes: number;
  paidAmount: number;
  due: number;
  paid: boolean;
}

interface SplitResp {
  pricePerSeat: number;
  acceptedCount: number;
  items: SplitRespItem[];
  totals: { totalFare: number; totalPaid: number; totalDue: number };
  myShare: number;
  myPaidAmount: number;
}

export default function RideDetailsScreen() {
  const { themeColors } = useThemeContext();
  const params = useLocalSearchParams<{ id?: string }>();
  const id = typeof params.id === 'string' ? params.id : Array.isArray(params.id) ? params.id[0] : undefined;
  const scrollRef = useRef<ScrollView>(null);
  const [ride, setRide] = useState<RideDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [me, setMe] = useState<{ _id: string; name?: string } | null>(null);
  const [lat, setLat] = useState('');
  const [lng, setLng] = useState('');
  const [rating, setRating] = useState<number>(5);
  const [comment, setComment] = useState('');
  const [kbHeight, setKbHeight] = useState(0);
  const ratingSectionRef = useRef<View>(null);
  const [ratingY, setRatingY] = useState<number | null>(null);
  const [pendingScrollToRating, setPendingScrollToRating] = useState(false);
  const mapRef = useRef<MapView>(null);
  const [hasLocPerm, setHasLocPerm] = useState(false);
  const [liveDriver, setLiveDriver] = useState<{ lat: number; lng: number } | null>(null);
  const [livePassengers, setLivePassengers] = useState<Array<{ id: string; name?: string; lat: number; lng: number }>>([]);
  const [trackPassenger, setTrackPassenger] = useState(false);
  const [trackDriver, setTrackDriver] = useState(false);
  const [split, setSplit] = useState<SplitResp | null>(null);
  const [splitLoading, setSplitLoading] = useState(false);

  const isValidCoord = (lat: any, lng: any) => Number.isFinite(lat) && Number.isFinite(lng);

  // Compute identity and booking status early so hooks can use them safely
  const driverId = ride && (ride.driver && typeof (ride.driver as any) === 'object' ? (ride.driver as any)._id : (ride.driver as any));
  const meId = (me as any)?._id || (me as any)?.id;
  const isDriver = !!(meId && driverId && String(driverId) === String(meId));
  const isPassenger = !!(meId && ride?.passengers && ride.passengers.some(p => String((p as any)._id || p) === String(meId)));
  const myBooking = meId && ride?.bookings ? ride.bookings.find(b => String((b.passenger as any)?._id || b.passenger) === String(meId)) : undefined;
  const myBookingStatus: 'pending' | 'accepted' | 'rejected' | 'none' = isPassenger ? 'accepted' : (myBooking ? myBooking.status : 'none');
  const canRate = !!(ride?.ended && isPassenger);

  useEffect(() => {
    const fetchRide = async () => {
      if (!id) {
        setLoading(false);
        return;
      }
      try {
        const [meRes, rideRes] = await Promise.all([
          fetchMe().catch(() => null),
          api.get(`/rides/${id}`)
        ]);
        if (meRes) setMe(meRes);
        const res = rideRes;
        setRide(res);
      } catch (err) {
        Alert.alert('Error', 'Could not fetch ride details');
      }
      setLoading(false);
    };
    fetchRide();
  }, [id]);

  const loadSplit = async () => {
    if (!id) return;
    try {
      setSplitLoading(true);
      const s = await api.get(`/rides/${id}/split`);
      setSplit(s);
    } catch {
      // ignore split load errors silently
    } finally {
      setSplitLoading(false);
    }
  };

  useEffect(() => {
    loadSplit();
    // re-load when ride payment status changes or passengers list updates
  }, [id, ride?.paymentStatus, ride?.passengers?.length]);

  useEffect(() => {
    const showSub = Keyboard.addListener(Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow', (e: any) => {
      const h = e?.endCoordinates?.height || 0;
      setKbHeight(h);
      // give keyboard time to animate then ensure end is visible
      setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 50);
    });
    const hideSub = Keyboard.addListener(Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide', () => setKbHeight(0));
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  // Ask for location permissions lazily
  const ensureLocationPerm = async (): Promise<boolean> => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      const granted = status === 'granted';
      setHasLocPerm(granted);
      if (!granted) Alert.alert('Permission needed', 'Location permission is required for live tracking.');
      return granted;
    } catch {
      Alert.alert('Permission error', 'Unable to request location permission.');
      return false;
    }
  };

  // Poll live locations to render markers
  useEffect(() => {
    if (!id) return;
  let timer: ReturnType<typeof setInterval> | null = null;
    const fetchLive = async () => {
      try {
        const res = await api.get(`/rides/${id}/live`) as LiveLocationsResp;
        const dRaw = res.driverLocation || null;
        const dLat = dRaw?.lat != null ? Number(dRaw.lat) : NaN;
        const dLng = dRaw?.lng != null ? Number(dRaw.lng) : NaN;
        const d = dRaw && isValidCoord(dLat, dLng) ? { lat: dLat, lng: dLng } : null;
        setLiveDriver(d);
        const pls = (res.passengerLocations || [])
          .map(p => ({
            id: typeof p.passenger === 'string' ? p.passenger : (p.passenger as any)._id,
            name: typeof p.passenger === 'string' ? undefined : (p.passenger as any).name,
            lat: Number(p.lat),
            lng: Number(p.lng),
          }))
          .filter(p => isValidCoord(p.lat, p.lng));
        setLivePassengers(pls);
        // Fit map to markers if available
        const coords: Array<{ latitude: number; longitude: number }> = [];
        if (d && isValidCoord(d.lat, d.lng)) coords.push({ latitude: d.lat, longitude: d.lng });
        pls.forEach(p => coords.push({ latitude: p.lat, longitude: p.lng }));
        if (coords.length >= 1) {
          if (coords.length === 1) {
            mapRef.current?.animateToRegion({ latitude: coords[0].latitude, longitude: coords[0].longitude, latitudeDelta: 0.02, longitudeDelta: 0.02 }, 600);
          } else {
            mapRef.current?.fitToCoordinates(coords, { edgePadding: { top: 40, right: 40, bottom: 40, left: 40 }, animated: true });
          }
        }
      } catch {
        // ignore temporary network errors
      }
    };
    fetchLive();
    timer = setInterval(fetchLive, 5000);
    return () => { if (timer) clearInterval(timer); };
  }, [id]);

  // Passenger: share location when accepted
  useEffect(() => {
    if (!id || !isPassenger || myBookingStatus !== 'accepted' || (ride && ride.ended)) return;
  let interval: ReturnType<typeof setInterval> | null = null;
    const start = async () => {
      if (!trackPassenger) return;
      const ok = hasLocPerm || await ensureLocationPerm();
      if (!ok) return;
      const sendOnce = async () => {
        try {
          const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
          await api.post(`/rides/${id}/passenger/location`, { lat: pos.coords.latitude, lng: pos.coords.longitude });
        } catch {
          // ignore
        }
      };
      await sendOnce();
  interval = setInterval(sendOnce, 7000);
    };
    start();
    return () => { if (interval) clearInterval(interval); };
  }, [id, isPassenger, myBookingStatus, ride?.ended, trackPassenger, hasLocPerm]);

  // Driver: share location when tracking enabled
  useEffect(() => {
    if (!id || !isDriver || (ride && ride.ended)) return;
  let interval: ReturnType<typeof setInterval> | null = null;
    const start = async () => {
      if (!trackDriver) return;
      const ok = hasLocPerm || await ensureLocationPerm();
      if (!ok) return;
      const sendOnce = async () => {
        try {
          const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
          await api.post(`/rides/${id}/location`, { lat: pos.coords.latitude, lng: pos.coords.longitude });
        } catch {
          // ignore
        }
      };
      await sendOnce();
  interval = setInterval(sendOnce, 7000);
    };
    start();
    return () => { if (interval) clearInterval(interval); };
  }, [id, isDriver, ride?.ended, trackDriver, hasLocPerm]);

  if (loading) {
    return <ActivityIndicator style={{ flex: 1 }} size="large" color={themeColors.tint} />;
  }

  if (!ride) {
    return (
      <View style={styles.container}>
        <Text style={{ color: themeColors.text }}>
          {id ? 'Ride not found.' : 'Invalid ride. No ID provided.'}
        </Text>
      </View>
    );
  }

  // Using early-computed identity/role vars above

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: themeColors.background }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.select({ ios: 80, android: 0 })}
    >
      <ScrollView
        ref={scrollRef}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[styles.scrollContent, { backgroundColor: themeColors.background, paddingBottom: 32 + kbHeight }]}
        onContentSizeChange={() => {
          if (pendingScrollToRating) {
            if (ratingY != null) {
              setTimeout(() => scrollRef.current?.scrollTo({ y: Math.max(0, ratingY - 24), animated: true }), 0);
            } else {
              scrollRef.current?.scrollToEnd({ animated: true });
            }
          }
        }}
      > 
      <Text style={[styles.title, { color: themeColors.text }]}>Ride Details</Text>
      <Text style={[styles.label, { color: themeColors.text }]}>From: <Text style={styles.value}>{ride.pickup}</Text></Text>
      <Text style={[styles.label, { color: themeColors.text }]}>To: <Text style={styles.value}>{ride.destination}</Text></Text>
      <Text style={[styles.label, { color: themeColors.text }]}>Time: <Text style={styles.value}>{new Date(ride.time).toLocaleString()}</Text></Text>
      <Text style={[styles.label, { color: themeColors.text }]}>Seats Available: <Text style={styles.value}>{ride.availableSeats}</Text></Text>
      <Text style={[styles.label, { color: themeColors.text }]}>Price per Seat: <Text style={styles.value}>₹{ride.pricePerSeat}</Text></Text>
      <Text style={[styles.label, { color: themeColors.text }]}>Driver: <Text style={styles.value}>{ride.driver?.name}</Text></Text>
      <Text style={[styles.label, { color: themeColors.text }]}>Vehicle No: <Text style={styles.value}>{ride.driver?.vehicleNo || '-'}</Text></Text>
      {typeof ride.driverAvgRating !== 'undefined' ? (
        <Text style={[styles.label, { color: themeColors.text }]}>Driver Rating: <Text style={styles.value}>{ride.driverAvgRating ? ride.driverAvgRating.toFixed(1) : '—'} ({ride.driverRatingCount || 0})</Text></Text>
      ) : null}
      <Text style={[styles.label, { color: themeColors.text }]}>Status: <Text style={styles.value}>{ride.status || (ride.ended ? 'completed' : ride.started ? 'ongoing' : 'active')}</Text></Text>
  <Text style={[styles.label, { color: themeColors.text }]}>Payment: <Text style={styles.value}>{ride.paymentStatus || 'pending'}</Text></Text>
      <Text style={[styles.label, { color: themeColors.text }]}>Passengers:</Text>
      {ride.passengers && ride.passengers.length > 0 ? (
        ride.passengers.map((p, idx) => (
          <Text key={idx} style={[styles.value, { color: themeColors.textSecondary }]}>{p.name}</Text>
        ))
      ) : (
        <Text style={[styles.value, { color: themeColors.textSecondary }]}>No passengers yet.</Text>
      )}
      <View style={{ height: 16 }} />

      {/* Live navigation map (driver and passengers) */}
      <View style={{ height: 220, borderRadius: 12, overflow: 'hidden', marginBottom: 12, borderWidth: 1, borderColor: themeColors.icon }}>
        <MapView ref={mapRef} style={{ flex: 1 }}>
          {liveDriver && (
            <Marker coordinate={{ latitude: liveDriver.lat, longitude: liveDriver.lng }} title="Driver" description={ride.driver?.name} />
          )}
          {livePassengers.map(p => (
            <Marker key={p.id} coordinate={{ latitude: p.lat, longitude: p.lng }} pinColor="#2e7d32" title={p.name || 'Passenger'} />
          ))}
        </MapView>
      </View>

      {/* Live tracking toggles */}
      {!ride.ended ? (
        <View style={{ marginBottom: 12 }}>
          {isPassenger && myBookingStatus === 'accepted' ? (
            <View style={{ marginBottom: 8 }}>
              <Button title={trackPassenger ? 'Stop Sharing My Location' : 'Share My Live Location'} onPress={async () => {
                if (!trackPassenger) {
                  const ok = await ensureLocationPerm();
                  if (!ok) return;
                }
                setTrackPassenger(prev => !prev);
              }} />
            </View>
          ) : null}
          {isDriver ? (
            <View style={{ marginBottom: 8 }}>
              <Button title={trackDriver ? 'Stop Driver GPS Live' : 'Enable Driver GPS Live'} onPress={async () => {
                if (!trackDriver) {
                  const ok = await ensureLocationPerm();
                  if (!ok) return;
                }
                setTrackDriver(prev => !prev);
              }} />
            </View>
          ) : null}
        </View>
      ) : null}

      {/* Passenger status banner */}
      {!isDriver && meId ? (
        myBookingStatus === 'accepted' ? (
          <Text style={{ color: '#2e7d32', backgroundColor: '#e8f5e9', padding: 10, borderRadius: 8, marginBottom: 8 }}>
            Your booking is accepted. See you on the trip!
          </Text>
        ) : myBookingStatus === 'pending' ? (
          <Text style={{ color: '#b26a00', backgroundColor: '#fff8e1', padding: 10, borderRadius: 8, marginBottom: 8 }}>
            Your booking request is pending driver approval.
          </Text>
        ) : myBookingStatus === 'rejected' ? (
          <Text style={{ color: '#b71c1c', backgroundColor: '#ffebee', padding: 10, borderRadius: 8, marginBottom: 8 }}>
            Your booking request was rejected.
          </Text>
        ) : null
      ) : null}

      {/* Refresh details */}
      <View style={{ marginBottom: 8 }}>
        <Button title="Refresh" onPress={async () => {
          try {
            const refreshed = await api.get(`/rides/${ride._id}`);
            setRide(refreshed);
            await loadSplit();
          } catch (e) {}
        }} />
      </View>

      {/* Cost Split */}
      <View style={[styles.card, { backgroundColor: themeColors.card, borderColor: themeColors.icon }]}>        
        <Text style={[styles.sectionTitle, { color: themeColors.text }]}>Cost split</Text>
        {splitLoading && <ActivityIndicator style={{ marginTop: 8 }} color={themeColors.tint} />}
        {split && (
          <View style={{ marginTop: 8 }}>
            <Text style={{ color: themeColors.textSecondary }}>Price per seat: ₹{split.pricePerSeat}</Text>
            <Text style={{ color: themeColors.textSecondary }}>Accepted passengers: {split.acceptedCount}</Text>
            <View style={{ height: 8 }} />
            {split.items.length ? split.items.map((it) => (
              <View key={it.passenger._id} style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 6 }}>
                <Text style={{ color: themeColors.text }}>{it.passenger.name || 'Passenger'}</Text>
                <Text style={{ color: it.paid ? '#2e7d32' : '#b26a00' }}>{it.paid ? 'Paid' : `Due ₹${it.due}`}</Text>
              </View>
            )) : (
              <Text style={{ color: themeColors.textSecondary }}>No accepted passengers yet.</Text>
            )}
            <View style={{ height: 8 }} />
            <Text style={{ color: themeColors.text }}>Total fare: ₹{split.totals.totalFare}</Text>
            <Text style={{ color: themeColors.textSecondary }}>Paid: ₹{split.totals.totalPaid} — Due: ₹{split.totals.totalDue}</Text>
          </View>
        )}
        {isPassenger && split && split.myShare - split.myPaidAmount > 0 && ride.paymentStatus !== 'paid' && (
          <View style={{ marginTop: 12 }}>
            <Button title={`Pay my share (₹${Math.max(0, Math.round((split.myShare - split.myPaidAmount) * 100) / 100)})`} onPress={async () => {
              try {
                const order = await api.post('/rides/payments/order', { rideId: ride._id, amount: split.myShare - split.myPaidAmount });
                await api.post('/rides/payments/verify', { rideId: ride._id, paymentId: order.paymentId, status: 'success' });
                const refreshed = await api.get(`/rides/${ride._id}`);
                setRide(refreshed);
                await loadSplit();
                Alert.alert('Payment Successful', 'Your share has been paid.');
              } catch (e: any) {
                Alert.alert('Payment Failed', e?.response?.data?.error || 'Unable to process payment');
              }
            }} />
          </View>
        )}
      </View>

      {/* Quick jump to rating */}
      {canRate ? (
        <View style={{ marginBottom: 8 }}>
          <Button title="Write a review" onPress={() => {
            setPendingScrollToRating(true);
            if (ratingY != null) {
              setTimeout(() => {
                scrollRef.current?.scrollTo({ y: Math.max(0, ratingY - 24), animated: true });
                setTimeout(() => setPendingScrollToRating(false), 300);
              }, 100);
            } else {
              setTimeout(() => {
                scrollRef.current?.scrollToEnd({ animated: true });
                setTimeout(() => setPendingScrollToRating(false), 300);
              }, 100);
            }
          }} />
        </View>
      ) : null}

      {/* Passenger action: Request Seat */}
      {!isDriver && !ride.ended && myBookingStatus === 'none' ? (
        <Button title="Request Seat" onPress={async () => {
          try {
            await api.post(`/rides/${ride._id}/request`, {});
            Alert.alert('Requested', 'Your seat request has been sent.');
            const refreshed = await api.get(`/rides/${ride._id}`);
            setRide(refreshed);
          } catch (e: any) {
            Alert.alert('Error', e?.response?.data?.error || 'Failed to request seat');
          }
        }} />
      ) : null}

      {/* Passenger payment button moved into Cost split section above */}

      {/* Driver actions */}
      {isDriver ? (
        <View style={{ marginTop: 24 }}>
          <Text style={[styles.label, { color: themeColors.text }]}>Pending Bookings:</Text>
          {ride.bookings && ride.bookings.length > 0 ? (
            ride.bookings.map((b) => (
              <View key={b._id} style={{ marginBottom: 12 }}>
                <Text style={{ color: themeColors.textSecondary }}>
                  {b.passenger?.name} — {b.status}
                </Text>
                {b.status === 'pending' && !ride.ended ? (
                  <View style={{ flexDirection: 'row', gap: 12, marginTop: 6 }}>
                    <Button title="Accept" onPress={async () => {
                      try {
                        await api.post(`/rides/${ride._id}/accept/${b._id}`, {});
                        const refreshed = await api.get(`/rides/${ride._id}`);
                        setRide(refreshed);
                      } catch (e: any) {
                        Alert.alert('Error', e?.response?.data?.error || 'Failed to accept booking');
                      }
                    }} />
                    <Button title="Reject" color="#D32F2F" onPress={async () => {
                      try {
                        await api.post(`/rides/${ride._id}/reject/${b._id}`, {});
                        const refreshed = await api.get(`/rides/${ride._id}`);
                        setRide(refreshed);
                      } catch (e: any) {
                        Alert.alert('Error', e?.response?.data?.error || 'Failed to reject booking');
                      }
                    }} />
                  </View>
                ) : null}
              </View>
            ))
          ) : (
            <Text style={{ color: themeColors.textSecondary }}>No booking requests yet.</Text>
          )}

          <View style={{ height: 16 }} />
          {/* Arrival and Start/Complete ride */}
          {!ride.started && !ride.ended ? (
            <View style={{ marginBottom: 8 }}>
              <Button title="Mark Arrived at Pickup" onPress={async () => {
                try {
                  await api.post(`/rides/${ride._id}/arrived`, {});
                  Alert.alert('Marked', 'Arrival at pickup recorded.');
                } catch (e: any) {
                  Alert.alert('Error', e?.response?.data?.error || 'Failed to mark arrived');
                }
              }} />
            </View>
          ) : null}
          {/* Start/Complete ride */}
          {!ride.started && !ride.ended ? (
            <Button title="Start Ride" onPress={async () => {
              try {
                await api.post(`/rides/${ride._id}/start`, {});
                const refreshed = await api.get(`/rides/${ride._id}`);
                setRide(refreshed);
              } catch (e: any) {
                Alert.alert('Error', e?.response?.data?.error || 'Failed to start ride');
              }
            }} />
          ) : null}
          {ride.started && !ride.ended ? (
            <View style={{ marginTop: 8 }}>
              <Button title="Complete Ride" color="#6A1B9A" onPress={async () => {
                try {
                  await api.post(`/rides/${ride._id}/end`, {});
                  const refreshed = await api.get(`/rides/${ride._id}`);
                  setRide(refreshed);
                } catch (e: any) {
                  Alert.alert('Error', e?.response?.data?.error || 'Failed to complete ride');
                }
              }} />
            </View>
          ) : null}
          {!ride.started && !ride.ended ? (
            <View style={{ marginTop: 8 }}>
              <Button title="Complete Ride (Skip Start)" color="#455A64" onPress={async () => {
                try {
                  await api.post(`/rides/${ride._id}/end`, {});
                  const refreshed = await api.get(`/rides/${ride._id}`);
                  setRide(refreshed);
                } catch (e: any) {
                  Alert.alert('Error', e?.response?.data?.error || 'Failed to complete ride');
                }
              }} />
            </View>
          ) : null}

          {/* Update driver location */}
          {ride.started && !ride.ended ? (
            <View style={{ marginTop: 16 }}>
              <Text style={[styles.label, { color: themeColors.text }]}>Update Location</Text>
              <View style={{ flexDirection: 'row', gap: 12 }}>
                <TextInput
                  placeholder="Latitude"
                  keyboardType="decimal-pad"
                  placeholderTextColor={themeColors.icon}
                  value={lat}
                  onChangeText={setLat}
                  onFocus={() => scrollRef.current?.scrollToEnd({ animated: true })}
                  style={{ flex: 1, borderWidth: 1, borderColor: themeColors.icon, borderRadius: 8, padding: 8, color: themeColors.text }}
                />
                <TextInput
                  placeholder="Longitude"
                  keyboardType="decimal-pad"
                  placeholderTextColor={themeColors.icon}
                  value={lng}
                  onChangeText={setLng}
                  onFocus={() => scrollRef.current?.scrollToEnd({ animated: true })}
                  style={{ flex: 1, borderWidth: 1, borderColor: themeColors.icon, borderRadius: 8, padding: 8, color: themeColors.text }}
                />
              </View>
              <View style={{ marginTop: 8 }}>
                <Button title="Send" onPress={async () => {
                  const latNum = Number(lat);
                  const lngNum = Number(lng);
                  if (Number.isNaN(latNum) || Number.isNaN(lngNum)) {
                    Alert.alert('Invalid', 'Enter valid numbers for lat/lng');
                    return;
                  }
                  try {
                    await api.post(`/rides/${ride._id}/location`, { lat: latNum, lng: lngNum });
                    Alert.alert('Updated', 'Driver location updated');
                  } catch (e: any) {
                    Alert.alert('Error', e?.response?.data?.error || 'Failed to update location');
                  }
                }} />
              </View>
            </View>
          ) : null}
        </View>
      ) : null}

      {/* Ratings after completion (passenger only) */}
      {canRate ? (
        <View
          ref={ratingSectionRef}
          onLayout={(e) => setRatingY(e.nativeEvent.layout.y)}
          style={[styles.card, { backgroundColor: themeColors.card, borderColor: themeColors.icon }]}
        >
          <Text style={[styles.sectionTitle, { color: themeColors.text }]}>Rate your trip</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 8 }}>
            {Array.from({ length: 5 }).map((_, i) => {
              const starIndex = i + 1;
              const filled = rating >= starIndex;
              return (
                <TouchableOpacity key={starIndex} onPress={() => setRating(starIndex)} style={{ padding: 4 }}>
                  <Text style={{ fontSize: 24, color: filled ? themeColors.tint : themeColors.icon }}>★</Text>
                </TouchableOpacity>
              );
            })}
            <Text style={{ marginLeft: 8, color: themeColors.textSecondary }}>{rating}/5</Text>
          </View>
          <TextInput
            placeholder="Comment (optional)"
            placeholderTextColor={themeColors.icon}
            value={comment}
            onChangeText={setComment}
            onFocus={() => scrollRef.current?.scrollToEnd({ animated: true })}
            multiline
            style={{ marginTop: 12, minHeight: 80, textAlignVertical: 'top', borderWidth: 1, borderColor: themeColors.icon, borderRadius: 12, padding: 12, color: themeColors.text }}
          />
          <View style={{ marginTop: 12 }}>
            <Button title="Submit Review" onPress={async () => {
              const rate = Math.max(1, Math.min(5, Number(rating)));
              try {
                await api.post(`/rides/${ride._id}/review`, { reviewee: ride.driver?._id, rating: rate, comment });
                Alert.alert('Thanks!', 'Your review has been submitted.');
              } catch (e: any) {
                Alert.alert('Error', e?.response?.data?.error || 'Failed to submit review');
              }
            }} />
          </View>
        </View>
  ) : null}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
  },
  scrollContent: {
    padding: 24,
  },
  card: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 16,
    marginTop: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 24,
    textAlign: 'center',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  label: {
    fontSize: 18,
    marginBottom: 8,
    fontWeight: '600',
  },
  value: {
    fontWeight: '400',
  },
});
