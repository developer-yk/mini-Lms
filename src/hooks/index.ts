import { AppError, NetworkStatus } from "@/types";
import { networkService } from "@services/networkService";
import { notificationService } from "@services/notificationService";
import { useAuthStore } from "@store/authStore";
import { useCourseStore } from "@store/courseStore";
import { useCallback, useEffect, useRef, useState } from "react";

/**
 * ==================== AUTHENTICATION HOOKS ====================
 */

/**
 * Hook for authentication state and actions
 * @returns Auth state and methods
 */
export const useAuth = () => {
  const {
    user,
    token,
    isAuthenticated,
    isLoading,
    error,
    login,
    register,
    logout,
    autoLogin,
    clearError,
  } = useAuthStore();

  return {
    user,
    token,
    isAuthenticated,
    isLoading,
    error,
    login,
    register,
    logout,
    autoLogin,
    clearError,
  };
};

/**
 * ==================== NETWORK HOOKS ====================
 */

/**
 * Hook for monitoring network status
 * @returns Current network status with real-time updates
 */
export const useNetworkStatus = () => {
  const [networkStatus, setNetworkStatus] = useState<NetworkStatus>(
    networkService.getCurrentStatus(),
  );

  useEffect(() => {
    const stopMonitoring = networkService.startMonitoring();
    const unsubscribe = networkService.addListener((status) => {
      setNetworkStatus(status);
    });

    return () => {
      stopMonitoring();
      unsubscribe();
    };
  }, []);

  return networkStatus;
};

/**
 * ==================== ASYNC HOOKS ====================
 */

/**
 * Generic hook for handling async operations with retry logic
 * @template T Return type
 * @param asyncFunction Function to execute
 * @param immediate Execute immediately on mount
 * @param dependencies Dependencies for effect
 * @returns Status, data, error, and execute function
 */
export const useAsync = <T>(
  asyncFunction: () => Promise<T>,
  immediate: boolean = true,
  dependencies: any[] = [],
) => {
  const [status, setStatus] = useState<
    "idle" | "pending" | "success" | "error"
  >("idle");
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<AppError | null>(null);
  const retryCount = useRef(0);
  const maxRetries = 3;

  const execute = useCallback(async () => {
    setStatus("pending");
    setData(null);
    setError(null);
    retryCount.current = 0;

    const executeWithRetry = async (): Promise<void> => {
      try {
        const response = await asyncFunction();
        setData(response);
        setStatus("success");
        retryCount.current = 0;
      } catch (err) {
        const appError =
          err instanceof Error
            ? (err as AppError)
            : (new Error(String(err)) as AppError);

        if (appError.retryable && retryCount.current < maxRetries) {
          retryCount.current++;
          const delay = Math.pow(2, retryCount.current) * 1000;
          await new Promise((resolve) => setTimeout(resolve, delay));
          return executeWithRetry();
        }

        setError(appError);
        setStatus("error");
      }
    };

    return executeWithRetry();
  }, [asyncFunction]);

  useEffect(() => {
    if (immediate) {
      execute();
    }
  }, [execute, immediate, ...dependencies]);

  return { execute, status, data, error, isLoading: status === "pending" };
};

/**
 * ==================== SEARCH HOOKS ====================
 */

/**
 * Hook for debouncing values
 * @template T Value type
 * @param value Value to debounce
 * @param delay Debounce delay in ms
 * @returns Debounced value
 */
export const useDebounce = <T>(value: T, delay: number): T => {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => clearTimeout(handler);
  }, [value, delay]);

  return debouncedValue;
};

/**
 * ==================== COURSE HOOKS ====================
 */

/**
 * Hook for fetching courses
 * @param page Page number
 * @param limit Items per page
 * @returns Loading, error, and refetch function
 */
export const useFetchCourses = (page: number = 1, limit: number = 20) => {
  const { fetchCourses } = useCourseStore();
  const { isLoading, data, error, execute } = useAsync(
    () => fetchCourses(page, limit).then((success) => ({ success })),
    true,
    [page, limit],
  );

  return {
    isLoading: isLoading || false,
    error: error?.message,
    refetch: execute,
  };
};

/**
 * ==================== NOTIFICATION HOOKS ====================
 */

/**
 * Hook for managing notification permissions
 * @returns Permission status and request function
 */
export const useNotificationPermissions = () => {
  const [hasPermission, setHasPermission] = useState(false);
  const [isRequesting, setIsRequesting] = useState(false);

  const requestPermissions = useCallback(async () => {
    setIsRequesting(true);
    try {
      const granted = await notificationService.requestPermissions();
      setHasPermission(granted);
      return granted;
    } catch (error) {
      console.error("Failed to request notification permissions:", error);
      return false;
    } finally {
      setIsRequesting(false);
    }
  }, []);

  useEffect(() => {
    const checkPermissions = async () => {
      try {
        await notificationService.getScheduledNotifications();
        setHasPermission(true);
      } catch (error) {
        setHasPermission(false);
      }
    };

    checkPermissions();
  }, []);

  return { hasPermission, isRequesting, requestPermissions };
};

/**
 * ==================== UTILITY HOOKS ====================
 */

/**
 * Hook for tracking previous value
 * @template T Value type
 * @param value Current value
 * @returns Previous value
 */
export const usePrevious = <T>(value: T): T | undefined => {
  const ref = useRef<T>();

  useEffect(() => {
    ref.current = value;
  }, [value]);

  return ref.current;
};

/**
 * Hook for tracking app state
 * @returns App open state and last opened time
 */
export const useAppState = () => {
  const { user } = useAuthStore();
  const [isAppOpen, setIsAppOpen] = useState(true);
  const [lastOpenedAt, setLastOpenedAt] = useState<Date | null>(null);

  useEffect(() => {
    const now = new Date();
    setLastOpenedAt(now);

    const checkReminder = async () => {
      await notificationService.scheduleReminderIfInactive(lastOpenedAt);
    };

    if (lastOpenedAt) {
      checkReminder();
    }
  }, [isAppOpen]);

  return {
    isAppOpen,
    lastOpenedAt,
    setIsAppOpen,
  };
};

/**
 * Hook for memoized course list
 * @returns Filtered courses
 */
export const useMemoizedCourses = () => {
  const { courses, searchQuery, getFilteredCourses } = useCourseStore();
  const [memoizedCourses, setMemoizedCourses] = useState(courses);

  useEffect(() => {
    const timer = setTimeout(() => {
      setMemoizedCourses(getFilteredCourses());
    }, 300);

    return () => clearTimeout(timer);
  }, [searchQuery, getFilteredCourses]);

  return memoizedCourses;
};
