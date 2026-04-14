import { ApiResponse, AuthCredentials, AuthData, User } from "@/types";
import { apiClient } from "./client";
import { ENDPOINTS } from "./endpoints";

/**
 * Map FreeAPI user object (_id) to our User type (id)
 */
function mapUser(apiUser: any): User {
  return {
    id: apiUser._id || apiUser.id,
    username: apiUser.username,
    email: apiUser.email,
    firstName: apiUser.firstName,
    lastName: apiUser.lastName,
    profileImage: apiUser.avatar?.url || apiUser.profileImage,
    avatar: apiUser.avatar,
  };
}

export const authApi = {
  register: async (
    credentials: AuthCredentials,
  ): Promise<ApiResponse<AuthData>> => {
    const response = await apiClient.post<{ user: any }>(
      ENDPOINTS.AUTH.REGISTER,
      {
        username: credentials.username,
        email: credentials.email,
        password: credentials.password,
      },
    );
    if (response.data?.user) {
      response.data.user = mapUser(response.data.user);
    }
    return response as ApiResponse<AuthData>;
  },

  login: async (
    credentials: Omit<AuthCredentials, "username">,
  ): Promise<ApiResponse<AuthData>> => {
    const response = await apiClient.post<{
      user: any;
      accessToken: string;
      refreshToken?: string;
    }>(ENDPOINTS.AUTH.LOGIN, {
      email: credentials.email,
      password: credentials.password,
    });
    if (response.data?.user) {
      response.data.user = mapUser(response.data.user);
    }
    return response as ApiResponse<AuthData>;
  },

  getCurrentUser: async (): Promise<ApiResponse<User>> => {
    const response = await apiClient.get<any>(ENDPOINTS.AUTH.CURRENT_USER);
    if (response.data) {
      response.data = mapUser(response.data);
    }
    return response as ApiResponse<User>;
  },

  updateProfile: async (data: Partial<User>): Promise<ApiResponse<User>> => {
    return apiClient.put(ENDPOINTS.AUTH.UPDATE_PROFILE, data);
  },

  uploadProfilePicture: async (
    imageUri: string,
  ): Promise<ApiResponse<{ profileImage: string }>> => {
    const formData = new FormData();
    formData.append("profileImage", {
      uri: imageUri,
      type: "image/jpeg",
      name: "profile.jpg",
    } as any);

    return apiClient.post(ENDPOINTS.AUTH.UPLOAD_AVATAR, formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
  },

  getUserStats: async (): Promise<
    ApiResponse<{
      enrolledCoursesCount: number;
      completedCoursesCount: number;
      totalProgress: number;
      learningHours: number;
    }>
  > => {
    return apiClient.get(ENDPOINTS.AUTH.STATS);
  },

  logout: async (): Promise<ApiResponse<{ success: boolean }>> => {
    return apiClient.post(ENDPOINTS.AUTH.LOGOUT, {});
  },

  refreshToken: async (
    refreshToken: string,
  ): Promise<
    ApiResponse<{
      accessToken: string;
      refreshToken?: string;
    }>
  > => {
    return apiClient.post(ENDPOINTS.AUTH.REFRESH_TOKEN, {
      refreshToken,
    });
  },

  forgotPassword: async (
    email: string,
  ): Promise<ApiResponse<{ message: string }>> => {
    return apiClient.post(ENDPOINTS.AUTH.FORGOT_PASSWORD, { email });
  },

  resetPassword: async (
    token: string,
    newPassword: string,
  ): Promise<ApiResponse<{ message: string }>> => {
    return apiClient.post(ENDPOINTS.AUTH.RESET_PASSWORD, {
      token,
      newPassword,
    });
  },
};
