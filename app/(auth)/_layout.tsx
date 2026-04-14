import { useAuthStore } from "@store/authStore";
import { Redirect, Stack } from "expo-router";

/**
 * Authentication Stack Layout
 * Manages login and register screen navigation
 */

export default function AuthLayout() {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  // Guard: redirect to app if already authenticated
  if (isAuthenticated) {
    return <Redirect href="/(app)/(tabs)" />;
  }

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        cardStyle: { backgroundColor: "white" },
      }}
    >
      <Stack.Screen
        name="login"
        options={{
          animationEnabled: true,
        }}
      />
      <Stack.Screen
        name="register"
        options={{
          animationEnabled: true,
        }}
      />
      <Stack.Screen
        name="forgot-password"
        options={{
          animationEnabled: true,
        }}
      />
    </Stack>
  );
}
