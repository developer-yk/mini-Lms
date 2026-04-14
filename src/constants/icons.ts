/**
 * All icons and illustration image sources — single source of truth.
 * Emoji icons: used as <Text> children.
 * Illustrations: remote CDN images used in EmptyState.
 */

// --- Emoji icons ---
export const Icons = {
  // App
  APP_LOGO: "📚",

  // Navigation / Tabs
  TAB_HOME: "🏠",
  TAB_BOOKMARKS: "🔖",
  TAB_PROFILE: "👤",

  // Course Card
  RATING: "⭐",
  STUDENTS: "👥",
  DURATION: "📚",
  CLOCK: "🕐",
  BOOKMARK_ACTIVE: "🔖",
  BOOKMARK_INACTIVE: "📌",
  BOOKMARK_LOADING: "⏳",

  // Course Detail
  INSTRUCTOR: "👨‍🏫",
  ENROLL: "📖",
  PREVIEW: "👁️",
  LEARN_CHECK: "✓",
  COURSE_CONTENT: "📚",
  START_LEARNING: "🚀",
  CLOSE: "✕",

  // Search
  SEARCH: "🔍",
  SEARCH_LOADING: "⏳",
  AI: "🤖",

  // Bookmarks Screen
  BOOKMARKS_TITLE: "📖",

  // Profile
  PROFILE: "👤",
  EDIT: "✏️",
  ENROLLED: "📚",
  SAVED: "🔖",
  COMPLETED: "✅",
  PASSWORD: "🔐",
  NOTIFICATIONS: "🔔",
  PRIVACY: "🔒",
  LOGOUT: "🚪",
  ABOUT_GROW: "🚀",

  // Auth
  BIOMETRIC_DEFAULT: "👆",
  FORGOT_SUCCESS: "📬",

  // Notifications
  NOTIFICATION: "📚",

  // Snackbar variants
  SNACK_SUCCESS: "✓",
  SNACK_ERROR: "✕",
  SNACK_INFO: "ℹ",
  SNACK_WARNING: "⚠",

  // Offline
  OFFLINE: "📡",
} as const;

export type IconKey = keyof typeof Icons;

// --- Illustration image sources (for EmptyState) ---
export const Illustrations = {
  BOOKS: { uri: "https://cdn-icons-png.flaticon.com/512/2232/2232688.png" },
  SEARCH: { uri: "https://cdn-icons-png.flaticon.com/512/5765/5765472.png" },
  BOOKMARK: { uri: "https://cdn-icons-png.flaticon.com/512/2541/2541979.png" },
  PROFILE: { uri: "https://cdn-icons-png.flaticon.com/512/1077/1077114.png" },
  ERROR: { uri: "https://cdn-icons-png.flaticon.com/512/753/753345.png" },
  DEFAULT: { uri: "https://cdn-icons-png.flaticon.com/512/2748/2748558.png" },
} as const;

// --- Placeholder image URLs ---
export const Images = {
  COURSE_PLACEHOLDER: "https://placehold.co/300x200/e0e7ff/4f46e5?text=Course",
} as const;
