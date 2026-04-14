import { AuthState, User } from "@/types";
import { authApi } from "@api/auth";
import { biometricService } from "@services/biometricService";
import { setSentryUser } from "@services/sentryService";
import { storageService } from "@services/storageService";
import { create } from "zustand";

interface AuthStoreState extends AuthState {
  setUser: (user: User | null) => void;
  setToken: (token: string | null) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  login: (email: string, password: string) => Promise<boolean>;
  register: (
    username: string,
    email: string,
    password: string,
  ) => Promise<boolean>;
  logout: () => Promise<void>;
  autoLogin: () => Promise<boolean>;
  updateProfile: (updates: Partial<User>) => Promise<boolean>;
  forgotPassword: (email: string) => Promise<boolean>;
  biometricLogin: () => Promise<boolean>;
  isBiometricAvailable: () => Promise<boolean>;
  clearError: () => void;
  refreshTokenIfNeeded: () => Promise<boolean>;
}

export const useAuthStore = create<AuthStoreState>((set, get) => ({
  // Initial state
  user: null,
  token: null,
  isAuthenticated: false,
  isLoading: false,
  error: null,

  // State setters
  setUser: (user) => set({ user }),
  setToken: (token) => set({ token, isAuthenticated: token !== null }),
  setLoading: (isLoading) => set({ isLoading }),
  setError: (error) => set({ error }),
  clearError: () => set({ error: null }),

  /**
   * Login user with credentials
   */
  login: async (email: string, password: string) => {
    set({ isLoading: true, error: null });
    const normalizedEmail = email.trim().toLowerCase();
    try {
      const response = await authApi.login({
        email: normalizedEmail,
        password,
      });

      if (response.success && response.data) {
        const { user, accessToken, refreshToken } = response.data;

        // Store tokens securely
        await storageService.setSecure("authToken", accessToken);
        if (refreshToken) {
          await storageService.setSecure("refreshToken", refreshToken);
        }
        await storageService.setSecure("userId", user.id);

        set({
          user,
          token: accessToken,
          isAuthenticated: true,
          isLoading: false,
          error: null,
        });

        setSentryUser({
          id: user.id,
          email: user.email,
          username: user.username,
        });

        return true;
      } else {
        const errorMsg = response.message || "Login failed";
        set({ error: errorMsg, isLoading: false });
        return false;
      }
    } catch (error: any) {
      const errorMsg = error.message || "Login failed. Please try again.";
      set({ error: errorMsg, isLoading: false });
      return false;
    }
  },

  /**
   * Register new user
   */
  register: async (username: string, email: string, password: string) => {
    set({ isLoading: true, error: null });
    const normalizedEmail = email.trim().toLowerCase();
    try {
      const response = await authApi.register({
        username,
        email: normalizedEmail,
        password,
      });

      if (response.success) {
        // Registration succeeded — FreeAPI does not return tokens on register,
        // so immediately log in to obtain them.
        return await get().login(normalizedEmail, password);
      } else {
        const errorMsg = response.message || "Registration failed";
        set({ error: errorMsg, isLoading: false });
        return false;
      }
    } catch (error: any) {
      const errorMsg =
        error.message || "Registration failed. Please try again.";
      set({ error: errorMsg, isLoading: false });
      return false;
    }
  },

  /**
   * Logout user and clear all data
   */
  logout: async () => {
    set({ isLoading: true });
    try {
      // Call logout API
      await authApi.logout().catch(() => {
        // Continue even if API fails
      });

      // Clear secure storage
      await storageService.removeSecure("authToken");
      await storageService.removeSecure("refreshToken");
      await storageService.removeSecure("userId");
      await storageService.removeSecure("cachedUser");

      // ✅ IMPORTANT: Clear ALL state - no persistence
      set({
        user: null,
        token: null,
        isAuthenticated: false,
        isLoading: false,
        error: null,
      });

      setSentryUser(null);
    } catch (error: any) {
      console.error("Logout error:", error);
      // Clear state anyway
      set({
        user: null,
        token: null,
        isAuthenticated: false,
        isLoading: false,
        error: null,
      });
    }
  },

  /**
   * Auto-login with stored token
   */
  autoLogin: async () => {
    set({ isLoading: true });
    try {
      const token = await storageService.getSecure("authToken");

      if (!token) {
        set({ isLoading: false, isAuthenticated: false });
        return false;
      }

      set({ token });

      try {
        const response = await authApi.getCurrentUser();
        if (response.success && response.data) {
          // Merge with any locally-saved profile edits
          const cachedUserStr = await storageService.getSecure("cachedUser");
          const cachedUser: User | null = cachedUserStr
            ? JSON.parse(cachedUserStr)
            : null;
          const mergedUser: User =
            cachedUser && cachedUser.id === response.data.id
              ? { ...response.data, ...cachedUser, id: response.data.id }
              : response.data;
          set({
            user: mergedUser,
            token,
            isAuthenticated: true,
            isLoading: false,
            error: null,
          });
          setSentryUser({
            id: mergedUser.id,
            email: mergedUser.email,
            username: mergedUser.username,
          });
          return true;
        } else {
          await storageService.removeSecure("authToken");
          set({
            token: null,
            isAuthenticated: false,
            isLoading: false,
            user: null,
          });
          return false;
        }
      } catch (error) {
        console.error("Auto-login error:", error);
        set({ isLoading: false, isAuthenticated: false });
        return false;
      }
    } catch (error) {
      console.error("Get token error:", error);
      set({ isLoading: false, isAuthenticated: false });
      return false;
    }
  },

  /**
   * Update user profile
   * Applies changes locally immediately; attempts API sync silently.
   */
  updateProfile: async (updates: Partial<User>) => {
    set({ isLoading: true, error: null });
    try {
      const currentUser = get().user;
      if (!currentUser) {
        set({ isLoading: false, error: "No user logged in" });
        return false;
      }

      // Merge updates into current user immediately (optimistic update)
      const updatedUser: User = { ...currentUser, ...updates };
      set({ user: updatedUser, isLoading: false, error: null });

      // Persist updated user to SecureStore so it survives app restart
      await storageService.setSecure("cachedUser", JSON.stringify(updatedUser));

      // Attempt API sync silently — not critical if it fails (FreeAPI limitation)
      authApi.updateProfile(updates).catch(() => {});

      return true;
    } catch (error: any) {
      const errorMsg =
        error.message || "Profile update failed. Please try again.";
      set({ error: errorMsg, isLoading: false });
      return false;
    }
  },

  /**
   * Send forgot password email
   */
  forgotPassword: async (email: string) => {
    set({ isLoading: true, error: null });
    try {
      const response = await authApi.forgotPassword(email.trim().toLowerCase());
      set({ isLoading: false });
      return response.success;
    } catch (error: any) {
      const errorMsg =
        error.message || "Failed to send reset email. Please try again.";
      set({ error: errorMsg, isLoading: false });
      return false;
    }
  },

  /**
   * Check if biometric login is available (device supports it + stored token exists)
   */
  isBiometricAvailable: async () => {
    const hasToken = !!(await storageService.getSecure("authToken"));
    const bioAvailable = await biometricService.isAvailable();
    return hasToken && bioAvailable;
  },

  /**
   * Authenticate via biometrics then auto-login with stored token
   */
  biometricLogin: async () => {
    const label = await biometricService.getBiometricLabel();
    const authenticated = await biometricService.authenticate(
      `Use ${label} to sign in to Mini LMS`,
    );
    if (!authenticated) return false;
    return await get().autoLogin();
  },

  /**
   * Refresh token if expired
   */
  refreshTokenIfNeeded: async () => {
    try {
      const refreshToken = await storageService.getSecure("refreshToken");
      if (!refreshToken) {
        return false;
      }

      const response = await authApi.refreshToken(refreshToken);
      if (response.success && response.data) {
        const { accessToken, refreshToken: newRefreshToken } = response.data;

        await storageService.setSecure("authToken", accessToken);
        if (newRefreshToken) {
          await storageService.setSecure("refreshToken", newRefreshToken);
        }

        set({ token: accessToken });
        return true;
      }

      return false;
    } catch (error) {
      console.error("Token refresh failed:", error);
      return false;
    }
  },
}));

/**
 * Custom hook for auth
 */
export const useAuth = () => {
  const { user, isAuthenticated, isLoading, error } = useAuthStore();
  return {
    user,
    isAuthenticated,
    isLoading,
    error,
  };
};
