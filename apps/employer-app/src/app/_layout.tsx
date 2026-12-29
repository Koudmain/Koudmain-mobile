import '@/global.css';
import { router, Stack, useSegments } from 'expo-router';
import { GluestackUIProvider } from '@koudmain/ui/gluestack';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SidebarProvider } from '@/context/SidebarContext';
import { Sidebar } from '@/components/navigation/sidebar/Sidebar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useTheme, ThemeProvider } from '@koudmain/ui/context/ThemeContext';
import { SessionProvider, useSession } from '@koudmain/ui/context/SessionContext';
import { CompanyProvider } from '@/context/CompanyContext';
import { SplashScreenController } from '@/Splash';
import { useEffect, useState } from 'react';
import { socketService } from '@/services/socket.service';
import { invalidateDevice, startPushNotifications } from '@/services/push.service';

function RootNavigator() {
  const { session } = useSession();
  const isSignedIn = !!session;
  const isOnAuthScreen = useSegments()[0] === 'auth';
  const [openedPublicationId, setOpenedPublicationId] = useState<number | null>(null);

  useEffect(() => {
    if (session) {
      socketService.connect(session);
    } else {
      socketService.disconnect();
    }
    return () => {
      socketService.disconnect();
    };
  }, [session]);

  // Depends on being signed in, not on the access token, which changes at every refresh.
  useEffect(() => {
    if (!isSignedIn) return;
    return startPushNotifications(setOpenedPublicationId);
  }, [isSignedIn]);

  // When a tap starts the app, the redirect leaving the auth screens would replace a list opened too early.
  useEffect(() => {
    if (!isSignedIn || isOnAuthScreen || openedPublicationId === null) return;
    router.push(`/applications/${openedPublicationId}`);
    setOpenedPublicationId(null);
  }, [isSignedIn, isOnAuthScreen, openedPublicationId]);

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Protected guard={!!session} redirectTo="/auth/Connection">
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="(menu)/Settings" />
        <Stack.Screen name="offer/[id]" />
        <Stack.Screen name="worker/[id]" />
        <Stack.Screen name="applications/[publicationId]" />
        <Stack.Screen name="my-company/index" />
        <Stack.Screen name="my-company/Edit" />
      </Stack.Protected>

      <Stack.Protected guard={!session} redirectTo="/">
        <Stack.Screen name="auth/Connection" />
        <Stack.Screen name="auth/SignIn" />
        <Stack.Screen name="auth/register/RegisterEmail" />
        <Stack.Screen name="auth/register/RegisterPassword" />
        <Stack.Screen name="auth/register/RegisterName" />
      </Stack.Protected>
    </Stack>
  );
}

function RootLayoutContent() {
  const { colorMode, themePreference } = useTheme();

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <GluestackUIProvider mode={themePreference}>
          <SessionProvider expectedRole="EMPLOYER" onSessionCleared={invalidateDevice}>
            <CompanyProvider>
              <SidebarProvider>
                <SafeAreaView className="flex-1 bg-white dark:bg-primary" edges={['top']}>
                  <StatusBar style={colorMode === 'dark' ? 'light' : 'dark'} />
                  <SplashScreenController />
                  <RootNavigator />
                </SafeAreaView>
                <Sidebar />
              </SidebarProvider>
            </CompanyProvider>
          </SessionProvider>
        </GluestackUIProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

export default function Layout() {
  return (
    <ThemeProvider>
      <RootLayoutContent />
    </ThemeProvider>
  );
}
