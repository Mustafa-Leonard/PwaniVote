import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';
import type { AuthTokens } from '@/types';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api';

// Create axios instance
export const apiClient = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
    withCredentials: true,
});

// Request interceptor to add JWT token
apiClient.interceptors.request.use(
    (config: InternalAxiosRequestConfig) => {
        const authData = localStorage.getItem('pwanivote-auth');
        if (authData) {
            try {
                const { state } = JSON.parse(authData);
                const token = state?.tokens?.access;
                if (token && config.headers) {
                    config.headers.Authorization = `Bearer ${token}`;
                }
            } catch (error) {
                console.error('Error parsing auth data:', error);
            }
        }
        return config;
    },
    (error) => Promise.reject(error)
);

// Response interceptor to handle token refresh
apiClient.interceptors.response.use(
    (response) => response,
    async (error: AxiosError) => {
        const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean };

        // If error is 401 and we haven't retried yet
        if (error.response?.status === 401 && !originalRequest._retry) {
            originalRequest._retry = true;

            try {
                const authData = localStorage.getItem('pwanivote-auth');
                if (authData) {
                    const { state } = JSON.parse(authData);
                    const refreshToken = state?.tokens?.refresh;

                    if (refreshToken) {
                        // Try to refresh the token
                        const response = await axios.post<AuthTokens>(
                            `${API_BASE_URL}/accounts/token/refresh/`,
                            { refresh: refreshToken }
                        );

                        const newTokens = response.data;

                        // Update tokens in localStorage
                        const updatedAuth = {
                            ...JSON.parse(authData),
                            state: {
                                ...state,
                                tokens: newTokens,
                            },
                        };
                        localStorage.setItem('pwanivote-auth', JSON.stringify(updatedAuth));

                        // Retry original request with new token
                        if (originalRequest.headers) {
                            originalRequest.headers.Authorization = `Bearer ${newTokens.access}`;
                        }
                        return apiClient(originalRequest);
                    }
                }
            } catch (refreshError) {
                // Refresh failed, logout user
                localStorage.removeItem('pwanivote-auth');
                window.location.href = '/login';
                return Promise.reject(refreshError);
            }
        }

        return Promise.reject(error);
    }
);

export default apiClient;
