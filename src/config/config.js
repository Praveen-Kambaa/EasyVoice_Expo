import { Platform } from 'react-native';

// Environment configuration
const config = {
  // API Configuration
  API_BASE_URL: process.env.API_BASE_URL || 'https://your-api-endpoint.com/api/v1',
  API_KEY: process.env.API_KEY || 'your_api_key_here',
  
  // App Configuration
  APP_NAME: process.env.APP_NAME || 'Voice Notes',
  APP_VERSION: process.env.APP_VERSION || '1.0.0',
  
  // Development Settings
  NODE_ENV: process.env.NODE_ENV || 'development',
  DEBUG: process.env.DEBUG === 'true',
  
  // Platform-specific settings
  PLATFORM: Platform.OS,
  
  // API Endpoints
  endpoints: {
    // Authentication
    login: '/auth/login',
    register: '/auth/register',
    logout: '/auth/logout',
    refreshToken: '/auth/refresh',
    
    // Voice Recording
    uploadAudio: '/voice/upload',
    transcribe: '/voice/transcribe',
    getRecordings: '/voice/recordings',
    deleteRecording: '/voice/recordings/:id',
    
    // User Management
    getUser: '/user/profile',
    updateUser: '/user/profile',
    
    // Notifications
    sendNotification: '/notifications/send',
    getNotifications: '/notifications',
  },
  
  // Headers for API requests
  defaultHeaders: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
  
  // Timeouts
  timeouts: {
    request: 30000, // 30 seconds
    upload: 120000, // 2 minutes for audio uploads
  },
  
  // File upload settings
  upload: {
    maxSize: 50 * 1024 * 1024, // 50MB
    allowedTypes: ['audio/m4a', 'audio/mpeg', 'audio/wav', 'audio/mp3'],
    chunkSize: 1024 * 1024, // 1MB chunks
  },
};

// Helper function to get full API URL
export const getApiUrl = (endpoint) => {
  const baseUrl = config.API_BASE_URL.endsWith('/') 
    ? config.API_BASE_URL.slice(0, -1) 
    : config.API_BASE_URL;
  
  const cleanEndpoint = endpoint.startsWith('/') 
    ? endpoint.slice(1) 
    : endpoint;
    
  return `${baseUrl}/${cleanEndpoint}`;
};

// Helper function to get auth headers
export const getAuthHeaders = (token) => ({
  ...config.defaultHeaders,
  'Authorization': `Bearer ${token}`,
  'X-API-Key': config.API_KEY,
});

// Helper function for multipart form data headers
export const getUploadHeaders = (token) => ({
  'Authorization': `Bearer ${token}`,
  'X-API-Key': config.API_KEY,
  'Content-Type': 'multipart/form-data',
});

// Debug logging
if (config.DEBUG) {
  console.log('🔧 Config loaded:', {
    API_BASE_URL: config.API_BASE_URL,
    APP_NAME: config.APP_NAME,
    NODE_ENV: config.NODE_ENV,
    PLATFORM: config.PLATFORM,
  });
}

export default config;
