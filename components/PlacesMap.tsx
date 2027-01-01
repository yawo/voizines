import React from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { AppleMaps, GoogleMaps } from 'expo-maps';
import { radius } from '../constants/theme';

export type Place = {
  id: string;
  name: string;
  coordinates?: { latitude: number; longitude: number };
};

/** Partner/public places only — never pins on members' homes (AGENTS.md §3). */
export function PlacesMap({ places }: { places: Place[] }) {
  const markers = places
    .filter((p) => p.coordinates)
    .map((p) => ({ id: p.id, coordinates: p.coordinates!, title: p.name }));
  if (!markers.length) return null;
  const cameraPosition = { coordinates: markers[0].coordinates, zoom: 14 };
  return (
    <View style={styles.wrap}>
      {Platform.OS === 'ios' ? (
        <AppleMaps.View style={styles.map} cameraPosition={cameraPosition} markers={markers} />
      ) : (
        <GoogleMaps.View style={styles.map} cameraPosition={cameraPosition} markers={markers} />
      )}
    </View>
  );
}
const styles = StyleSheet.create({
  wrap: { height: 260, borderRadius: radius.card, overflow: 'hidden' },
  map: { flex: 1 },
});
