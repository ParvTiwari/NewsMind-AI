/**
 * API Service
 * Centralizes all backend API calls.
 * Automatically attaches Firebase ID token to requests when user is logged in.
 * Uses VITE_ env vars (correct for Vite/Vite projects, NOT process.env.REACT_APP_*).
 */
import axios from 'axios';
import { auth } from '../firebase';

const BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

const apiClient = axios.create({
  baseURL: BASE_URL,
  timeout: 30000, // 30s — LLM calls can take time
  headers: { 'Content-Type': 'application/json' },
});

// Attach Firebase auth token if user is signed in
apiClient.interceptors.request.use(async (config) => {
  try {
    const user = auth.currentUser;
    if (user) {
      const token = await user.getIdToken();
      config.headers.Authorization = `Bearer ${token}`;
    }
  } catch {
    // Token fetch failed — proceed without auth header
  }
  return config;
});

// Normalize error messages
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error.response?.data?.error ||
      error.message ||
      'An unexpected error occurred';
    return Promise.reject(new Error(message));
  }
);

/**
 * Fetch personalized news articles.
 * @param {{ interests: string[], persona: string, userId?: string }} params
 */
export async function getNews({ interests = [], persona = 'student', userId } = {}) {
  const params = new URLSearchParams();
  if (interests.length) params.set('interests', interests.join(','));
  if (persona) params.set('persona', persona);
  if (userId) params.set('userId', userId);

  const response = await apiClient.get(`/getNews?${params}`);
  return response.data;
}

/**
 * Ask the AI a question about current news.
 * @param {{ question: string, persona?: string, userId?: string }} params
 */
export async function askNews({ question, persona = 'student', userId } = {}) {
  const response = await apiClient.post('/askNews', { question, persona, userId });
  return response.data;
}

/**
 * Save user profile (interests, persona) to backend → Firestore.
 * @param {{ userId: string, interests: string[], persona: string, name?: string, email?: string }} profile
 */
export async function saveProfile(profile) {
  const response = await apiClient.post('/profile', profile);
  return response.data;
}

/**
 * Fetch a user's saved profile.
 * @param {string} userId
 */
export async function fetchProfile(userId) {
  const response = await apiClient.get(`/profile/${userId}`);
  return response.data;
}

export default apiClient;
