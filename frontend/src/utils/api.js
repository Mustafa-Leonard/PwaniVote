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
  // Using endswith or specific matching is safer
  const publicEndpoints = [
    'accounts/login/',
    'accounts/register/',
    'accounts/verify-otp/',
    'accounts/send-otp/',
    'accounts/biometric-login/',
    'accounts/pass-reset-request/',
    'accounts/contact-support/'
  ];

  const isPublicEndpoint = publicEndpoints.some(endpoint => {
    if (!config.url) return false;
    return config.url === endpoint || config.url.endsWith(endpoint) || config.url.includes(`/${endpoint}`);
  });

  if (token && token !== 'null' && token !== 'undefined' && !isPublicEndpoint) {
    console.log(`[API] Attaching token to ${config.url}`);
    config.headers.Authorization = `Bearer ${token}`;
  } else {
    console.log(`[API] No token attached for ${config.url} (Public: ${isPublicEndpoint})`);
    delete config.headers.Authorization;
  }

  return config;
}, (error) => {
  return Promise.reject(error);
});

export default api;
