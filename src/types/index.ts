export interface User {
  id: string;
  username: string;
  email: string;
  firstName?: string;
  lastName?: string;
  profileImage?: string;
  avatar?: { url: string; localPath?: string };
  enrolledCoursesCount?: number;
  completedCoursesCount?: number;
  totalProgress?: number;
}

export interface AuthCredentials {
  username?: string;
  email: string;
  password: string;
}

export interface AuthData {
  user: User;
  accessToken: string;
  refreshToken?: string;
}

export interface TokenPayload {
  accessToken: string;
  refreshToken?: string;
  expiresIn?: number;
}

export interface Course {
  id: string;
  title: string;
  description: string;
  instructor: Instructor;
  thumbnail?: string;
  rating: number;
  studentsCount: number;
  price?: number;
  duration?: string;
  level?: "beginner" | "intermediate" | "advanced";
  isBookmarked?: boolean;
  enrolledAt?: string;
  progress?: number;
}

export interface Instructor {
  id: string;
  firstName: string;
  lastName: string;
  email?: string;
  image?: string;
}

export interface CourseContent {
  id: string;
  courseId: string;
  title: string;
  htmlContent: string;
  order: number;
  duration?: number;
}

export interface Enrollment {
  id: string;
  userId: string;
  courseId: string;
  enrolledAt: Date;
  progress: number;
  completedAt?: Date;
}

export interface Bookmark {
  id: string;
  userId: string;
  courseId: string;
  createdAt: Date;
}

export interface NotificationPayload {
  title: string;
  body: string;
  data?: Record<string, any>;
  sound?: boolean;
  badge?: number;
}

export interface ScheduledNotification {
  id: string;
  title: string;
  body: string;
  triggerAt: Date;
  type: "reminder" | "achievement" | "bookmark" | "promotion";
}

export interface ApiResponse<T> {
  success: boolean;
  statusCode: number;
  data?: T;
  message?: string;
  error?: {
    code: string;
    message: string;
    details?: Record<string, any>;
  };
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

export interface NetworkStatus {
  isOnline: boolean;
  type?: "wifi" | "cellular" | "unknown";
  lastCheckedAt: Date;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

export interface CourseState {
  courses: Course[];
  bookmarkedCourses: Course[];
  enrolledCourses: Course[];
  selectedCourse: Course | null;
  isLoading: boolean;
  error: string | null;
  searchQuery: string;
}

export interface AppState {
  networkStatus: NetworkStatus;
  appOpenedAt: Date | null;
  totalNotificationsCount: number;
  bookmarkCount: number;
}

export interface AppError extends Error {
  code?: string;
  statusCode?: number;
  isNetworkError?: boolean;
  isTimeoutError?: boolean;
  retryable?: boolean;
}

export interface ValidationError {
  field: string;
  message: string;
}

export interface FormValidationResult {
  isValid: boolean;
  errors: ValidationError[];
}
