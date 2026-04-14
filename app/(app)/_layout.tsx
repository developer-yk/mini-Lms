import { ErrorBoundary } from "@components/ErrorBoundary";
import { useAuthStore } from "@store/authStore";
import { Redirect, Stack } from "expo-router";

/**
 * App Stack Layout
 * Wraps all main app screens with error boundary
 * Handles navigation for tabs, course details, and webview
 */

export default function AppLayout() {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  // Guard: redirect to login if not authenticated
  if (!isAuthenticated) {
    return <Redirect href="/(auth)/login" />;
  }

  return (
    <ErrorBoundary>
      <Stack
        screenOptions={{
          headerShown: false,
          cardStyle: { backgroundColor: "white" },
        }}
      >
        {/* Tabs Navigation */}
        <Stack.Screen
          name="(tabs)"
          options={{
            animationEnabled: false,
          }}
        />

        {/* Course Details */}
        <Stack.Screen
          name="course/[id]"
          options={{
            animationEnabled: true,
            presentation: "modal",
          }}
        />

        {/* WebView */}
        <Stack.Screen
          name="webview/[courseId]"
          options={{
            animationEnabled: true,
            presentation: "modal",
          }}
        />

        {/* Profile Edit */}
        <Stack.Screen
          name="profile/edit"
          options={{
            animationEnabled: true,
            presentation: "modal",
          }}
        />
      </Stack>
    </ErrorBoundary>
  );
}
