import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
const APP_BASE_URL = import.meta.env.VITE_APP_BASE_URL || window.location.origin;

const authAPI = axios.create({
  baseURL: `${API_BASE_URL}/auth`,
  headers: { 'Content-Type': 'application/json' }
});

export const auth = {
  // Credentials-based auth
  signIn: (email, password) => authAPI.post('/signin', { email, password }),
  signUp: (email, password, full_name) => authAPI.post('/signup', { email, password, full_name }),
  signOut: (refresh_token) => authAPI.post('/signout', { refresh_token }),
  
  // Password management
  forgotPassword: (email) => authAPI.post('/forgot-password', { email }),
  resetPassword: (token, new_password) => authAPI.post('/reset-password', { token, new_password }),
  
  // Email verification
  verifyEmail: (token) => authAPI.post('/verify-email', null, { params: { token } }),
  resendVerification: (email) => authAPI.post('/resend-verification', { email }),
  
  // Token management
  refreshToken: (refresh_token) => authAPI.post('/refresh', { refresh_token }),
  
  // OAuth providers
  googleAuth: () => window.location.href = `${API_BASE_URL}/auth/oauth/google?redirect_uri=${encodeURIComponent(APP_BASE_URL + '/oauth/callback')}`,
  githubAuth: () => window.location.href = `${API_BASE_URL}/auth/oauth/github?redirect_uri=${encodeURIComponent(APP_BASE_URL + '/oauth/callback')}`
};
