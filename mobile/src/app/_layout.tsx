import '@/global.css';
import { AuthProvider, useAuth } from '@/contexts/auth-context';
import { Feather } from '@expo/vector-icons';
import { useFonts } from 'expo-font';
import { Stack, useRouter, useSegments } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';

SplashScreen.preventAutoHideAsync();

function RootLayoutNav() {
  const { user, loading } = useAuth();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;

    const inAuthGroup = segments[0] === '(unauthenticated)';

    if (!user && !inAuthGroup) {
      // If not logged in, redirect to login
      router.replace('/(unauthenticated)/login');
    } else if (user && inAuthGroup) {
      // If logged in, redirect to home
      router.replace('/(authenticated)/(tabs)/home');
    }
  }, [user, loading, segments]);

  if (loading) return null; // Keep splash screen visible while checking auth

  return <Stack screenOptions={{ headerShown: false }} />;
}

export default function RootLayout() {
  const [loaded, error] = useFonts({
    ...Feather.font,
  });

  useEffect(() => {
    if (loaded || error) {
      SplashScreen.hideAsync();
    }
  }, [loaded, error]);

  if (!loaded && !error) {
    return null;
  }

  return (
    <SafeAreaProvider>
      <AuthProvider>
        <RootLayoutNav />
      </AuthProvider>
    </SafeAreaProvider>
  );
}