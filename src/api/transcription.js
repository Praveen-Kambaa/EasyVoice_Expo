import axios from 'axios';
import { API_CONFIG, getBaseUrl, getUploadHeaders } from '../config/apiConfig';

console.log('🔧 API Transcription Service - Initializing...');

// Create centralized axios instance
console.log('🔧 Creating axios instance with base URL:', getBaseUrl());
const api = axios.create({
  baseURL: getBaseUrl(),
  timeout: API_CONFIG.TIMEOUT,
  headers: API_CONFIG.HEADERS,
});

console.log('✅ Axios instance created successfully');

// Request interceptor
console.log('🔧 Setting up request interceptor...');
api.interceptors.request.use(
  (config) => {
    console.log(`🚀 API Request: ${config.method?.toUpperCase()} ${config.url}`);
    console.log('📋 Request headers:', config.headers);
    return config;
  },
  (error) => {
    console.error('❌ Request Error:', error);
    return Promise.reject(error);
  }
);

console.log('✅ Request interceptor configured');

// Response interceptor
console.log('🔧 Setting up response interceptor...');
api.interceptors.response.use(
  (response) => {
    console.log(`✅ API Response: ${response.status} ${response.config.url}`);
    console.log('📦 Response data:', response.data);
    return response;
  },
  (error) => {
    console.error('❌ Response Error:', error.response?.data || error.message);
    return Promise.reject(error);
  }
);

console.log('✅ Response interceptor configured');

/**
 * Transcribe audio file using centralized API with binary blob support
 * @param {string} uri - Local URI of the audio file from recording
 * @returns {Promise<object>} - Transcription result with success/error status
 */
export const transcribeAudio = async (uri) => {
  console.log('🎙️ Starting audio transcription process...');
  console.log('📍 Input URI:', uri);
  
  try {
    // Validate URI
    console.log('🔍 Validating input URI...');
    if (!uri) {
      console.log('❌ Validation failed: URI is null or undefined');
      throw new Error('Audio URI is required');
    }
    console.log('✅ URI validation passed');

    // Convert URI to binary blob for reliable upload
    console.log('🔄 Converting audio URI to binary blob...');
    let audioBlob;
    try {
      console.log('📡 Fetching audio file from URI...');
      const response = await fetch(uri);
      console.log('📡 Fetch response status:', response.status);
      
      if (!response.ok) {
        throw new Error(`Failed to fetch audio file: ${response.status}`);
      }
      
      console.log('🔄 Converting response to blob...');
      audioBlob = await response.blob();
      console.log('✅ Audio blob created successfully');
      console.log('📊 Blob size:', audioBlob.size, 'bytes');
      console.log('📊 Blob type:', audioBlob.type);
    } catch (blobError) {
      console.error('❌ Failed to create audio blob:', blobError);
      throw new Error('Failed to read audio file. Please try recording again.');
    }

    // Validate blob
    console.log('🔍 Validating audio blob...');
    if (audioBlob.size === 0) {
      console.log('❌ Validation failed: Audio blob is empty');
      throw new Error('Audio file is empty. Please record again.');
    }
    console.log('✅ Blob validation passed');

    // Create FormData for file upload
    console.log('📦 Creating FormData for file upload...');
    const formData = new FormData();
    console.log('📝 FormData instance created');
    
    // Generate unique filename
    const fileName = `recording_${Date.now()}.m4a`;
    console.log('📝 Generated filename:', fileName);
    
    // Add the audio file as binary blob with correct keys
    console.log('➕ Adding audio blob to FormData...');
    formData.append('file', audioBlob, fileName);
    console.log('✅ Audio file added to FormData');
    console.log('📊 FormData entries count:', formData.getAll('file').length);

    console.log('📤 Preparing to upload audio blob to voice/transcribe endpoint...');
    
    // Get upload headers
    console.log('🔧 Getting upload headers...');
    const headers = getUploadHeaders();
    console.log('📋 Upload headers:', headers);

    // Make POST request to voice/transcribe endpoint using centralized axios instance
    console.log('🚀 Initiating POST request to /voice/transcribe...');
    console.log('⏱️ Request timeout set to:', API_CONFIG.TIMEOUT, 'ms');
    
    const response = await api.post('/voice/transcribe', formData, {
      headers: headers, // multipart/form-data
      timeout: API_CONFIG.TIMEOUT,
    });

    console.log('✅ Transcription request completed successfully');
    console.log('📊 Response status:', response.status);
    console.log('📦 Response data:', response.data);

    const result = {
      success: true,
      data: response.data,
      text: response.data.text || response.data.transcription || '',
      timestamp: new Date().toISOString(),
    };

    console.log('✅ Transcription result processed:', result);
    return result;

  } catch (error) {
    console.error('❌ Audio transcription failed:', error);
    console.log('🔍 Analyzing error type...');
    
    let errorMessage = 'Transcription failed';
    
    if (error.code === 'NETWORK_ERROR' || error.message.includes('Network Error')) {
      console.log('📵 Network error detected');
      errorMessage = 'Network connection failed. Please check your internet connection.';
    } else if (error.code === 'ECONNABORTED') {
      console.log('⏰ Timeout error detected');
      errorMessage = 'Upload timed out. Please try again.';
    } else if (error.response) {
      // Server responded with error status
      console.log('🖥️ Server error response detected');
      console.log('📊 Server status:', error.response.status);
      console.log('📦 Server error data:', error.response.data);
      errorMessage = error.response.data?.message || `Server error: ${error.response.status}`;
    } else if (error.request) {
      // Request was made but no response received
      console.log('📡 No response received from server');
      errorMessage = 'No response from server. Please check your connection.';
    } else {
      // Other error
      console.log('❓ Other error type detected');
      errorMessage = error.message || 'An unexpected error occurred';
    }
    
    console.log('📝 Final error message:', errorMessage);
    
    const result = {
      success: false,
      error: errorMessage,
      text: `Transcription failed: ${errorMessage}`,
      timestamp: new Date().toISOString(),
    };

    console.log('❌ Transcription error result processed:', result);
    return result;
  }
};

/**
 * Retry transcription for failed uploads
 * @param {string} uri - Local URI of the audio file
 * @returns {Promise<object>} - Transcription result
 */
export const retryTranscription = async (uri) => {
  console.log('🔄 Retrying transcription for:', uri);
  console.log('🔄 Calling transcribeAudio function...');
  return await transcribeAudio(uri);
};

/**
 * Check network connectivity
 * @returns {Promise<boolean>} - Network status
 */
export const checkNetworkStatus = async () => {
  console.log('🌐 Checking network connectivity...');
  try {
    console.log('📡 Pinging Google for connectivity check...');
    const response = await fetch('https://www.google.com', { 
      method: 'HEAD',
      timeout: 3000 
    });
    console.log('📡 Connectivity check response status:', response.status);
    const isOnline = response.ok;
    console.log('🌐 Network status:', isOnline ? 'Online' : 'Offline');
    return isOnline;
  } catch (error) {
    console.log('📵 Network check failed:', error.message);
    console.log('🌐 Network status: Offline');
    return false;
  }
};

console.log('✅ API Transcription Service - Initialization complete');

// Export the centralized axios instance for other potential API calls
export default api;
