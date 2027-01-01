import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Linking, Platform, Pressable, Text, View } from 'react-native';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { colors } from '../constants/theme';
import { AuthProvider, useAuth } from '../lib/auth';
import { useFonts, Fraunces_400Regular, Fraunces_600SemiBold } from '@expo-google-fonts/fraunces';
import { Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Inter_700Bold } from '@expo-google-fonts/inter';
import { isProtectedRoute } from '../lib/routes';

function RouteGuard({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const segments = useSegments();
  const router = useRouter();
  const segment = segments[0] as string | undefined;
  const protectedRoute = isProtectedRoute(segment);

  useEffect(() => {
    // Relaunch: a signed-in member goes straight to her circle,
    // never back to the beginning of onboarding.
    if (!loading && user && (!segment || segment === 'index' || segment === 'connexion')) {
      router.replace('/cercle' as never);
      return;
    }
    if (!loading && !user && protectedRoute) {
      router.replace({
        pathname: '/connexion',
        params: { next: `/${segment}` },
      } as never);
    }
  }, [loading, user, protectedRoute, segment, router]);

  // Never flash member screens while the session is loading or absent.
  if (protectedRoute && (loading || !user)) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: colors.cream,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <ActivityIndicator color={colors.terracotta} />
      </View>
    );
  }

  return <>{children}</>;
}

// Web only: direct use in the browser, with a clear path to install the
// Android app. Update the build link when a new preview build ships.
const ANDROID_INSTALL_URL =
  'https://expo.dev/accounts/yawo/projects/le-cercle-des-voisines/builds/992f3c09-ab16-4d2f-9da6-42576c1f896a';

function InstallBanner() {
  const [visible, setVisible] = useState(true);
  if (Platform.OS !== 'web' || !visible) return null;
  return (
    <View
      style={{
        position: 'absolute',
        left: 16,
        right: 16,
        bottom: 16,
        backgroundColor: colors.plum,
        borderRadius: 20,
        padding: 16,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        zIndex: 10,
      }}
    >
      <Text style={{ flex: 1, color: '#FFF8F0', fontSize: 15, lineHeight: 20 }}>
        Tu utilises la version web. Installe l'application pour l'avoir sur ton téléphone.
      </Text>
      <Pressable
        accessibilityRole="link"
        onPress={() => Linking.openURL(ANDROID_INSTALL_URL)}
        style={{
          backgroundColor: colors.terracotta,
          borderRadius: 999,
          paddingHorizontal: 18,
          minHeight: 48,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Text style={{ color: '#fff', fontWeight: '800', fontSize: 15 }}>Installer</Text>
      </Pressable>
      <Pressable
        accessibilityLabel="Fermer"
        onPress={() => setVisible(false)}
        style={{ minWidth: 40, minHeight: 48, alignItems: 'center', justifyContent: 'center' }}
      >
        <Text style={{ color: '#FFF8F0', fontSize: 18 }}>×</Text>
      </Pressable>
    </View>
  );
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({ Fraunces_400Regular, Fraunces_600SemiBold, Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Inter_700Bold });
  const [fontTimeout, setFontTimeout] = useState(false);
  useEffect(() => {
    if (Platform.OS !== 'web' || typeof document === 'undefined') return;
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = 'https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,600&family=Inter:wght@400;500;600;700&display=swap';
    document.head.appendChild(link);
  }, []);
  useEffect(() => { const t = setTimeout(() => setFontTimeout(true), 1500); return () => clearTimeout(t); }, []);
  // Never a blank screen: render on load, error, or timeout (system font fallback).
  if (!fontsLoaded && !fontError && !fontTimeout) return <View style={{ flex: 1, backgroundColor: colors.plum }} />;
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <StatusBar style="dark" />
        <RouteGuard>
          <Stack
            screenOptions={{
              headerShown: false,
              contentStyle: { backgroundColor: colors.cream },
            }}
          />
          <InstallBanner />
        </RouteGuard>
      </AuthProvider>
    </SafeAreaProvider>
  );
}
