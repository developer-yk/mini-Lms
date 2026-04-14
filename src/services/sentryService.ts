import * as Sentry from "@sentry/react-native";

const DSN = process.env.EXPO_PUBLIC_SENTRY_DSN ?? "";

/**
 * Returns true only when a real DSN has been configured.
 */
export function isSentryEnabled(): boolean {
  return DSN.length > 0 && DSN !== "your-sentry-dsn-here";
}

/**
 * Initialize Sentry. Call once at app startup (before any navigation renders).
 */
export function initSentry(): void {
  if (!isSentryEnabled()) return;

  Sentry.init({
    dsn: DSN,
    // Release & dist are injected automatically by the @sentry/react-native/expo plugin
    environment: __DEV__ ? "development" : "production",
    debug: __DEV__, // verbose logs in dev, silent in prod
    tracesSampleRate: __DEV__ ? 1.0 : 0.2, // 100% in dev, 20% in prod
    attachScreenshot: true,
    attachViewHierarchy: true,
  });
}

/**
 * Tag the currently authenticated user so errors are linked to them in Sentry.
 * Call after successful login; pass null/undefined to clear on logout.
 */
export function setSentryUser(
  user: {
    id: string;
    email?: string;
    username?: string;
  } | null,
): void {
  if (!isSentryEnabled()) return;
  if (user) {
    Sentry.setUser({ id: user.id, email: user.email, username: user.username });
  } else {
    Sentry.setUser(null);
  }
}

/**
 * Manually capture an error (use in catch blocks for important operations).
 */
export function captureError(
  error: unknown,
  context?: Record<string, unknown>,
): void {
  if (!isSentryEnabled()) return;
  Sentry.withScope((scope) => {
    if (context) scope.setExtras(context);
    Sentry.captureException(error);
  });
}

/**
 * Wrap the root component with Sentry's error boundary + performance tracing.
 * Use as: export default sentryWrap(RootLayout);
 */
export const sentryWrap = Sentry.wrap;
