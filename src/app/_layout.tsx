import { Baloo2_700Bold, Baloo2_800ExtraBold } from '@expo-google-fonts/baloo-2';
import { Outfit_400Regular, Outfit_500Medium, Outfit_600SemiBold, Outfit_700Bold } from '@expo-google-fonts/outfit';
import { useFonts } from 'expo-font';
import * as Notifications from 'expo-notifications';
import { router, Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { ReminderBanner } from '@/components/ReminderBanner';
import { Toast } from '@/components/Toast';
import { useStore } from '@/data/store';
import { startSync } from '@/data/sync';
import { colors } from '@/theme/tokens';
import { closeBanner, useReminderLoop } from '@/lib/reminders';
import { TutorialOverlay, useTutorial } from '@/tutorial/tutorial';
import { useWorldClock } from '@/world/world';

SplashScreen.preventAutoHideAsync().catch(() => {});

// Web: the browser's blue focus ring belongs to no palette. Fields get a
// black outline when focused instead, and keyboard focus on buttons a black
// ring (still visible, so the keyboard path stays usable).
if (Platform.OS === 'web' && typeof document !== 'undefined' && !document.getElementById('restie-focus')) {
  const el = document.createElement('style');
  el.id = 'restie-focus';
  el.textContent = `input:focus, textarea:focus { outline: none !important; border-color: ${colors.outline} !important; box-shadow: 0 0 0 1px ${colors.outline}; }
[role="button"]:focus-visible, [role="tab"]:focus-visible, [role="checkbox"]:focus-visible, a:focus-visible { outline: 2.5px solid ${colors.ink} !important; outline-offset: 2px; }
[role="button"]:focus:not(:focus-visible), [role="tab"]:focus:not(:focus-visible) { outline: none; }`;
  document.head.appendChild(el);
}

const sheet = { presentation: 'transparentModal', animation: 'fade', contentStyle: { backgroundColor: 'transparent' } } as const;

/** Banners only on Home (never over a celebration, a timer or a sheet), and never during the tour. */
const tourRunning = () => useTutorial.getState().active || !useTutorial.getState().homeVisible;

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    // headings: Baloo 2, round and bubbly; body: Outfit, clean and geometric
    Baloo2_700Bold,
    Baloo2_800ExtraBold,
    Outfit_400Regular,
    Outfit_500Medium,
    Outfit_600SemiBold,
    Outfit_700Bold,
  });
  const hydrated = useStore((s) => s.hydrated);
  const allowLocation = useStore((s) => s.profile.settings.location);
  const started = useRef(false);

  useWorldClock(allowLocation);

  useEffect(() => {
    if (!hydrated || started.current) return;
    started.current = true;
    void startSync();
  }, [hydrated]);

  // Rusty's reminders and news: a banner when one comes due (not during the tour)
  useReminderLoop(hydrated, tourRunning);
  // leaving Home tucks a banner away (it stays under the bell)
  useEffect(() => useTutorial.subscribe((t, prev) => !t.homeVisible && prev.homeVisible && closeBanner()), []);

  useEffect(() => {
    if (fontsLoaded && hydrated) SplashScreen.hideAsync().catch(() => {});
  }, [fontsLoaded, hydrated]);

  // Tapping a check-in reminder opens the Hobbies check-in.
  useEffect(() => {
    if (Platform.OS === 'web') return;
    const sub = Notifications.addNotificationResponseReceivedListener((r) => {
      const url = r.notification.request.content.data?.url;
      if (typeof url === 'string') router.push(url as never);
    });
    return () => sub.remove();
  }, []);

  if (!fontsLoaded || !hydrated) return null;

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <View style={styles.page}>
          <View style={styles.phone}>
            <StatusBar style="dark" />
            <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.paper } }}>
              <Stack.Screen name="(tabs)" />
              <Stack.Screen name="onboarding" options={{ animation: 'fade', gestureEnabled: false }} />
              <Stack.Screen name="rusty" options={sheet} />
              <Stack.Screen name="log" options={sheet} />
              <Stack.Screen name="promise" options={sheet} />
              <Stack.Screen name="step/[id]" options={sheet} />
              <Stack.Screen name="report" options={sheet} />
              <Stack.Screen name="knows" options={sheet} />
              <Stack.Screen name="focus/done" options={{ ...sheet, gestureEnabled: false }} />
              <Stack.Screen name="keepsake/[id]" options={sheet} />
              <Stack.Screen name="pin" options={sheet} />
              <Stack.Screen name="frame" options={sheet} />
              <Stack.Screen name="inbox" options={sheet} />
              <Stack.Screen name="camera" options={{ animation: 'slide_from_bottom' }} />
              <Stack.Screen name="focus/timer" options={{ gestureEnabled: false }} />
            </Stack>
            <Toast />
            <ReminderBanner />
            <TutorialOverlay />
          </View>
        </View>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  // On a laptop the web build shows as a phone-width column (like the med-fi).
  page: { flex: 1, backgroundColor: Platform.OS === 'web' ? '#EDE7DF' : colors.paper },
  phone: {
    flex: 1,
    width: '100%',
    maxWidth: Platform.OS === 'web' ? 440 : undefined,
    alignSelf: 'center',
    overflow: 'hidden',
    backgroundColor: colors.paper,
  },
});
