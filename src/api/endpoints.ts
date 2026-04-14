/**
 * API Endpoints
 * Single source of truth for all API base URL and endpoint paths.
 */

export const API_BASE_URL = "https://api.freeapi.app";

export const ENDPOINTS = {
  // ── Auth ────────────────────────────────────────────────────────────────
  AUTH: {
    REGISTER: "/api/v1/users/register",
    LOGIN: "/api/v1/users/login",
    LOGOUT: "/api/v1/users/logout",
    REFRESH_TOKEN: "/api/v1/users/refresh-token",
    CURRENT_USER: "/api/v1/users/current-user",
    UPDATE_PROFILE: "/api/v1/users/me",
    UPLOAD_AVATAR: "/api/v1/users/profile-picture",
    STATS: "/api/v1/users/me/stats",
    FORGOT_PASSWORD: "/api/v1/users/forgot-password",
    RESET_PASSWORD: "/api/v1/users/reset-password",
  },

  // ── Public / Mock data ───────────────────────────────────────────────────
  PUBLIC: {
    RANDOM_PRODUCTS: (limit: number) =>
      `/api/v1/public/randomproducts?limit=${limit}`,
    RANDOM_USERS: (limit: number) =>
      `/api/v1/public/randomusers?limit=${limit}`,
  },

  // ── Courses ──────────────────────────────────────────────────────────────
  COURSES: {
    LIST: (page: number, limit: number, search?: string) => {
      const params = new URLSearchParams({
        page: String(page),
        limit: String(limit),
        ...(search ? { search } : {}),
      });
      return `/api/v1/public/courses?${params}`;
    },
    DETAIL: (courseId: string) => `/api/v1/courses/${courseId}`,
    ENROLL: (courseId: string) => `/api/v1/courses/${courseId}/enroll`,
    PROGRESS_GET: (courseId: string) => `/api/v1/courses/${courseId}/progress`,
    PROGRESS_UPDATE: (courseId: string) =>
      `/api/v1/courses/${courseId}/progress`,
    BOOKMARK_ADD: (courseId: string) => `/api/v1/courses/${courseId}/bookmark`,
    BOOKMARK_REMOVE: (courseId: string) =>
      `/api/v1/courses/${courseId}/bookmark`,
    REVIEWS_GET: (courseId: string, page: number, limit: number) =>
      `/api/v1/courses/${courseId}/reviews?page=${page}&limit=${limit}`,
    REVIEWS_ADD: (courseId: string) => `/api/v1/courses/${courseId}/reviews`,
    SEARCH: (query: string, page: number, limit: number) =>
      `/api/v1/courses/search?q=${encodeURIComponent(query)}&page=${page}&limit=${limit}`,
  },

  // ── User-scoped ───────────────────────────────────────────────────────────
  USER: {
    ENROLLED_COURSES: (page: number, limit: number) =>
      `/api/v1/users/me/courses?page=${page}&limit=${limit}`,
    BOOKMARKED_COURSES: (page: number, limit: number) =>
      `/api/v1/users/me/bookmarks?page=${page}&limit=${limit}`,
    RECOMMENDATIONS: (limit: number) =>
      `/api/v1/users/me/recommendations?limit=${limit}`,
  },
} as const;
