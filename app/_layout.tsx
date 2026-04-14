import { Snackbar } from "@components/Snackbar";
import { notificationService } from "@services/notificationService";
import { initSentry, sentryWrap } from "@services/sentryService";
import { storageService } from "@services/storageService";
import { useAuthStore } from "@store/authStore";
import * as Device from "expo-device";
import { Stack } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, Alert, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import "../global.css";

// Initialize Sentry as early as possible
initSentry();

const REMINDER_NOTIF_KEY = "reminder_notif_id";
const TWENTY_FOUR_HOURS = 24 * 60 * 60; // seconds

/**
 * Detect rooted Android / jailbroken iOS device.
 * expo-device provides isRootedExperimentalAsync for Android.
 * On real devices this check is meaningful; emulators always return false.
 */
async function checkDeviceSecurity(): Promise<void> {
  if (!Device.isDevice) return; // skip emulators / simulators
  try {
    const isRooted = await (Device as any).isRootedExperimentalAsync?.();
    if (isRooted) {
      Alert.alert(
        "Security Warning",
        "This device appears to be rooted or jailbroken. Running Mini LMS on a compromised device may put your account at risk.",
        [{ text: "I Understand", style: "destructive" }],
      );
    }
  } catch {
    // Not supported on this platform — ignore
  }
}

function RootLayout() {
  const [isInitialized, setIsInitialized] = useState(false);
  const autoLogin = useAuthStore((state) => state.autoLogin);

  useEffect(() => {
    const initializeApp = async () => {
      try {
        // Security: warn user if device is rooted/jailbroken
        await checkDeviceSecurity();

        const granted = await notificationService.requestPermissions();

        notificationService.setupNotificationListeners(
          () => {},
          () => {},
        );

        // Schedule 24h reminder: cancel old one, schedule fresh each app open
        if (granted) {
          const existingId =
            await storageService.getAsync<string>(REMINDER_NOTIF_KEY);
          if (existingId) {
            await notificationService.cancelNotification(existingId);
          }
          const reminderId = await notificationService.scheduleNotification(
            {
              title: "📚 Keep Learning!",
              body: "You haven't visited Mini LMS today. Your courses are waiting for you!",
              data: { type: "daily_reminder" },
            },
            new Date(Date.now() + TWENTY_FOUR_HOURS * 1000),
          );
          if (reminderId) {
            await storageService.setAsync(REMINDER_NOTIF_KEY, reminderId);
          }
        }

        await autoLogin();
      } catch (error) {
        // Initialization errors are non-fatal
      } finally {
        setIsInitialized(true);
      }
    };

    initializeApp();
  }, [autoLogin]);

  // Loading state
  if (!isInitialized) {
    return (
      <View
        style={{
          flex: 1,
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "white",
        }}
      >
        <ActivityIndicator size="large" color="#6366f1" />
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <SafeAreaView style={{ flex: 1, backgroundColor: "white" }}>
          <Stack
            screenOptions={{
              headerShown: false,
              cardStyle: { backgroundColor: "white" },
            }}
          >
            <Stack.Screen name="(app)" />
            <Stack.Screen name="(auth)" />
          </Stack>
          <Snackbar />
        </SafeAreaView>
      </GestureHandlerRootView>
    </SafeAreaProvider>
  );
}

export default sentryWrap(RootLayout);
