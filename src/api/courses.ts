import {
  ApiResponse,
  Bookmark,
  Course,
  Enrollment,
  PaginatedResponse,
} from "@/types";
import { apiClient } from "./client";
import { ENDPOINTS } from "./endpoints";

export const coursesApi = {
  getAllCourses: async (
    page: number = 1,
    limit: number = 20,
    searchQuery?: string,
  ): Promise<ApiResponse<PaginatedResponse<Course>>> => {
    return apiClient.get(ENDPOINTS.COURSES.LIST(page, limit, searchQuery));
  },

  getCourseDetails: async (courseId: string): Promise<ApiResponse<Course>> => {
    return apiClient.get(ENDPOINTS.COURSES.DETAIL(courseId));
  },

  getRandomProducts: async (limit: number = 20): Promise<ApiResponse<any>> => {
    return apiClient.get(ENDPOINTS.PUBLIC.RANDOM_PRODUCTS(limit));
  },

  getRandomUsers: async (limit: number = 20): Promise<ApiResponse<any>> => {
    return apiClient.get(ENDPOINTS.PUBLIC.RANDOM_USERS(limit));
  },

  enrollCourse: async (courseId: string): Promise<ApiResponse<Enrollment>> => {
    return apiClient.post(ENDPOINTS.COURSES.ENROLL(courseId), {});
  },

  getEnrolledCourses: async (
    page: number = 1,
    limit: number = 20,
  ): Promise<ApiResponse<PaginatedResponse<Course>>> => {
    return apiClient.get(ENDPOINTS.USER.ENROLLED_COURSES(page, limit));
  },

  getCourseProgress: async (
    courseId: string,
  ): Promise<
    ApiResponse<{
      courseId: string;
      progress: number;
      completedLessons: number;
      totalLessons: number;
      lastAccessedAt: string;
    }>
  > => {
    return apiClient.get(ENDPOINTS.COURSES.PROGRESS_GET(courseId));
  },

  updateCourseProgress: async (
    courseId: string,
    progress: number,
  ): Promise<ApiResponse<{ progress: number }>> => {
    return apiClient.put(ENDPOINTS.COURSES.PROGRESS_UPDATE(courseId), {
      progress,
    });
  },

  bookmarkCourse: async (courseId: string): Promise<ApiResponse<Bookmark>> => {
    return apiClient.post(ENDPOINTS.COURSES.BOOKMARK_ADD(courseId), {});
  },

  removeBookmark: async (
    courseId: string,
  ): Promise<ApiResponse<{ success: boolean }>> => {
    return apiClient.delete(ENDPOINTS.COURSES.BOOKMARK_REMOVE(courseId));
  },

  getBookmarkedCourses: async (
    page: number = 1,
    limit: number = 20,
  ): Promise<ApiResponse<PaginatedResponse<Course>>> => {
    return apiClient.get(ENDPOINTS.USER.BOOKMARKED_COURSES(page, limit));
  },

  getCourseReviews: async (
    courseId: string,
    page: number = 1,
    limit: number = 10,
  ): Promise<
    ApiResponse<
      PaginatedResponse<{
        id: string;
        userId: string;
        rating: number;
        comment: string;
        createdAt: string;
      }>
    >
  > => {
    return apiClient.get(ENDPOINTS.COURSES.REVIEWS_GET(courseId, page, limit));
  },

  addCourseReview: async (
    courseId: string,
    rating: number,
    comment: string,
  ): Promise<ApiResponse<any>> => {
    return apiClient.post(ENDPOINTS.COURSES.REVIEWS_ADD(courseId), {
      rating,
      comment,
    });
  },

  getRecommendedCourses: async (
    limit: number = 10,
  ): Promise<ApiResponse<Course[]>> => {
    return apiClient.get(ENDPOINTS.USER.RECOMMENDATIONS(limit));
  },

  searchCourses: async (
    query: string,
    page: number = 1,
    limit: number = 20,
  ): Promise<ApiResponse<PaginatedResponse<Course>>> => {
    return apiClient.get(ENDPOINTS.COURSES.SEARCH(query, page, limit));
  },
};
