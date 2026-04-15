# Mini LMS — React Native Expo

A production-ready Mini Learning Management System built with React Native Expo, demonstrating native features, WebView integration, and robust state management.

---

## Screenshots

> Add screenshots of main screens here (Login, Course List, Course Detail, WebView, Profile)

![App Screenshot](assets/images/screenshot-1.jpeg)
![App Screenshot 2](assets/images/screenshot-2.jpeg)
![App Screenshot 3](assets/images/screenshot-3.jpeg)
![App Screenshot 4](assets/images/screenshot-4.jpeg)
![App Screenshot 5](assets/images/screenshot-5.jpeg)
![App Screenshot 6](assets/images/screenshot-6.jpeg)

---

## Demo video link

https://drive.google.com/file/d/1zJu9IAPAYpxcI1LGMn2KwS8RNjReAi2d/view?usp=sharing


---

## Tech Stack

| Category         | Technology                      |
| ---------------- | ------------------------------- |
| Framework        | React Native Expo ~52           |
| Language         | TypeScript (strict mode)        |
| Navigation       | Expo Router ~4                  |
| Styling          | NativeWind ^4 (Tailwind for RN) |
| State Management | Zustand ^4                      |
| Secure Storage   | Expo SecureStore                |
| App Storage      | AsyncStorage                    |
| Lists            | @shopify/flash-list             |
| HTTP Client      | Axios                           |
| Notifications    | expo-notifications              |
| Image Picker     | expo-image-picker               |
| WebView          | react-native-webview            |
| Animations       | react-native-reanimated ~3      |
| Biometric Auth   | expo-local-authentication       |
| Device Security  | expo-device                     |
| AI Integration   | openai (gpt-4o-mini)            |
| CI/CD            | GitHub Actions + EAS Build      |

---

## Setup Instructions

### Prerequisites

- Node.js >= 18
- Expo CLI: `npm install -g expo-cli`
- For Android: Android Studio + emulator or physical device
- For iOS: Xcode (macOS only)

### 1. Clone & Install

```bash
git clone <your-repo-url>
cd mini-lms
npm install
```

### 2. Environment Variables

Create a `.env` file in the project root:

```bash
EXPO_PUBLIC_OPENAI_API_KEY=sk-your-key-here
```

- Replace the value with your real [OpenAI API key](https://platform.openai.com/api-keys)
- `.env` is gitignored — never commit the real key
- If no key is set (or the placeholder is left), AI features are silently disabled and the app works normally without them

The FreeAPI base URL is configured in:

```
src/api/endpoints.ts → API_BASE_URL = "https://api.freeapi.app"
```

### 3. Start Development Server

```bash
npx expo start --clear
```

Then scan the QR code with **Expo Go** (Android/iOS) or press `a` for Android emulator / `i` for iOS simulator.

### 4. Register a Test Account

Since FreeAPI is a shared demo API that resets periodically, you must register a new account each session:

- Open the app → tap **Register**
- Use any email, a username (3–20 alphanumeric chars), and a password with uppercase + lowercase + number (e.g. `Test1234`)

---

## Build APK (Android)

### Development Build (recommended for testing)

```bash
# Install EAS CLI
npm install -g eas-cli

# Login to Expo account
eas login

# Configure (first time only)
eas build:configure

# Build APK
eas build --platform android --profile preview
```

For a local build without EAS:

```bash
npx expo prebuild --clean
cd android && ./gradlew assembleDebug
# APK is at: android/app/build/outputs/apk/debug/app-debug.apk
```

---

## Key Architectural Decisions

### 1. Expo Router for Navigation

File-based routing provides clean separation of auth and app flows via route groups: `(auth)/` and `(app)/`.

### 2. Zustand for State Management

Lightweight store without boilerplate. Auth tokens in `expo-secure-store`, course cache in `AsyncStorage` with versioned keys (`courses_v2_*`) for cache busting.

### 3. Optimistic Profile Updates

FreeAPI's `PUT /users/me` endpoint is not available. Profile edits are applied immediately to local state and persisted to `SecureStore` as `cachedUser`, then merged over API responses on auto-login.

### 4. WebView Bidirectional Communication

`injectedJavaScript` injects `window.__COURSE_CONTEXT__` with full course metadata into the WebView at load time. The HTML template reads this context to render dynamic content.

### 5. Centralised API Endpoints

All API URLs live in `src/api/endpoints.ts` as a single source of truth, preventing hardcoded strings across the codebase.

### 6. Token Refresh with Queue

The Axios interceptor queues concurrent 401 requests while a token refresh is in progress, then retries them — preventing race conditions on parallel API calls.

---

## Features Implemented

### Authentication (Part 1)

- [x] Register / Login / Logout
- [x] Auto-login with stored token on app restart
- [x] Token refresh handling
- [x] Password validation + forgot password flow
- [x] Tokens stored in Expo SecureStore

### Course Catalog (Part 2)

- [x] Course list from FreeAPI `randomproducts` + `randomusers`
- [x] Course thumbnail, instructor name, title, description, bookmark icon
- [x] Pull-to-refresh
- [x] Search / filter
- [x] Pagination (load more)
- [x] Course detail screen with enroll button
- [x] Bookmark toggle with local persistence

### WebView (Part 3)

- [x] Embedded content viewer with dynamic HTML
- [x] Native → WebView communication via `injectedJavaScript`
- [x] WebView error handling with retry
- [x] Loading spinner

### Native Features (Part 4)

- [x] Notification permission request
- [x] Bookmark milestone notification (5+ bookmarks)
- [x] 24-hour reminder notification (scheduled on every app open)

### State & Performance (Part 5)

- [x] Global state: auth, courses, bookmarks
- [x] FlashList with `estimatedItemSize` for optimised rendering
- [x] `useCallback` memoisation on all handlers
- [x] AsyncStorage caching with stale-while-revalidate

### Error Handling (Part 6)

- [x] Axios retry logic (up to 3 retries with exponential backoff)
- [x] Timeout handling (30s)
- [x] Offline mode banner via `expo-network`
- [x] Error Boundary component
- [x] User-friendly snackbar error messages
- [x] WebView error state with retry button

### Profile (Part 1.2)

- [x] Display user info (name, email, avatar)
- [x] Profile picture update via `expo-image-picker`
- [x] Stats: enrolled courses, bookmarks, completed
- [x] Edit profile with optimistic local persistence
- [x] Notifications settings (opens system settings)
- [x] Privacy policy info

---

## Bonus Features (Advanced)

### 🔐 Biometric Authentication

- `expo-local-authentication` — supports Face ID, Fingerprint, Iris
- Login screen shows biometric button automatically when:
  1. Device hardware supports biometrics
  2. User has enrolled biometrics
  3. A valid auth token exists (returning user)
- Authenticates with system biometrics → auto-logins using stored token

### 🛡️ Security — Jailbreak/Root Detection

- On app launch, `expo-device.isRootedExperimentalAsync()` checks if the device is rooted (Android) or jailbroken (iOS)
- If detected, user is shown a security warning alert
- Emulators/simulators are skipped — only runs on real hardware

### 🎬 Reanimated Animations

- `react-native-reanimated` spring + timing animations on `CourseCard`:
  - Cards fade in and slide up from below on first render
  - Bookmark button "pops" (scale spring) on every toggle
- `useSharedValue` + `useAnimatedStyle` — runs on the UI thread (no JS thread jank)

### ♿ Accessibility

- `accessibilityLabel` and `accessibilityRole` on all interactive elements (buttons, links, course cards, headers)
- Screen reader compatible

### 🤖 CI/CD — GitHub Actions

See [.github/workflows/ci.yml](.github/workflows/ci.yml):

- **On every push/PR**: TypeScript type-check + ESLint
- **On merge to `main`**: Triggers EAS Android APK build
- Requires `EXPO_TOKEN` secret in GitHub repository settings

To set up CI:

```bash
# Get your Expo token
eas login
# Add EXPO_TOKEN to GitHub → Settings → Secrets → Actions
```

### 🧠 AI Integration

Powered by **OpenAI `gpt-4o-mini`** via the `openai` npm package.

#### Setup

1. Add your key to `.env`:
   ```
   EXPO_PUBLIC_OPENAI_API_KEY=sk-...
   ```
2. Restart the dev server (`npx expo start --clear`) — Expo bakes `EXPO_PUBLIC_*` vars into the bundle at startup

#### Features

| Feature                 | Where                  | How                                                                                   |
| ----------------------- | ---------------------- | ------------------------------------------------------------------------------------- |
| **Smart Search**        | Courses tab search bar | Tap 🤖 to enable AI mode, then type 3+ chars — results are re-ranked by GPT relevance |
| **Recommended for you** | Top of Courses list    | Horizontal strip of up to 5 personalized picks with a one-line reason each            |

#### How it works

- `src/config/ai.ts` — reads `EXPO_PUBLIC_OPENAI_API_KEY`; `isAIEnabled()` guard returns `false` if the key is missing/placeholder, so the app degrades gracefully
- `src/services/aiService.ts`:
  - `smartSearch(query, courses)` — sends a compact course catalog + query to GPT, returns course IDs ranked by relevance
  - `getRecommendations(allCourses, bookmarkedIds, enrolledIds)` — returns `{ id, reason }[]` of unseen courses the user would likely enjoy
- Both methods return `[]` silently on error or network failure

---

## Known Issues / Limitations

1. **FreeAPI data resets** — FreeAPI is a shared demo API. Registered accounts and data may be wiped periodically. Re-register when this happens.
2. **Profile updates not server-persisted** — `PUT /api/v1/users/me` is not implemented in FreeAPI. Profile edits are persisted locally via SecureStore.
3. **Course enrolment is local only** — FreeAPI has no enrolment endpoint. Enrolment is tracked in local state.
4. **Push notifications require physical device** — Local notifications on iOS simulators may not appear. Use a physical device or Android emulator.
5. **Forgot password email** — FreeAPI sends the reset email but the link in the email points to their own web portal, not back to the app.
