import axios from 'axios';
import * as FileSystem from 'expo-file-system';

// Initialize centralized Axios instance
const api = axios.create({
  baseURL: 'http://192.168.0.231/api',
  timeout: 120000, // 2-minute timeout for audio uploads
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor for logging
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

// Response interceptor for logging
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
 * Convert file URI to binary Blob for upload
 * @param {string} uri - Local file URI
 * @returns {Promise<Blob>} - Binary blob of the file
 */
const convertUriToBlob = async (uri) => {
  try {
    console.log('🔄 Converting file URI to binary blob...');
    
    // Read file as Base64 using expo-file-system
    const base64Data = await FileSystem.readAsStringAsync(uri, {
      encoding: FileSystem.EncodingType.Base64,
    });
    
    // Convert Base64 to binary blob
    const binaryString = atob(base64Data);
    const bytes = new Uint8Array(binaryString.length);
    
    for (let i = 0; i < binaryString.length; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    
    const blob = new Blob([bytes], { type: 'audio/mp4' });
    console.log('✅ Binary blob created, size:', blob.size, 'bytes');
    
    return blob;
  } catch (error) {
    console.error('❌ Failed to convert URI to blob:', error);
    throw new Error('Failed to convert audio file to binary format');
  }
};

/**
 * Transcribe audio file using raw binary data upload
 * @param {string} uri - Local URI of the audio file from recording
 * @returns {Promise<object>} - Transcription response from backend
 */
export const transcribeAudio = async (uri) => {
  try {
    console.log('🎙️ Starting audio transcription for:', uri);

    // Validate URI input
    if (!uri) {
      throw new Error('Audio URI is required');
    }

    // Get file info using FileSystem
    const fileInfo = await FileSystem.getInfoAsync(uri);
    
    // Verify file exists
    if (!fileInfo.exists) {
      throw new Error('Audio file does not exist');
    }

    console.log('📁 File info:', {
      exists: fileInfo.exists,
      size: fileInfo.size,
      uri: fileInfo.uri
    });

    // Validate file is not empty
    if (fileInfo.size === 0) {
      throw new Error('Audio file is empty. Please record again.');
    }

    // Convert URI to raw binary blob
    const audioBlob = await convertUriToBlob(uri);

    // Create FormData with raw binary data
    const formData = new FormData();
    
    // Append binary blob with 'file' key as requested
    formData.append('file', audioBlob, `recording_${Date.now()}.m4a`);

    console.log('📤 Uploading raw binary audio to voice/transcribe endpoint');

    // Make POST request with multipart headers
    const response = await api.post('/voice/transcribe', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',  
      },
      timeout: 120000, // 2 minutes for audio upload
    });

    console.log('✅ Transcription successful:', response.data);

    // Return transcription response from backend
    return {
      success: true,
      data: response.data,
      text: response.data.text || response.data.transcription || '',
      timestamp: new Date().toISOString(),
    };
  } catch (error) {
    console.error('❌ Audio transcription failed:', error);
    
    // Enhanced error handling for file conversion and network issues
    let errorMessage = 'Transcription failed';
    
    if (error.message.includes('Audio file does not exist')) {
      errorMessage = 'Audio file not found. Please record again.';
    } else if (error.message.includes('Audio file is empty')) {
      errorMessage = 'Recording is too short. Please record again.';
    } else if (error.message.includes('Failed to convert audio file to binary format')) {
      errorMessage = 'Failed to process audio file. Please try recording again.';
    } else if (error.code === 'NETWORK_ERROR' || error.message.includes('Network Error')) {
      errorMessage = 'Network connection failed. Please check your internet connection.';
    } else if (error.code === 'ECONNABORTED') {
      errorMessage = 'Upload timed out. Please try again.';
    } else if (error.response) {
      errorMessage = error.response.data?.message || `Server error: ${error.response.status}`;
    } else if (error.request) {
      errorMessage = 'No response from server. Please check your connection.';
    } else {
      errorMessage = error.message || 'An unexpected error occurred';
    }
    
    return {
      success: false,
      error: errorMessage,
      text: `Transcription failed: ${errorMessage}`,
      timestamp: new Date().toISOString(),
    };
  }
};

// Export the centralized axios instance
export default api;
