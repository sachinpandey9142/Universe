import { useState, useEffect } from 'react';
import { Text, View, Pressable, ActivityIndicator, Animated, Easing } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import { useAppStore } from '@/store/useAppStore';
import { getTheme } from '@/theme/tokens';

interface GeocodedLocation {
  lat: number;
  lng: number;
  city?: string;
  country?: string;
}

// Known university coordinates for instant lookup
const UNIVERSITY_COORDS: Record<string, GeocodedLocation & { pins: { label: string; offsetX: number; offsetY: number; color: string }[] }> = {
  'LPU': { lat: 31.2551, lng: 75.7052, city: 'Phagwara', country: 'India', pins: [
    { label: 'Uni Block', offsetX: 0.3, offsetY: 0.2, color: '#4F46E5' },
    { label: 'Cafeteria', offsetX: 0.6, offsetY: 0.5, color: '#F97316' },
    { label: 'Hostel', offsetX: 0.2, offsetY: 0.65, color: '#10B981' },
    { label: 'Gate 1', offsetX: 0.75, offsetY: 0.3, color: '#EC4899' },
  ]},
  'VIT': { lat: 12.9698, lng: 79.1559, city: 'Vellore', country: 'India', pins: [
    { label: 'Main Block', offsetX: 0.4, offsetY: 0.25, color: '#4F46E5' },
    { label: 'Food Court', offsetX: 0.65, offsetY: 0.6, color: '#F97316' },
    { label: 'Boys Hostel', offsetX: 0.2, offsetY: 0.7, color: '#10B981' },
    { label: 'Library', offsetX: 0.7, offsetY: 0.4, color: '#8B5CF6' },
  ]},
  'SRM': { lat: 12.8231, lng: 80.0445, city: 'Chennai', country: 'India', pins: [
    { label: 'Admin Block', offsetX: 0.35, offsetY: 0.3, color: '#4F46E5' },
    { label: 'Canteen', offsetX: 0.6, offsetY: 0.55, color: '#F97316' },
    { label: 'Hostel', offsetX: 0.25, offsetY: 0.6, color: '#10B981' },
    { label: 'Sports', offsetX: 0.72, offsetY: 0.35, color: '#EC4899' },
  ]},
  'DU': { lat: 28.6862, lng: 77.2098, city: 'Delhi', country: 'India', pins: [
    { label: 'North Campus', offsetX: 0.3, offsetY: 0.2, color: '#4F46E5' },
    { label: 'Mess', offsetX: 0.62, offsetY: 0.48, color: '#F97316' },
    { label: 'Library', offsetX: 0.2, offsetY: 0.68, color: '#10B981' },
    { label: 'Market', offsetX: 0.75, offsetY: 0.3, color: '#EC4899' },
  ]},
  'AMITY': { lat: 28.5456, lng: 77.3338, city: 'Noida', country: 'India', pins: [
    { label: 'Main Block', offsetX: 0.32, offsetY: 0.22, color: '#4F46E5' },
    { label: 'Food Zone', offsetX: 0.6, offsetY: 0.5, color: '#F97316' },
    { label: 'Hostel', offsetX: 0.22, offsetY: 0.66, color: '#10B981' },
    { label: 'Gate', offsetX: 0.73, offsetY: 0.32, color: '#EC4899' },
  ]},
  'TEST': { lat: 28.6139, lng: 77.209, city: 'Test City', country: 'India', pins: [
    { label: 'Block A', offsetX: 0.3, offsetY: 0.2, color: '#4F46E5' },
    { label: 'Cafeteria', offsetX: 0.6, offsetY: 0.5, color: '#F97316' },
    { label: 'Hostel', offsetX: 0.2, offsetY: 0.65, color: '#10B981' },
    { label: 'Library', offsetX: 0.75, offsetY: 0.35, color: '#8B5CF6' },
  ]},
};

interface UniversityMapProps {
  universityCode?: string;
  onLocationChange?: (lat: number, lng: number) => void;
}

export function UniversityMap({ universityCode, onLocationChange }: UniversityMapProps) {
  const theme = getTheme(useAppStore((state) => state.theme));
  const selectedUniversity = useAppStore((state) => state.selectedUniversity);
  const code = (universityCode ?? selectedUniversity ?? '').toUpperCase();
  
  const [location, setLocation] = useState<GeocodedLocation | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [pulseAnim] = useState(new Animated.Value(1));

  const locationData = UNIVERSITY_COORDS[code];

  // Pulse animation for pins
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.3, duration: 800, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 800, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
      ])
    ).start();
  }, []);

  // Resolve location from university code
  useEffect(() => {
    if (!code) return;
    if (UNIVERSITY_COORDS[code]) {
      const data = UNIVERSITY_COORDS[code];
      setLocation({ lat: data.lat, lng: data.lng, city: data.city, country: data.country });
      onLocationChange?.(data.lat, data.lng);
    } else {
      // Fallback: geocode using Nominatim (free, no API key needed)
      setIsLoading(true);
      fetch(`https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(code + ' university')}&format=json&limit=1`)
        .then(r => r.json())
        .then(results => {
          if (results?.[0]) {
            const lat = parseFloat(results[0].lat);
            const lng = parseFloat(results[0].lon);
            setLocation({ lat, lng, city: results[0].display_name.split(',')[0] });
            onLocationChange?.(lat, lng);
          }
        })
        .catch(console.error)
        .finally(() => setIsLoading(false));
    }
  }, [code]);

  // Get user location for distance calculation
  useEffect(() => {
    Location.requestForegroundPermissionsAsync().then(({ status }) => {
      if (status === 'granted') {
        Location.getCurrentPositionAsync({}).then(pos => {
          setUserLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        });
      }
    });
  }, []);

  // Calculate approx distance in km
  const getDistance = () => {
    if (!userLocation || !location) return null;
    const R = 6371;
    const dLat = ((location.lat - userLocation.lat) * Math.PI) / 180;
    const dLon = ((location.lng - userLocation.lng) * Math.PI) / 180;
    const a = Math.sin(dLat / 2) ** 2 + Math.cos((userLocation.lat * Math.PI) / 180) * Math.cos((location.lat * Math.PI) / 180) * Math.sin(dLon / 2) ** 2;
    const dist = R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return dist > 100 ? `${(dist).toFixed(0)} km away` : `${dist.toFixed(1)} km away`;
  };

  const distance = getDistance();
  const pins = locationData?.pins ?? [
    { label: 'Hostel', offsetX: 0.14, offsetY: 0.18, color: '#4F46E5' },
    { label: 'Cafe', offsetX: 0.62, offsetY: 0.32, color: '#F97316' },
    { label: 'Gym', offsetX: 0.32, offsetY: 0.64, color: '#10B981' },
    { label: 'PG', offsetX: 0.76, offsetY: 0.54, color: '#EC4899' },
  ];

  return (
    <View style={{ height: 240, borderRadius: 28, overflow: 'hidden', borderWidth: 1, borderColor: theme.border, backgroundColor: theme.surface }}>
      <LinearGradient
        colors={theme.name === 'dark' ? ['#0F1A2E', '#0B0B1A'] : ['#E0E7FF', '#F0F4FF']}
        style={{ flex: 1 }}
      >
        {/* Grid lines */}
        <View style={{ position: 'absolute', inset: 0, opacity: 0.18 }}>
          {Array.from({ length: 7 }).map((_, i) => (
            <View key={`h${i}`} style={{ position: 'absolute', top: `${(i / 6) * 100}%` as any, left: 0, right: 0, height: 1, backgroundColor: theme.accent }} />
          ))}
          {Array.from({ length: 7 }).map((_, i) => (
            <View key={`v${i}`} style={{ position: 'absolute', left: `${(i / 6) * 100}%` as any, top: 0, bottom: 0, width: 1, backgroundColor: theme.accent }} />
          ))}
        </View>

        {/* Glow overlay */}
        <View style={{ position: 'absolute', inset: 12, borderRadius: 20, overflow: 'hidden' }}>
          <LinearGradient
            colors={['rgba(79, 70, 229, 0.2)', 'rgba(0, 212, 255, 0.1)', 'transparent']}
            style={{ flex: 1 }}
          />
        </View>

        {/* University label */}
        <View style={{ position: 'absolute', top: 14, right: 14, paddingHorizontal: 12, paddingVertical: 7, borderRadius: 14, backgroundColor: 'rgba(0,0,0,0.5)', flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <Ionicons name="school-outline" size={13} color={theme.accent} />
          <Text style={{ color: '#fff', fontFamily: 'Inter_600SemiBold', fontSize: 12 }}>
            {code || 'Campus Map'}
          </Text>
        </View>

        {/* Location pins */}
        {isLoading ? (
          <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
            <ActivityIndicator color={theme.accent} size="small" />
            <Text style={{ color: theme.textMuted, fontFamily: 'Inter_400Regular', fontSize: 12, marginTop: 8 }}>
              Locating campus...
            </Text>
          </View>
        ) : (
          <>
            {pins.map((pin, i) => (
              <View
                key={pin.label + i}
                style={{
                  position: 'absolute',
                  left: `${pin.offsetX * 100}%` as any,
                  top: `${pin.offsetY * 100}%` as any,
                  alignItems: 'center',
                  gap: 4,
                }}
              >
                <Animated.View style={{ transform: [{ scale: i === 0 ? pulseAnim : 1 }] }}>
                  <View style={{ width: 28, height: 28, borderRadius: 28, backgroundColor: pin.color, alignItems: 'center', justifyContent: 'center', shadowColor: pin.color, shadowOpacity: 0.5, shadowRadius: 12, shadowOffset: { width: 0, height: 4 } }}>
                    <Ionicons name="location" size={14} color="#fff" />
                  </View>
                </Animated.View>
                <View style={{ paddingHorizontal: 8, paddingVertical: 4, borderRadius: 999, backgroundColor: 'rgba(0,0,0,0.45)' }}>
                  <Text style={{ color: '#fff', fontFamily: 'Inter_600SemiBold', fontSize: 10 }}>{pin.label}</Text>
                </View>
              </View>
            ))}
          </>
        )}

        {/* Bottom info bar */}
        <View style={{ position: 'absolute', left: 14, right: 14, bottom: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 12, paddingVertical: 9, borderRadius: 16, backgroundColor: 'rgba(0,0,0,0.5)' }}>
            <Ionicons name="navigate-outline" size={15} color={theme.accent} />
            <Text style={{ color: '#fff', fontFamily: 'Inter_600SemiBold', fontSize: 12 }}>
              {location ? `${location.city ?? code} campus` : 'Campus area'}
            </Text>
          </View>
          {distance && (
            <View style={{ paddingHorizontal: 12, paddingVertical: 9, borderRadius: 16, backgroundColor: 'rgba(0,0,0,0.5)' }}>
              <Text style={{ color: theme.accent, fontFamily: 'Inter_600SemiBold', fontSize: 12 }}>{distance}</Text>
            </View>
          )}
        </View>
      </LinearGradient>
    </View>
  );
}
