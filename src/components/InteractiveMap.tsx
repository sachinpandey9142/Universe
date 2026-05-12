import { useState, useEffect } from 'react';
import { View, Text, ActivityIndicator } from 'react-native';
import MapView, { Marker, Callout } from 'react-native-maps';
import * as Location from 'expo-location';
import { useAppStore } from '@/store/useAppStore';
import { getTheme } from '@/theme/tokens';
import { Ionicons } from '@expo/vector-icons';

interface MapPin {
  id: string;
  latitude: number;
  longitude: number;
  title: string;
  type: 'Hostel Review' | 'Food Review' | 'Event Post' | 'University';
  rating?: number;
}

export function InteractiveMap({ pins, onPinPress }: { pins: MapPin[]; onPinPress?: (pin: MapPin) => void }) {
  const theme = getTheme(useAppStore((state) => state.theme));
  const { campusLatitude, campusLongitude } = useAppStore();
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);

  useEffect(() => {
    Location.requestForegroundPermissionsAsync().then(({ status }) => {
      if (status === 'granted') {
        Location.getCurrentPositionAsync({}).then(pos => {
          setUserLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        });
      }
    });
  }, []);

  if (!campusLatitude || !campusLongitude) {
    return (
      <View style={{ height: 300, borderRadius: 28, backgroundColor: theme.surface, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator color={theme.accent} />
        <Text style={{ color: theme.textMuted, marginTop: 10 }}>Loading map...</Text>
      </View>
    );
  }

  const mapStyle = theme.name === 'dark' ? [
    { elementType: "geometry", stylers: [{ color: "#242f3e" }] },
    { elementType: "labels.text.stroke", stylers: [{ color: "#242f3e" }] },
    { elementType: "labels.text.fill", stylers: [{ color: "#746855" }] },
    { featureType: "road", elementType: "geometry", stylers: [{ color: "#38414e" }] },
    { featureType: "road", elementType: "geometry.stroke", stylers: [{ color: "#212a37" }] },
    { featureType: "water", elementType: "geometry", stylers: [{ color: "#17263c" }] },
  ] : [];

  const getPinColor = (type: string) => {
    if (type === 'University') return theme.accent;
    if (type === 'Hostel Review') return theme.success;
    if (type === 'Food Review') return '#F97316';
    if (type === 'Event Post') return '#EC4899';
    return theme.accent;
  };

  const getPinIcon = (type: string) => {
    if (type === 'University') return 'school';
    if (type === 'Hostel Review') return 'bed';
    if (type === 'Food Review') return 'restaurant';
    if (type === 'Event Post') return 'calendar';
    return 'location';
  };

  return (
    <View style={{ height: 350, borderRadius: 28, overflow: 'hidden', borderWidth: 1, borderColor: theme.border }}>
      <MapView
        style={{ flex: 1 }}
        customMapStyle={mapStyle}
        initialRegion={{
          latitude: campusLatitude,
          longitude: campusLongitude,
          latitudeDelta: 0.05,
          longitudeDelta: 0.05,
        }}
        showsUserLocation
        showsMyLocationButton
      >
        <Marker
          coordinate={{ latitude: campusLatitude, longitude: campusLongitude }}
          title="Campus Center"
        >
          <View style={{ backgroundColor: theme.accent, padding: 8, borderRadius: 20, borderWidth: 2, borderColor: '#fff' }}>
            <Ionicons name="school" size={16} color="#fff" />
          </View>
        </Marker>

        {pins.map((pin) => (
          <Marker
            key={pin.id}
            coordinate={{ latitude: pin.latitude, longitude: pin.longitude }}
            onPress={() => onPinPress?.(pin)}
          >
            <View style={{ backgroundColor: getPinColor(pin.type), padding: 6, borderRadius: 16, borderWidth: 2, borderColor: '#fff' }}>
              <Ionicons name={getPinIcon(pin.type)} size={12} color="#fff" />
            </View>
            <Callout>
              <View style={{ padding: 8, minWidth: 120 }}>
                <Text style={{ fontFamily: 'Montserrat_600SemiBold', fontSize: 14 }}>{pin.title}</Text>
                <Text style={{ fontFamily: 'Inter_400Regular', fontSize: 12, color: '#666' }}>{pin.type}</Text>
              </View>
            </Callout>
          </Marker>
        ))}
      </MapView>
    </View>
  );
}
