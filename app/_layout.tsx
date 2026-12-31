import React, { useEffect } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { colors } from '../constants/theme';
import { AuthProvider, useAuth } from '../lib/auth';
import { isProtectedRoute } from '../lib/routes';

function RouteGuard({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const segments = useSegments();
  const router = useRouter();
  const segment = segments[0] as string | undefined;
  const protectedRoute = isProtectedRoute(segment);

  useEffect(() => {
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

export default function RootLayout() {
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
        </RouteGuard>
      </AuthProvider>
    </SafeAreaProvider>
  );
}
