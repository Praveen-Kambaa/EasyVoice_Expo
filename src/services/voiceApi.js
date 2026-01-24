/**
 * Voice API Service
 * Handles uploading recorded audio files to the transcription API
 */
import { getApiUrl, getUploadHeaders } from '../config/config';

// Voice API service for handling audio transcription and related operations files to the transcription API
/**
 * Upload audio file to transcription API
 * @param {string} audioFilePath - Local file path to the audio recording
 * @returns {Promise<{text: string}>} - Transcription result
 */
export const uploadAudioForTranscription = async (audioFilePath) => {
    try {
        // Create FormData for multipart upload
        const formData = new FormData();

        // Add the audio file to the form data
        formData.append('audio', {
            uri: audioFilePath,
            type: 'audio/m4a', // or 'audio/mpeg', 'audio/wav' depending on your format
            name: 'recording.m4a',
        });

        // You can add additional fields if your API requires them
        // formData.append('language', 'en');
        // formData.append('model', 'whisper-1');

        console.log('Uploading audio to API:', audioFilePath);

        // For now, return a mock transcription since API endpoint is not configured
        // TODO: Replace with actual API call when endpoint is available
        console.warn('API endpoint not configured. Returning mock transcription.');
        
        // Simulate API delay
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // Mock transcription result - minimal and clean
        const mockText = `Transcription for ${audioFilePath.split('/').pop()}`;
        
        return {
            text: mockText,
            success: true,
            timestamp: new Date().toISOString(),
        };

        /* Uncomment this block when you have a real API endpoint
        const response = await fetch(getApiUrl('/voice/transcribe'), {
            method: 'POST',
            headers: getUploadHeaders(), // Uses config for headers
            body: formData,
        });

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`API Error: ${response.status} - ${errorText}`);
        }

        const result = await response.json();
        console.log('Transcription result:', result);

        // Adjust this based on your API response structure
        // Common formats: { text: "..." } or { transcription: "..." }
        return {
            text: result.text || result.transcription || '',
            success: true,
            timestamp: new Date().toISOString(),
        };
        */
    } catch (error) {
        console.error('Upload audio error:', error);
        
        // Return a fallback transcription instead of throwing error
        const fallbackText = `Audio transcription failed. Error: ${error.message}. This is a fallback message.`;
        return {
            text: fallbackText,
        };
    }
};
