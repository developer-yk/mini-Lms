import { ApiResponse, AppError } from "@/types";
import { captureError } from "@services/sentryService";
import axios, {
  AxiosError,
  AxiosInstance,
  AxiosResponse,
  InternalAxiosRequestConfig,
} from "axios";
import * as SecureStore from "expo-secure-store";
import { API_BASE_URL, ENDPOINTS } from "./endpoints";

const REQUEST_TIMEOUT = 30000;
const MAX_RETRIES = 3;
const RETRY_DELAY = 1000;

interface RequestConfig extends InternalAxiosRequestConfig {
  _retryCount?: number;
}

class ApiClient {
  private client: AxiosInstance;
  private isRefreshing = false;
  private failedQueue: Array<{
    resolve: (value: any) => void;
    reject: (reason?: any) => void;
  }> = [];

  constructor() {
    this.client = axios.create({
      baseURL: API_BASE_URL,
      timeout: REQUEST_TIMEOUT,
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
    });

    this.setupInterceptors();
  }

  private setupInterceptors(): void {
    this.client.interceptors.request.use(
      async (config: RequestConfig) => {
        try {
          const token = await SecureStore.getItemAsync("authToken");
          if (token) {
            config.headers.Authorization = `Bearer ${token}`;
          }
        } catch (error) {
          console.warn("Failed to retrieve auth token", error);
        }
        return config;
      },
      (error) => Promise.reject(this.handleError(error)),
    );

    this.client.interceptors.response.use(
      (response) => response,
      async (error: AxiosError) => {
        const config = error.config as RequestConfig;

        if (error.response?.status === 401 && config && !config._retryCount) {
          if (!this.isRefreshing) {
            this.isRefreshing = true;
            try {
              await this.refreshToken();
              this.isRefreshing = false;
              this.processQueue(null);
              return this.client(config);
            } catch (refreshError) {
              this.isRefreshing = false;
              this.processQueue(refreshError);
              return Promise.reject(refreshError);
            }
          } else {
            return new Promise((resolve, reject) => {
              this.failedQueue.push({
                resolve: () => resolve(this.client(config)),
                reject,
              });
            });
          }
        }

        if (
          this.isRetryableError(error) &&
          (!config._retryCount || config._retryCount < MAX_RETRIES)
        ) {
          config._retryCount = (config._retryCount || 0) + 1;
          const delay = RETRY_DELAY * Math.pow(2, config._retryCount - 1);
          return new Promise((resolve) => {
            setTimeout(() => {
              resolve(this.client(config));
            }, delay);
          });
        }

        return Promise.reject(this.handleError(error));
      },
    );
  }

  private async refreshToken(): Promise<void> {
    try {
      const refreshToken = await SecureStore.getItemAsync("refreshToken");
      if (!refreshToken) {
        throw new Error("No refresh token available");
      }

      const response = await axios.post(
        `${API_BASE_URL}${ENDPOINTS.AUTH.REFRESH_TOKEN}`,
        { refreshToken },
        { timeout: REQUEST_TIMEOUT },
      );

      const { accessToken, refreshToken: newRefreshToken } = response.data.data;
      await SecureStore.setItemAsync("authToken", accessToken);
      if (newRefreshToken) {
        await SecureStore.setItemAsync("refreshToken", newRefreshToken);
      }
    } catch (error) {
      await SecureStore.deleteItemAsync("authToken");
      await SecureStore.deleteItemAsync("refreshToken");
      throw error;
    }
  }

  private processQueue(error: any): void {
    this.failedQueue.forEach((prom) => {
      if (error) {
        prom.reject(error);
      } else {
        prom.resolve(null);
      }
    });
    this.failedQueue = [];
  }

  private isRetryableError(error: AxiosError): boolean {
    if (error.code === "ECONNABORTED" || error.code === "ETIMEDOUT") {
      return true;
    }
    if (error.response) {
      const status = error.response.status;
      return status === 429 || status >= 500;
    }
    return true;
  }

  private handleError(error: any): AppError {
    const appError: AppError = new Error();

    if (error.response) {
      appError.statusCode = error.response.status;
      appError.code = error.response.data?.code || "API_ERROR";

      // FreeAPI returns field-level errors in an array like [{ "email": "Email is required" }]
      const apiErrors = error.response.data?.errors;
      if (Array.isArray(apiErrors) && apiErrors.length > 0) {
        const messages = apiErrors
          .map((err: Record<string, string>) => Object.values(err)[0])
          .filter(Boolean);
        appError.message =
          messages.join(". ") ||
          error.response.data?.message ||
          "Validation failed";
      } else {
        appError.message =
          error.response.data?.message || "Server error occurred";
      }
      // Report 5xx errors to Sentry
      if (error.response.status >= 500) {
        captureError(appError, {
          url: error.config?.url,
          method: error.config?.method,
          status: error.response.status,
        });
      }
    } else if (error.code === "ECONNABORTED") {
      appError.message = "Request timeout - please check your connection";
      appError.isTimeoutError = true;
      appError.retryable = true;
    } else if (error.code === "ETIMEDOUT") {
      appError.message = "Connection timeout";
      appError.isTimeoutError = true;
      appError.retryable = true;
    } else if (error.code === "ENOTFOUND" || error.code === "ECONNREFUSED") {
      appError.message = "Network error - please check your connection";
      appError.isNetworkError = true;
      appError.retryable = true;
    } else if (error.message === "Network Error") {
      appError.message = "Network error - please check your connection";
      appError.isNetworkError = true;
      appError.retryable = true;
    } else {
      appError.message = error.message || "An unexpected error occurred";
      appError.code = "UNKNOWN_ERROR";
    }

    return appError;
  }

  public async get<T>(
    url: string,
    config?: InternalAxiosRequestConfig,
  ): Promise<ApiResponse<T>> {
    try {
      const response = await this.client.get<
        any,
        AxiosResponse<ApiResponse<T>>
      >(url, config);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  public async post<T>(
    url: string,
    data?: any,
    config?: InternalAxiosRequestConfig,
  ): Promise<ApiResponse<T>> {
    try {
      const response = await this.client.post<
        any,
        AxiosResponse<ApiResponse<T>>
      >(url, data, config);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  public async put<T>(
    url: string,
    data?: any,
    config?: InternalAxiosRequestConfig,
  ): Promise<ApiResponse<T>> {
    try {
      const response = await this.client.put<
        any,
        AxiosResponse<ApiResponse<T>>
      >(url, data, config);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  public async patch<T>(
    url: string,
    data?: any,
    config?: InternalAxiosRequestConfig,
  ): Promise<ApiResponse<T>> {
    try {
      const response = await this.client.patch<
        any,
        AxiosResponse<ApiResponse<T>>
      >(url, data, config);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  public async delete<T>(
    url: string,
    config?: InternalAxiosRequestConfig,
  ): Promise<ApiResponse<T>> {
    try {
      const response = await this.client.delete<
        any,
        AxiosResponse<ApiResponse<T>>
      >(url, config);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  public getAxiosInstance(): AxiosInstance {
    return this.client;
  }
}

export const apiClient = new ApiClient();
