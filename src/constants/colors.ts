/**
 * App color palette — single source of truth.
 * Import from here instead of using raw hex strings anywhere in the codebase.
 */

export const Colors = {
  // --- Brand ---
  primary: "#6366f1", // indigo-500 — main brand color
  primaryDark: "#4f46e5", // indigo-600 — darker variant (badges, highlights)
  primaryLight: "#e0e7ff", // indigo-100 — light tint (thumbnail bg, chips)
  primaryMuted: "#f5f3ff", // indigo-50  — very light (recommendation cards)
  primaryBorder: "#e0d9fa", // recommendation card border

  // --- Neutrals ---
  white: "#ffffff",
  black: "#000000",
  background: "#ffffff", // SafeAreaView / screen background
  surface: "#f3f4f6", // gray-100 — secondary surface, placeholder bg
  border: "#e5e7eb", // gray-200 — default border / AI toggle inactive bg
  placeholder: "#9ca3af", // gray-400 — TextInput placeholder text

  // --- Avatar / Profile ---
  avatarBorder: "#a5b4fc", // indigo-300

  // --- Overlay / Modals ---
  modalBackdrop: "rgba(0,0,0,0.5)",
  modalHandle: "#e5e7eb",

  // --- Shadow ---
  shadow: "#000000",

  // --- Semantic (mirrors Tailwind classes used in NativeWind) ---
  success: "#059669", // emerald-600
  error: "#dc2626", // red-600
  info: "#6366f1", // indigo-600
  warning: "#d97706", // amber-600
  errorBg: "#fef2f2", // red-50
  errorBorder: "#fecaca", // red-200
  errorText: "#b91c1c", // red-700
} as const;

export type ColorKey = keyof typeof Colors;
