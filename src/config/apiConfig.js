// API Configuration
export const API_CONFIG = {
  BASE_URL: 'http://192.168.0.231:3001/api', // Updated to match the user's change
  ENDPOINTS: {
    VOICE_TRANSCRIBE: '/voice/transcribe',
    VOICE_UPLOAD: '/voice/upload',
    RECORDINGS: '/voice/recordings',
  },
  TIMEOUT: 120000, // 2 minutes for audio uploads
  HEADERS: {
    'Content-Type': 'application/json',
  },
};

// Get base URL
export const getBaseUrl = () => API_CONFIG.BASE_URL;

// Get full endpoint URL
export const getEndpointUrl = (endpoint) => `${API_CONFIG.BASE_URL}${endpoint}`;

// Get upload headers for FormData
export const getUploadHeaders = () => ({
  'Content-Type': 'multipart/form-data',
});

export default API_CONFIG;
