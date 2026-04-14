/**
 * All user-facing string literals — single source of truth.
 * Never write raw user-visible text in components; import from here.
 */

export const Strings = {
  // --- App ---
  APP_NAME: "Mini LMS",
  APP_LOGO: "📚 Mini LMS",
  APP_VERSION: "Mini LMS v1.0",
  APP_TAGLINE:
    "Mini LMS is a modern learning platform designed to help you achieve your educational goals. Keep learning, keep growing! 🚀",

  // --- Auth: Login ---
  LOGIN_SUBTITLE: "Welcome back to your learning journey",
  LOGIN_EMAIL_LABEL: "Email",
  LOGIN_EMAIL_PLACEHOLDER: "Enter your email",
  LOGIN_PASSWORD_LABEL: "Password",
  LOGIN_PASSWORD_PLACEHOLDER: "Enter your password",
  LOGIN_FORGOT_PASSWORD: "Forgot Password?",
  LOGIN_BUTTON: "Login",
  LOGIN_BUTTON_LOADING: "Logging in...",
  LOGIN_BIOMETRIC_PREFIX: "Sign in with",
  LOGIN_NO_ACCOUNT: "Don't have an account? ",
  LOGIN_REGISTER_LINK: "Register",
  LOGIN_OVERLAY: "Logging in...",
  LOGIN_SUCCESS: "Welcome back!",
  LOGIN_ERROR_INVALID: "Invalid email or password. Please try again.",
  LOGIN_ERROR_GENERIC: "Something went wrong. Please try again.",
  LOGIN_BIOMETRIC_FAIL: "Biometric authentication failed. Use your password.",

  // --- Auth: Register ---
  REGISTER_TITLE: "Create Account",
  REGISTER_SUBTITLE: "Start your learning adventure today",
  REGISTER_USERNAME_LABEL: "Username",
  REGISTER_USERNAME_PLACEHOLDER: "Choose a username",
  REGISTER_EMAIL_LABEL: "Email",
  REGISTER_EMAIL_PLACEHOLDER: "Enter your email",
  REGISTER_PASSWORD_LABEL: "Password",
  REGISTER_PASSWORD_PLACEHOLDER: "At least 8 characters",
  REGISTER_PASSWORD_HINT: "Must include uppercase, lowercase, and number",
  REGISTER_CONFIRM_PASSWORD_LABEL: "Confirm Password",
  REGISTER_CONFIRM_PASSWORD_PLACEHOLDER: "Confirm your password",
  REGISTER_BUTTON: "Create Account",
  REGISTER_BUTTON_LOADING: "Creating Account...",
  REGISTER_HAS_ACCOUNT: "Already have an account? ",
  REGISTER_LOGIN_LINK: "Login",
  REGISTER_OVERLAY: "Creating account...",
  REGISTER_SUCCESS: "Account created successfully! Welcome aboard.",
  REGISTER_ERROR_GENERIC: "Registration failed. Please try again.",
  REGISTER_ERROR_CATCH: "Something went wrong. Please try again.",

  // --- Auth: Forgot Password ---
  FORGOT_BACK: "← Back to Login",
  FORGOT_TITLE: "Forgot Password?",
  FORGOT_SUBTITLE: "Enter your email and we'll send you a reset link.",
  FORGOT_EMAIL_LABEL: "Email",
  FORGOT_EMAIL_PLACEHOLDER: "Enter your registered email",
  FORGOT_BUTTON: "Send Reset Link",
  FORGOT_BUTTON_LOADING: "Sending...",
  FORGOT_OVERLAY: "Sending reset email...",

  // --- Courses / Home ---
  COURSES_TITLE: "Explore Courses",
  COURSES_COUNT_SINGLE: "course available",
  COURSES_COUNT_PLURAL: "courses available",
  COURSES_COUNT_AI: "(AI search)",
  COURSES_SEARCH_PLACEHOLDER: "Search courses...",
  COURSES_SEARCH_AI_PLACEHOLDER: "AI-powered search...",
  COURSES_AI_TOGGLE_ENABLE: "Enable AI search",
  COURSES_AI_TOGGLE_DISABLE: "Disable AI search",
  COURSES_AI_RECOMMENDATIONS: "🤖 Recommended for you",
  COURSES_LOADING: "Loading courses...",
  COURSES_EMPTY_TITLE_QUERY: "No courses found",
  COURSES_EMPTY_TITLE: "No courses available",
  COURSES_EMPTY_MSG_AI: "No AI matches found — try a different query",
  COURSES_EMPTY_MSG_QUERY: "Try a different search term",
  COURSES_EMPTY_MSG: "Pull down to refresh or check your connection",
  COURSES_EMPTY_ACTION_CLEAR: "Clear Search",
  COURSES_EMPTY_ACTION_REFRESH: "Refresh",
  COURSES_ERROR_LOAD: "Failed to load courses. Please try again.",
  COURSES_ERROR_REFRESH: "Failed to refresh courses.",
  COURSES_ERROR_BOOKMARK: "Failed to update bookmark.",
  COURSES_RECOMMENDED_A11Y: "Recommended:",

  // --- Bookmarks ---
  BOOKMARKS_TITLE: "📖 My Bookmarks",
  BOOKMARKS_COUNT_SINGLE: "course saved",
  BOOKMARKS_COUNT_PLURAL: "courses saved",
  BOOKMARKS_EMPTY_TITLE: "No bookmarked courses",
  BOOKMARKS_EMPTY_MSG: "Save courses to view them here later",
  BOOKMARKS_EMPTY_ACTION: "Browse Courses",

  // --- Profile ---
  PROFILE_TITLE: "👤 My Profile",
  PROFILE_STATS_HEADER: "Learning Stats",
  PROFILE_STAT_ENROLLED: "Enrolled",
  PROFILE_STAT_SAVED: "Saved",
  PROFILE_STAT_COMPLETED: "Completed",
  PROFILE_SETTINGS_HEADER: "Settings",
  PROFILE_SETTING_PASSWORD: "Change Password",
  PROFILE_SETTING_PASSWORD_SUB: "Update your password",
  PROFILE_SETTING_NOTIFICATIONS: "Notifications",
  PROFILE_SETTING_NOTIFICATIONS_SUB: "Manage settings",
  PROFILE_SETTING_PRIVACY: "Privacy",
  PROFILE_SETTING_PRIVACY_SUB: "Review settings",
  PROFILE_EDIT_BUTTON: "Edit Profile",
  PROFILE_ABOUT_HEADER: "About",
  PROFILE_LOGOUT_BUTTON: "🚪 Logout",
  PROFILE_NOT_LOGGED_IN: "Not logged in",
  PROFILE_NOT_LOGGED_IN_MSG: "Please login to view your profile",
  PROFILE_NOT_LOGGED_IN_ACTION: "Login",
  PROFILE_LOGOUT_CONFIRM_TITLE: "Logout",
  PROFILE_LOGOUT_CONFIRM_MSG: "Are you sure you want to logout?",
  PROFILE_LOGOUT_CANCEL: "Cancel",
  PROFILE_LOGOUT_CONFIRM_BTN: "Logout",
  PROFILE_PASSWORD_COMING_TITLE: "Change Password",
  PROFILE_PASSWORD_COMING_MSG: "This feature is coming soon!",
  PROFILE_PRIVACY_TITLE: "Privacy Policy",
  PROFILE_PRIVACY_MSG:
    "Mini LMS collects only the data necessary to provide the service. " +
    "Your course progress and bookmarks are stored locally on your device. " +
    "We do not sell your data to third parties. " +
    "For questions, contact support@minilms.app",
  PROFILE_PRIVACY_BTN: "Got it",

  // --- Offline / Network ---
  OFFLINE_TITLE: "No internet connection",
  OFFLINE_MSG: "Some features may be unavailable",

  // --- Loading Overlay ---
  LOADING_DEFAULT: "Loading...",

  // --- Notifications ---
  NOTIFICATION_REMINDER_TITLE: "📚 Keep Learning!",
  NOTIFICATION_REMINDER_BODY:
    "You haven't studied today. Pick up where you left off!",

  // --- AI Config ---
  AI_LOG_KEY: "OPENAI_API_KEY",
} as const;

export type StringKey = keyof typeof Strings;
