import { Course, CourseState } from "@/types";
import { coursesApi } from "@api/courses";
import { Images } from "@constants/icons";
import { notificationService } from "@services/notificationService";
import { storageService } from "@services/storageService";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

/**
 * CourseStore - Manages courses and bookmarks state
 * Handles fetching, caching, searching, and bookmarking
 */

interface CourseStoreState extends CourseState {
  fetchCourses: (
    page?: number,
    limit?: number,
    forceRefresh?: boolean,
  ) => Promise<boolean>;
  fetchBookmarkedCourses: (page?: number, limit?: number) => Promise<boolean>;
  fetchEnrolledCourses: (page?: number, limit?: number) => Promise<boolean>;
  setCourses: (courses: Course[]) => void;
  setSelectedCourse: (course: Course | null) => void;
  setSearchQuery: (query: string) => void;
  toggleBookmark: (courseId: string) => Promise<boolean>;
  enrollCourse: (courseId: string) => Promise<boolean>;
  searchCourses: (query: string) => Promise<boolean>;
  getCourseById: (courseId: string) => Course | undefined;
  getFilteredCourses: () => Course[];
  clearError: () => void;
  setCacheExpiry: (minutes: number) => void;
}

interface CacheMetadata {
  timestamp: number;
  expiryMinutes: number;
}

export const useCourseStore = create<CourseStoreState>()(
  persist(
    (set, get) => {
      let cacheExpiry = 30; // 30 minutes

      return {
        // Initial state
        courses: [],
        bookmarkedCourses: [],
        enrolledCourses: [],
        selectedCourse: null,
        isLoading: false,
        error: null,
        searchQuery: "",

        // State setters
        setCourses: (courses) => set({ courses }),
        setSelectedCourse: (course) => set({ selectedCourse: course }),
        setSearchQuery: (query) => set({ searchQuery: query }),
        clearError: () => set({ error: null }),
        setCacheExpiry: (minutes) => {
          cacheExpiry = minutes;
        },

        /**
         * Fetch courses with caching
         */
        fetchCourses: async (page = 1, limit = 20, forceRefresh = false) => {
          // Check cache first
          if (!forceRefresh && !get().isLoading) {
            const cachedCourses = await storageService.getAsync<Course[]>(
              `courses_v2_page_${page}`,
            );
            const cacheMetadata = await storageService.getAsync<CacheMetadata>(
              `courses_v2_cache_meta_${page}`,
            );

            if (
              cachedCourses &&
              cacheMetadata &&
              Date.now() - cacheMetadata.timestamp <
                cacheMetadata.expiryMinutes * 60 * 1000
            ) {
              set({ courses: cachedCourses, error: null });
              return true;
            }
          }

          set({ isLoading: true, error: null });
          try {
            // Fetch from mock API
            const productsResponse = await coursesApi.getRandomProducts(limit);
            const usersResponse = await coursesApi.getRandomUsers(
              Math.ceil(limit / 5),
            );

            if (productsResponse.success && usersResponse.success) {
              // API returns { data: { data: [...], page, limit, ... } }
              const products =
                productsResponse.data?.data || productsResponse.data || [];
              const users =
                usersResponse.data?.data || usersResponse.data || [];

              // Map products to courses
              const courses: Course[] = (
                Array.isArray(products) ? products : []
              ).map((product: any, index: number) => {
                const user = users[index % (users.length || 1)];
                return {
                  id: String(product.id || `course_${index}`),
                  title: product.title || product.name || "Untitled Course",
                  description:
                    product.description || "No description available",
                  instructor: {
                    id: String(
                      user?.id || user?.login?.uuid || `instructor_${index}`,
                    ),
                    firstName:
                      user?.name?.first || user?.first_name || "Instructor",
                    lastName: user?.name?.last || user?.last_name || "",
                    email: user?.email,
                    image: user?.picture?.medium || user?.image,
                  },
                  thumbnail:
                    product.thumbnail ||
                    product.image ||
                    Images.COURSE_PLACEHOLDER,
                  rating: product.rating || Math.floor(Math.random() * 5) + 1,
                  studentsCount: Math.floor(Math.random() * 5000) + 100,
                  price: product.price || Math.floor(Math.random() * 200) + 10,
                  duration: `${Math.floor(Math.random() * 40) + 4}h`,
                  level: (["beginner", "intermediate", "advanced"] as const)[
                    Math.floor(Math.random() * 3)
                  ],
                  isBookmarked: false,
                  progress: 0,
                };
              });

              // Cache the courses
              await storageService.setAsync(`courses_v2_page_${page}`, courses);
              await storageService.setAsync(`courses_v2_cache_meta_${page}`, {
                timestamp: Date.now(),
                expiryMinutes: cacheExpiry,
              });

              set({
                courses,
                isLoading: false,
                error: null,
              });

              return true;
            } else {
              throw new Error("Failed to fetch courses");
            }
          } catch (error: any) {
            const errorMsg = error.message || "Failed to fetch courses";
            set({
              error: errorMsg,
              isLoading: false,
            });
            return false;
          }
        },

        /**
         * Fetch bookmarked courses
         */
        fetchBookmarkedCourses: async (page = 1, limit = 20) => {
          set({ isLoading: true, error: null });
          try {
            const response = await coursesApi.getBookmarkedCourses(page, limit);

            if (response.success && response.data) {
              const bookmarkedCourses = response.data.data;
              set({
                bookmarkedCourses,
                isLoading: false,
                error: null,
              });
              return true;
            } else {
              throw new Error("Failed to fetch bookmarked courses");
            }
          } catch (error: any) {
            const errorMsg =
              error.message || "Failed to fetch bookmarked courses";
            set({
              error: errorMsg,
              isLoading: false,
            });
            return false;
          }
        },

        /**
         * Fetch enrolled courses
         */
        fetchEnrolledCourses: async (page = 1, limit = 20) => {
          set({ isLoading: true, error: null });
          try {
            const response = await coursesApi.getEnrolledCourses(page, limit);

            if (response.success && response.data) {
              const enrolledCourses = response.data.data;
              set({
                enrolledCourses,
                isLoading: false,
                error: null,
              });
              return true;
            } else {
              throw new Error("Failed to fetch enrolled courses");
            }
          } catch (error: any) {
            const errorMsg =
              error.message || "Failed to fetch enrolled courses";
            set({
              error: errorMsg,
              isLoading: false,
            });
            return false;
          }
        },

        /**
         * Toggle course bookmark
         */
        toggleBookmark: async (courseId: string) => {
          set({ isLoading: true, error: null });
          try {
            const state = get();
            const course = state.courses.find((c) => c.id === courseId);
            const wasBookmarked = course?.isBookmarked ?? false;

            if (wasBookmarked) {
              // Remove bookmark
              await coursesApi.removeBookmark(courseId);
              set({
                courses: state.courses.map((c) =>
                  c.id === courseId ? { ...c, isBookmarked: false } : c,
                ),
              });
            } else {
              // Add bookmark
              await coursesApi.bookmarkCourse(courseId);
              const updatedCourses = state.courses.map((c) =>
                c.id === courseId ? { ...c, isBookmarked: true } : c,
              );
              set({ courses: updatedCourses });

              // Count total bookmarks after update
              const bookmarkCount = updatedCourses.filter(
                (c) => c.isBookmarked,
              ).length;

              // Notify when user reaches exactly 5 bookmarks (fire once at milestone)
              if (bookmarkCount === 5) {
                await notificationService.sendNotification({
                  title: "🔖 5 Courses Bookmarked!",
                  body: "You've saved 5 courses. Time to start learning — your first course is waiting!",
                  data: { type: "bookmark_milestone", count: 5 },
                });
              }
            }

            set({ isLoading: false, error: null });
            return true;
          } catch (error: any) {
            const errorMsg = error.message || "Failed to update bookmark";
            set({
              error: errorMsg,
              isLoading: false,
            });
            return false;
          }
        },

        /**
         * Enroll in course
         */
        enrollCourse: async (courseId: string) => {
          set({ isLoading: true, error: null });
          try {
            const response = await coursesApi.enrollCourse(courseId);

            if (response.success) {
              set({
                isLoading: false,
                error: null,
              });
              return true;
            } else {
              throw new Error("Failed to enroll in course");
            }
          } catch (error: any) {
            const errorMsg = error.message || "Failed to enroll in course";
            set({
              error: errorMsg,
              isLoading: false,
            });
            return false;
          }
        },

        /**
         * Search courses
         */
        searchCourses: async (query: string) => {
          if (!query.trim()) {
            set({ searchQuery: "", error: null });
            return true;
          }

          set({ isLoading: true, error: null, searchQuery: query });
          try {
            const response = await coursesApi.searchCourses(query);

            if (response.success && response.data) {
              set({
                courses: response.data.data,
                isLoading: false,
                error: null,
              });
              return true;
            } else {
              throw new Error("Failed to search courses");
            }
          } catch (error: any) {
            const errorMsg = error.message || "Failed to search courses";
            set({
              error: errorMsg,
              isLoading: false,
            });
            return false;
          }
        },

        /**
         * Get course by ID
         */
        getCourseById: (courseId: string) => {
          const state = get();
          return (
            state.courses.find((c) => c.id === courseId) ||
            state.enrolledCourses.find((c) => c.id === courseId) ||
            state.bookmarkedCourses.find((c) => c.id === courseId)
          );
        },

        /**
         * Get filtered courses based on search
         */
        getFilteredCourses: () => {
          const state = get();
          if (!state.searchQuery) return state.courses;

          const query = state.searchQuery.toLowerCase();
          return state.courses.filter(
            (course) =>
              course.title.toLowerCase().includes(query) ||
              course.description.toLowerCase().includes(query) ||
              `${course.instructor.firstName} ${course.instructor.lastName}`
                .toLowerCase()
                .includes(query),
          );
        },
      };
    },
    {
      name: "course-store",
      storage: createJSONStorage(() => ({
        getItem: async (key) => {
          try {
            const value = await storageService.getAsync(key);
            return value ? JSON.stringify(value) : null;
          } catch {
            return null;
          }
        },
        setItem: async (key, value) => {
          try {
            const parsed = JSON.parse(value);
            await storageService.setAsync(key, parsed);
          } catch {
            console.error("Failed to persist course store");
          }
        },
        removeItem: async (key) => {
          try {
            await storageService.removeAsync(key);
          } catch {
            console.error("Failed to remove course store item");
          }
        },
      })),
      partialize: (state) => ({
        courses: state.courses,
        bookmarkedCourses: state.bookmarkedCourses,
        enrolledCourses: state.enrolledCourses,
      }),
    },
  ),
);

/**
 * Custom hook for courses
 */
export const useCourses = () => {
  const {
    courses,
    bookmarkedCourses,
    enrolledCourses,
    isLoading,
    error,
    searchQuery,
  } = useCourseStore();

  return {
    courses,
    bookmarkedCourses,
    enrolledCourses,
    isLoading,
    error,
    searchQuery,
  };
};
