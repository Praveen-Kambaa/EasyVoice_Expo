import axios from 'axios';
import { API_CONFIG, getBaseUrl, getUploadHeaders } from '../config/apiConfig';

// Create centralized axios instance
const api = axios.create({
  baseURL: getBaseUrl(),
  timeout: API_CONFIG.TIMEOUT,
  headers: API_CONFIG.HEADERS,
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    console.log(`🚀 API Request: ${config.method?.toUpperCase()} ${config.url}`);
    return config;
  },
  (error) => {
    console.error('❌ Request Error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor
api.interceptors.response.use(
  (response) => {
    console.log(`✅ API Response: ${response.status} ${response.config.url}`);
    return response;
  },
  (error) => {
    console.error('❌ Response Error:', error.response?.data || error.message);
    return Promise.reject(error);
  }
);

/**
 * Transcribe audio file using centralized API
 * @param {string} uri - Local URI of the audio file from recording
 * @returns {Promise<object>} - Transcription result with success/error status
 */
export const transcribeAudio = async (uri) => {
  try {
    console.log('🎙️ Starting audio transcription for:', uri);

    // Create FormData for file upload
    const formData = new FormData();
    
    // Add the audio file with the correct keys as specified
    formData.append('file', {
      uri: uri,
      type: 'audio/m4a',
      name: `recording_${Date.now()}.m4a`,
    });

    console.log('📤 Uploading audio to voice/transcribe endpoint');

    // Make POST request to voice/transcribe endpoint using centralized axios instance
    const response = await api.post('/voice/transcribe', formData, {
      headers: getUploadHeaders(), // multipart/form-data
    });

    console.log('✅ Transcription successful:', response.data);

    return {
      success: true,
      data: response.data,
      text: response.data.text || response.data.transcription || '',
      timestamp: new Date().toISOString(),
    };
  } catch (error) {
    console.error('❌ Audio transcription failed:', error);
    
    return {
      success: false,
      error: error.response?.data?.message || error.message,
      text: `Transcription failed: ${error.message}`,
      timestamp: new Date().toISOString(),
    };
  }
};

// Export the centralized axios instance for other potential API calls
export default api;
