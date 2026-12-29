/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { authApi } from "@/api/auth";
import Axios, { AxiosError, InternalAxiosRequestConfig } from "axios";

const axios = Axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

let isRefreshing = false;
let failedQueue: Array<{
  resolve: (value?: unknown) => void;
  reject: (reason?: any) => void;
}> = [];

const processQueue = (
  error: AxiosError | null,
  token: string | null = null
) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

const handleLogout = () => {
  // Clear all auth tokens
  localStorage.removeItem("jwt_token");
  localStorage.removeItem("refresh_token");

  // Clear most cached user data, but preserve deactivation message
  localStorage.removeItem("currentUser");
  // Don't clear deactivation message - just reference it
  const deactivationMsg = sessionStorage.getItem('deactivation_message');
  sessionStorage.removeItem("dashboard_data");
  sessionStorage.removeItem("login_timestamp");
  localStorage.removeItem("last_view");

  // Handle any active intervals
  const statusCheckIntervalId = parseInt(sessionStorage.getItem("status_check_interval_id") || "0");
  if (statusCheckIntervalId) {
    clearInterval(statusCheckIntervalId);
    sessionStorage.removeItem("status_check_interval_id");
  }

  // Check if we're in a browser environment
  if (typeof window !== 'undefined') {
    // Only redirect if we're not already on the login page
    if (window.location.pathname !== '/') {
      console.log("User logged out - redirecting to login page");
      window.location.href = '/';
    }
    // Do NOT reload if already on login page - prevents infinite reload loops
  }
};

// Function to check user status periodically
const startStatusCheck = () => {
  // Remove any existing interval
  const existingIntervalId = parseInt(sessionStorage.getItem("status_check_interval_id") || "0");
  if (existingIntervalId) {
    clearInterval(existingIntervalId);
  }

  const CHECK_INTERVAL = 30000; // Check every 30 seconds

  const checkUserStatus = async () => {
    try {
      // Use the profile endpoint to check user status
      await axios.get('/api/user/me');
    } catch (error: any) {
      // Check for deactivation message
      if (error?.response?.status === 401 || error?.response?.status === 403) {
        if (error?.response?.data?.message?.includes('deactivated') ||
          error?.response?.data?.message === 'Account is deactivated or unauthorized') {

          // Save the actual deactivation message
          const deactivationMsg = error?.response?.data?.message || 'Account is deactivated';
          sessionStorage.setItem('deactivation_message', deactivationMsg);

          console.log('Account deactivated, logging out with message:', deactivationMsg);
          handleLogout();

          // Clear the interval
          const intervalId = parseInt(sessionStorage.getItem("status_check_interval_id") || "0");
          if (intervalId) {
            clearInterval(intervalId);
            sessionStorage.removeItem("status_check_interval_id");
          }
        }
      }
    }
  };

  // Start interval if not already running
  if (typeof window !== 'undefined') {
    // First check immediately
    checkUserStatus();

    // Then set up regular interval
    const intervalId = window.setInterval(checkUserStatus, CHECK_INTERVAL);
    sessionStorage.setItem("status_check_interval_id", intervalId.toString());

    // Clean up on page unload
    window.addEventListener('beforeunload', () => {
      const intervalId = parseInt(sessionStorage.getItem("status_check_interval_id") || "0");
      if (intervalId) {
        clearInterval(intervalId);
      }
    });
  }
};

// Improved activation detection for fresh login
export const initializeUserSession = () => {
  const token = localStorage.getItem("jwt_token");
  if (token) {
    // Force data reload on first dashboard access
    axios.get('/api/user/me')
      .then(() => {
        startStatusCheck();
      })
      .catch((error) => {
        if (error?.response?.status === 401) {
          handleLogout();
        }
      });
  }
};

axios.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = localStorage.getItem("jwt_token");
    if (token) {
      config.headers["Authorization"] = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

axios.interceptors.response.use(
  (response) => {
    // Check for activation-related header or response data
    if (response.headers['x-account-activated'] === 'true' ||
      response.data?.accountActivated === true) {
      // Trigger immediate data refresh
      setTimeout(() => {
        window.location.reload();
      }, 500);
    }
    return response;
  },
  async (error) => {
    const originalRequest = error.config;

    // Properly handle account deactivation messages
    if (error.response?.status === 401 || error.response?.status === 403) {
      // Check specifically for deactivation message
      if (error.response?.data?.message === 'Account is deactivated or unauthorized' ||
        error.response?.data?.message === 'Account is deactivated' ||
        error.response?.data?.message?.includes('deactivated')) {

        console.log('Detected deactivated account, logging out with message:', error.response?.data?.message);

        // Store the actual error message to display after redirect
        if (typeof window !== 'undefined') {
          sessionStorage.setItem('deactivation_message', error.response?.data?.message || 'Account is deactivated');
        }

        handleLogout();
        return Promise.reject(error);
      }

      // Handle deleted account message
      if (error.response?.data?.message?.includes('deleted')) {
        console.log('Detected deleted account, logging out with message:', error.response?.data?.message);

        // Store the actual error message to display after redirect
        if (typeof window !== 'undefined') {
          sessionStorage.setItem('deactivation_message', error.response?.data?.message);
        }

        handleLogout();
        return Promise.reject(error);
      }
    }

    // Handle 403 error for login attempts (likely a recently reactivated account)
    if (error.response?.status === 403 &&
      originalRequest?.url?.includes('/auth/sign-in') &&
      !error.response?.data?.message?.includes('deactivated') &&
      !error.response?.data?.message?.includes('deleted')) {
      console.log('Login attempt for recently reactivated account. Clearing cache...');

      // Only set the redirect flag if we haven't already done it
      if (typeof window !== 'undefined' && !sessionStorage.getItem('reactivated_redirect')) {
        // Mark that we've already done this redirect to prevent loops
        sessionStorage.setItem('reactivated_redirect', 'true');

        // Clear most storage but keep our flag
        const keys = Object.keys(localStorage);
        keys.forEach(key => {
          if (key !== 'reactivated_redirect') {
            localStorage.removeItem(key);
          }
        });

        const sessionKeys = Object.keys(sessionStorage);
        sessionKeys.forEach(key => {
          if (key !== 'reactivated_redirect') {
            sessionStorage.removeItem(key);
          }
        });

        // Set deactivation message properly
        if (error.response?.data?.message) {
          sessionStorage.setItem('deactivation_message', error.response.data.message);
        }

        // Add a query parameter to indicate this was a reactivated account
        // Only redirect if we're not already on the login page
        if (window.location.pathname !== '/') {
          window.location.href = '/?reactivated=true';
        } else {
          // If already on login page, just add the parameter
          window.history.replaceState({}, document.title, '/?reactivated=true');
          // Force page refresh to process the parameter
          window.location.reload();
        }
      }
      return Promise.reject(error);
    }

    if (error.response?.status === 401 && !originalRequest._retry) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then((token) => {
            originalRequest.headers["Authorization"] = "Bearer " + token;
            return axios(originalRequest);
          })
          .catch((err) => {
            handleLogout();
            return Promise.reject(err);
          });
      }

      originalRequest._retry = true;
      isRefreshing = true;
      const refreshToken = localStorage.getItem("refresh_token");

      if (!refreshToken) {
        handleLogout();
        return Promise.reject(error);
      }

      try {
        const response = await authApi.refreshToken({ refreshToken });

        if (!response) {
          throw new Error("Failed to refresh token");
        }

        const { accessToken, refreshToken: newRefreshToken } = response;

        localStorage.setItem("jwt_token", accessToken);
        localStorage.setItem("refresh_token", newRefreshToken);

        axios.defaults.headers.common["Authorization"] = "Bearer " + accessToken;
        originalRequest.headers["Authorization"] = "Bearer " + accessToken;

        processQueue(null, accessToken);

        // Start status check if not already running
        startStatusCheck();

        return axios(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError as AxiosError, null);
        handleLogout();
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);

export default axios;