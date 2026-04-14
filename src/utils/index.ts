import { FormValidationResult, ValidationError } from "@/types";

/**
 * ==================== VALIDATORS ====================
 */

export const validators = {
  /**
   * Validate email format
   */
  isValidEmail: (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  },

  /**
   * Validate password strength
   * Requires: 8+ chars, 1 uppercase, 1 lowercase, 1 number
   */
  isValidPassword: (password: string): boolean => {
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;
    return passwordRegex.test(password);
  },

  /**
   * Validate username format
   * Allows: 3-20 chars, alphanumeric and underscore
   */
  isValidUsername: (username: string): boolean => {
    const usernameRegex = /^[a-zA-Z0-9_]{3,20}$/;
    return usernameRegex.test(username);
  },

  /**
   * Validate login form
   */
  validateLoginForm: (
    email: string,
    password: string,
  ): FormValidationResult => {
    const errors: ValidationError[] = [];

    if (!email.trim()) {
      errors.push({ field: "email", message: "Email is required" });
    } else if (!validators.isValidEmail(email)) {
      errors.push({ field: "email", message: "Invalid email format" });
    }

    if (!password) {
      errors.push({ field: "password", message: "Password is required" });
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  },

  /**
   * Validate registration form
   */
  validateRegistrationForm: (
    username: string,
    email: string,
    password: string,
    confirmPassword: string,
  ): FormValidationResult => {
    const errors: ValidationError[] = [];

    if (!username.trim()) {
      errors.push({ field: "username", message: "Username is required" });
    } else if (!validators.isValidUsername(username)) {
      errors.push({
        field: "username",
        message:
          "Username must be 3-20 characters, alphanumeric and underscore",
      });
    }

    if (!email.trim()) {
      errors.push({ field: "email", message: "Email is required" });
    } else if (!validators.isValidEmail(email)) {
      errors.push({ field: "email", message: "Invalid email format" });
    }

    if (!password) {
      errors.push({ field: "password", message: "Password is required" });
    } else if (!validators.isValidPassword(password)) {
      errors.push({
        field: "password",
        message:
          "Password must be at least 8 characters with uppercase, lowercase, and number",
      });
    }

    if (!confirmPassword) {
      errors.push({
        field: "confirmPassword",
        message: "Please confirm password",
      });
    } else if (password !== confirmPassword) {
      errors.push({
        field: "confirmPassword",
        message: "Passwords do not match",
      });
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  },
};

/**
 * ==================== FORMATTERS ====================
 */

export const formatters = {
  /**
   * Format currency
   */
  formatCurrency: (amount: number, currency: string = "USD"): string => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
    }).format(amount);
  },

  /**
   * Format date
   */
  formatDate: (
    date: Date | string,
    format: "short" | "long" = "short",
  ): string => {
    const dateObj = typeof date === "string" ? new Date(date) : date;
    if (format === "short") {
      return dateObj.toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
      });
    }
    return dateObj.toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  },

  /**
   * Format time ago (e.g., "2 hours ago")
   */
  formatTimeAgo: (date: Date | string): string => {
    const dateObj = typeof date === "string" ? new Date(date) : date;
    const seconds = Math.floor(
      (new Date().getTime() - dateObj.getTime()) / 1000,
    );

    let interval = seconds / 31536000;
    if (interval > 1) return Math.floor(interval) + " years ago";

    interval = seconds / 2592000;
    if (interval > 1) return Math.floor(interval) + " months ago";

    interval = seconds / 86400;
    if (interval > 1) return Math.floor(interval) + " days ago";

    interval = seconds / 3600;
    if (interval > 1) return Math.floor(interval) + " hours ago";

    interval = seconds / 60;
    if (interval > 1) return Math.floor(interval) + " minutes ago";

    return Math.floor(seconds) + " seconds ago";
  },

  /**
   * Format duration from hours
   */
  formatDuration: (hours: number): string => {
    if (hours < 1) {
      const minutes = Math.round(hours * 60);
      return `${minutes}m`;
    }
    if (hours < 24) {
      return `${hours.toFixed(1)}h`;
    }
    const days = Math.floor(hours / 24);
    const remainingHours = Math.round(hours % 24);
    return `${days}d ${remainingHours}h`;
  },

  /**
   * Truncate text with ellipsis
   */
  truncateText: (text: string, maxLength: number): string => {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + "...";
  },

  /**
   * Format rating to 1 decimal place
   */
  formatRating: (rating: number): string => {
    return (Math.round(rating * 10) / 10).toFixed(1);
  },

  /**
   * Format large numbers (e.g., 1000 -> 1K)
   */
  formatStudentCount: (count: number): string => {
    if (count >= 1000000) {
      return (count / 1000000).toFixed(1) + "M";
    }
    if (count >= 1000) {
      return (count / 1000).toFixed(1) + "K";
    }
    return count.toString();
  },
};

/**
 * ==================== CONSTANTS ====================
 */

export const CONSTANTS = {
  // API
  API_BASE_URL: "https://api.freeapi.app",
  API_TIMEOUT: 30000,

  // Storage keys
  STORAGE_KEYS: {
    AUTH_TOKEN: "authToken",
    REFRESH_TOKEN: "refreshToken",
    USER_ID: "userId",
    USER_PREFERENCES: "userPreferences",
    BOOKMARKED_COURSES: "bookmarkedCourses",
    ENROLLED_COURSES: "enrolledCourses",
    APP_OPENED_AT: "appOpenedAt",
    NOTIFICATION_COUNT: "notificationCount",
  },

  // Pagination
  PAGINATION: {
    DEFAULT_PAGE: 1,
    DEFAULT_LIMIT: 20,
    MAX_LIMIT: 100,
  },

  // UI
  SCREEN_PADDING: 16,
  BORDER_RADIUS: 12,

  // Animation durations (ms)
  ANIMATION_DURATION: {
    SHORT: 200,
    MEDIUM: 300,
    LONG: 500,
  },

  // Network timeouts
  NETWORK: {
    REQUEST_TIMEOUT: 30000,
    RETRY_ATTEMPTS: 3,
    RETRY_DELAY: 1000,
  },

  // Notification types
  NOTIFICATION_TYPES: {
    BOOKMARK: "bookmark",
    REMINDER: "reminder",
    ACHIEVEMENT: "achievement",
    PROMOTION: "promotion",
  },

  // Error codes
  ERROR_CODES: {
    NETWORK_ERROR: "NETWORK_ERROR",
    TIMEOUT: "TIMEOUT",
    UNAUTHORIZED: "UNAUTHORIZED",
    FORBIDDEN: "FORBIDDEN",
    NOT_FOUND: "NOT_FOUND",
    SERVER_ERROR: "SERVER_ERROR",
    UNKNOWN: "UNKNOWN",
  },
};

/**
 * ==================== RETRY UTILITIES ====================
 */

export const retryUtils = {
  /**
   * Retry a function with exponential backoff
   */
  retryWithBackoff: async <T>(
    fn: () => Promise<T>,
    maxRetries: number = 3,
    initialDelay: number = 1000,
  ): Promise<T> => {
    let lastError: Error | null = null;

    for (let i = 0; i < maxRetries; i++) {
      try {
        return await fn();
      } catch (error) {
        lastError = error as Error;
        if (i < maxRetries - 1) {
          const delay = initialDelay * Math.pow(2, i);
          await new Promise((resolve) => setTimeout(resolve, delay));
        }
      }
    }

    throw lastError || new Error("Retry failed");
  },
};

/**
 * ==================== STRING UTILITIES ====================
 */

export const stringUtils = {
  /**
   * Capitalize first letter
   */
  capitalize: (str: string): string => {
    return str.charAt(0).toUpperCase() + str.slice(1);
  },

  /**
   * Convert to title case
   */
  toTitleCase: (str: string): string => {
    return str.replace(
      /\w\S*/g,
      (txt) => txt.charAt(0).toUpperCase() + txt.substr(1).toLowerCase(),
    );
  },

  /**
   * Generate random ID
   */
  generateId: (): string => {
    return (
      Math.random().toString(36).substring(2, 15) +
      Math.random().toString(36).substring(2, 15)
    );
  },
};
