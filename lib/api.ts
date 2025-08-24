import axios from 'axios';
import { toast } from 'sonner';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://127.0.0.1:8000/api/v1';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests if it exists (but not for login/register)
api.interceptors.request.use(
  (config) => {
    // Don't add auth token to login/register requests
    const isAuthRequest = config.url?.includes('/auth/');
    
    if (!isAuthRequest) {
      const token = localStorage.getItem('access_token');
      const tokenType = localStorage.getItem('token_type') || 'Bearer';
      
      if (token) {
        config.headers.Authorization = `${tokenType} ${token}`;
      }
    }
    
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Handle 401 Unauthorized errors
    if (error.response?.status === 401) {
      // Clear auth data
      localStorage.removeItem('access_token');
      localStorage.removeItem('token_type');
      localStorage.removeItem('user');
      
      // Only redirect if not already on auth pages
      const isAuthPage = window.location.pathname.includes('/login') || 
                        window.location.pathname.includes('/register');
      
      if (!isAuthPage) {
        toast.error('Session expired. Please login again.');
        window.location.href = '/login';
      }
    }
    
    // Don't show toast for authentication errors as they're handled in the forms
    const isAuthError = error.config?.url?.includes('/auth/');
    
    if (!isAuthError && error.response?.status !== 401) {
      const message = error.response?.data?.detail || 
                     error.response?.data?.message || 
                     error.message || 
                     'An error occurred';
      toast.error(message);
    }
    
    return Promise.reject(error);
  }
);

export interface RegisterPayload {
  email: string;
  username: string;
  password: string;
  full_name: string;
}

export interface LoginPayload {
  username: string;
  password: string;
}

export const authApi = {
  register: async (payload: RegisterPayload) => {
    const response = await api.post('/auth/register/', payload);
    toast.success('Registration successful!');
    return response.data;
  },

  login: async (payload: LoginPayload) => {
    // Create URL-encoded form data for login
    const params = new URLSearchParams();
    params.append('username', payload.username);
    params.append('password', payload.password);
    
    const response = await api.post('/auth/login/', params, {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
    });
    
    console.log('Login API response:', response.data); // Debug log
    
    // Try different possible field names for the token
    const token = response.data.access_token || 
                  response.data.token || 
                  response.data.accessToken;
    
    if (token) {
      localStorage.setItem('access_token', token);
      localStorage.setItem('token_type', response.data.token_type || 'Bearer');
      
      // Try different possible fields for user_id
      const userId = response.data.user_id || 
                     response.data.id || 
                     response.data.userId || 
                     response.data.user?.id ||
                     response.data.user?.user_id;
      
      if (userId) {
        localStorage.setItem('user_id', userId.toString());
        console.log('Saved user_id:', userId); // Debug log
      } else {
        console.warn('No user_id found in response, using default user_id: 1'); // Warning if no user_id
        // Temporary workaround: use a default user_id if backend doesn't provide one
        localStorage.setItem('user_id', '1');
      }
      
      // Save user info if available
      if (response.data.user) {
        localStorage.setItem('user', JSON.stringify(response.data.user));
      } else if (response.data.username) {
        // If no user object but we have username, create a basic user object
        const userInfo = {
          username: response.data.username,
          email: response.data.email || '',
          name: response.data.name || response.data.username
        };
        localStorage.setItem('user', JSON.stringify(userInfo));
      }
    } else {
      console.error('No token found in login response:', response.data);
      throw new Error('Login failed: No authentication token received');
    }
    
    toast.success('Login successful!');
    return response.data;
  },

  logout: () => {
    // Clear all auth-related data from localStorage
    localStorage.removeItem('access_token');
    localStorage.removeItem('token_type');
    localStorage.removeItem('user');
    localStorage.removeItem('user_id');
    localStorage.removeItem('device_registered');
    toast.success('Logged out successfully');
  },

  isAuthenticated: () => {
    return !!localStorage.getItem('access_token');
  },

  getUser: () => {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
  },
};

export const resumeApi = {
  // Check if user has an existing resume
  getExistingResume: async () => {
    const userId = localStorage.getItem('user_id');
    
    if (!userId) {
      throw new Error('User ID not found. Please login again.');
    }
    
    try {
      const response = await api.get(`/resume/user/${userId}`);
      return response.data;
    } catch (error: unknown) {
      const apiError = error as {response?: {status?: number, data?: {detail?: string, message?: string}}}
      // If 404, user has no resume - that's okay
      if (apiError.response?.status === 404) {
        return null;
      }
      
      const errorMessage = apiError.response?.data?.detail || 
                          apiError.response?.data?.message || 
                          'Failed to check existing resume';
      console.error('Error checking existing resume:', errorMessage);
      throw error;
    }
  },

  upload: async (file: File) => {
    const userId = localStorage.getItem('user_id');
    
    console.log('Current user_id in localStorage:', userId); // Debug log
    console.log('All localStorage keys:', Object.keys(localStorage)); // Debug log
    
    if (!userId) {
      throw new Error('User ID not found. Please login again.');
    }
    
    // Check if user already has a resume (free tier restriction)
    try {
      const existingResume = await resumeApi.getExistingResume();
      if (existingResume) {
        throw new Error('You already have a resume uploaded. Free tier users can only have one resume.');
      }
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error'
      // If it's our custom error about existing resume, re-throw it
      if (errorMessage.includes('already have a resume')) {
        throw error;
      }
      // Otherwise, continue with upload (404 error is expected when no resume exists)
    }
    
    const formData = new FormData();
    formData.append('file', file);  // Changed from 'image' to 'file' for PDF
    formData.append('user_id', userId);
    
    try {
      const response = await api.post('/resume/upload/', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      
      toast.success('Resume uploaded successfully!');
      return response.data;
    } catch (error: unknown) {
      const apiError = error as {response?: {data?: {detail?: string, message?: string}}}
      const errorMessage = apiError.response?.data?.detail || 
                          apiError.response?.data?.message || 
                          'Failed to upload resume';
      toast.error(errorMessage);
      throw error;
    }
  },
  
  analyze: async () => {
    const userId = localStorage.getItem('user_id');
    
    if (!userId) {
      throw new Error('User ID not found. Please login again.');
    }
    
    try {
      const response = await api.post('/resume/analysis', {
        user_id: userId
      });
      return response.data;
    } catch (error: unknown) {
      const apiError = error as {response?: {data?: {detail?: string, message?: string}}}
      const errorMessage = apiError.response?.data?.detail || 
                          apiError.response?.data?.message || 
                          'Failed to analyze resume';
      toast.error(errorMessage);
      throw error;
    }
  },

  askQuestion: async (question: string) => {
    const userId = localStorage.getItem('user_id');
    
    if (!userId) {
      throw new Error('User ID not found. Please login again.');
    }
    
    if (!question || question.trim() === '') {
      throw new Error('Question cannot be empty');
    }
    
    try {
      const response = await api.post('/resume/question', {
        question: question.trim(),
        user_id: userId
      });
      
      return response.data;
    } catch (error: unknown) {
      const apiError = error as {response?: {data?: {detail?: string, message?: string}}}
      const errorMessage = apiError.response?.data?.detail || 
                          apiError.response?.data?.message || 
                          'Failed to get answer from AI';
      console.error('Question API error:', errorMessage);
      throw error;
    }
  },
};

export default api;