import axios from 'axios';

const api = axios.create({
  baseURL: 'http://127.0.0.1:8000/api/',
  withCredentials: true,
  xsrfCookieName: 'csrftoken',
  xsrfHeaderName: 'X-CSRFToken',
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');

  // List of endpoints that DO NOT need the Authorization header
  const publicEndpoints = [
    'accounts/login/',
    'accounts/register/',
    'accounts/verify-otp/',
    'accounts/send-otp/',
    'accounts/biometric-login/',
    'accounts/pass-reset-request/',
    'accounts/contact-support/'
  ];

  // Check if the current request URL is one of the public endpoints
  const isPublicEndpoint = publicEndpoints.some(endpoint =>
    config.url && config.url.includes(endpoint)
  );

  if (token && !isPublicEndpoint) {
    config.headers.Authorization = `Bearer ${token}`;
  } else {
    // Ensure no header is sent for public endpoints even if leftovers exist in axios defaults
    delete config.headers.Authorization;
  }

  return config;
}, (error) => {
  return Promise.reject(error);
});

export default api;
