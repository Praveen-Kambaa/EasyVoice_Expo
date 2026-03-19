import * as FileSystem from 'expo-file-system/legacy';

const API_BASE_URL = 'https://st0x556n-5173.inc1.devtunnels.ms/api';

// Simple base64 conversion
const convertToBase64 = async (uri) => {
  try {
    const base64Data = await FileSystem.readAsStringAsync(uri, {
      encoding: FileSystem.EncodingType.Base64,
    });
    return base64Data;
  } catch (error) {
    throw new Error('Failed to convert audio file');
  }
};

// Simple transcription function
export const transcribeAudio = async (uri) => {
  try {
    console.log('🎙️ Starting transcription...');
    console.log('🔗 API URL:', `${API_BASE_URL}/voice/transcribe`);
    
    // Check file exists
    const fileInfo = await FileSystem.getInfoAsync(uri);
    if (!fileInfo.exists) {
      throw new Error('Audio file not found');
    }
    console.log('📁 File info:', fileInfo);

    // Convert to binary blob for FormData upload
    console.log('🔄 Converting to binary blob...');
    const response = await fetch(uri);
    const blob = await response.blob();
    console.log('✅ Blob created, size:', blob.size, 'type:', blob.type);
    
    // Create FormData with binary file using React Native approach
    console.log('📦 Creating FormData...');
    const formData = new FormData();
    
    // Try different ways to append the file
    try {
      // Method 1: Standard approach
      formData.append('audio', {
        uri: uri,
        type: 'audio/mpeg',
        name: `recording_${Date.now()}.m4a`,
      });
    } catch (err) {
      console.log('❌ Standard file object failed, trying blob...');
      // Method 2: Blob approach
      formData.append('audio', blob, `recording_${Date.now()}.m4a`);
    }
    
    console.log('✅ FormData created with binary file');
    
    // Try with different approaches for FormData
    console.log('📡 Attempting FormData upload...');
    
    let apiResponse;
    try {
      // Method 1: Standard FormData with React Native file object
      apiResponse = await fetch(`${API_BASE_URL}/voice/transcribe`, {
        method: 'POST',
        body: formData,
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'multipart/form-data',
        },
        timeout: 30000,
      });
    } catch (formError) {
      console.log('❌ FormData upload failed:', formError.message);
      throw formError;
    }

    console.log('📡 Response status:', apiResponse.status);
    console.log('📡 Response headers:', apiResponse.headers);

    if (!apiResponse.ok) {
      const errorText = await apiResponse.text();
      console.error('❌ API Error Response:', errorText);
      throw new Error(`API Error: ${apiResponse.status} - ${errorText}`);
    }

    const responseData = await apiResponse.json();
    console.log('✅ Transcription successful');
    console.log('📊 API Response:', responseData);
    
    return {
      success: true,
      text: responseData.refinedTranscript || responseData.rawTranscript || responseData.text || '',
      data: responseData,
    };

  } catch (error) {
    console.error('❌ Transcription failed:', error.message);
    console.error('🔍 Full error details:', {
      message: error.message,
      stack: error.stack,
      name: error.name,
    });
    
    // Try alternative approach if main one fails
    if (error.message.includes('Network request failed')) {
      console.log('🔄 Trying alternative approach with base64...');
      try {
        // Fallback to base64 if FormData fails
        const base64Data = await convertToBase64(uri);
        const altResponse = await fetch(`${API_BASE_URL}/voice/transcribe`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
          },
          body: JSON.stringify({
            audio: base64Data,
            filename: `recording_${Date.now()}.m4a`,
            mimeType: 'audio/mpeg',
          }),
        });
        
        if (altResponse.ok) {
          const responseData = await altResponse.json();
          console.log('✅ Alternative approach successful');
          return {
            success: true,
            text: responseData.refinedTranscript || responseData.rawTranscript || responseData.text || '',
            data: responseData,
          };
        } else {
          console.log('❌ Alternative approach failed with status:', altResponse.status);
        }
      } catch (altError) {
        console.log('❌ Alternative approach also failed:', altError.message);
      }
    }
    
    return {
      success: false,
      error: error.message,
      text: `Transcription failed: ${error.message}`,
    };
  }
};

// Execute voice command with transcript change detection
export const executeVoiceCommand = async (param1, param2) => {
  try {
    // Handle both old and new function signatures
    let transcriptData;
    
    if (typeof param1 === 'object' && param1.rawTranscript) {
      // New signature: executeVoiceCommand(transcriptData)
      transcriptData = param1;
      console.log('🎯 Executing voice command with new signature...');
    } else {
      // Old signature: executeVoiceCommand(voiceAssetId, finalTranscript)
      console.log('🚀 Executing command with old signature...');
      console.log('📤 Sending to /voice/execute:', {
        finalTranscript: param2,
        voiceAssetId: param1,
      });
      console.log('🔗 API URL:', `${API_BASE_URL}/voice/execute`);
      console.log('📝 param1 (voiceAssetId):', param1);
      console.log('📝 param2 (finalTranscript):', param2);

      // Enhanced CORS debugging for old signature
      let response;
      try {
        // Method 1: Standard fetch with CORS headers
        console.log('🌐 Attempting standard fetch with CORS headers...');
        response = await fetch(`${API_BASE_URL}/voice/execute`, {
          method: 'POST',
          mode: 'cors', // Explicitly set CORS mode
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Methods': 'POST, GET, OPTIONS',
            'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Requested-With',
          },
          body: JSON.stringify({
            voiceAssetId: param1,
            finalTranscript: param2,
          }),
        });
      } catch (fetchError) {
        console.log('❌ Standard fetch failed:', fetchError.message);
        console.log('🔍 CORS Error Details:', {
          message: fetchError.message,
          stack: fetchError.stack,
        });
        
        // Method 2: Try with no-cors mode
        try {
          console.log('🌐 Trying no-cors mode...');
          response = await fetch(`${API_BASE_URL}/voice/execute`, {
            method: 'POST',
            mode: 'no-cors',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              voiceAssetId: param1,
              finalTranscript: param2,
            }),
          });
        } catch (noCorsError) {
          console.log('❌ No-cors mode failed:', noCorsError.message);
          
          // Method 3: Minimal headers
          try {
            console.log('🌐 Trying minimal headers...');
            response = await fetch(`${API_BASE_URL}/voice/execute`, {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({
                voiceAssetId: param1,
                finalTranscript: param2,
              }),
            });
          } catch (minimalError) {
            console.log('❌ Minimal headers failed:', minimalError.message);
            throw fetchError; // Re-throw original error
          }
        }
      }

      console.log('📡 Response status:', response?.status);
      console.log('📡 Response headers:', response?.headers);
      console.log('📡 Response type:', response?.type);

      if (!response.ok) {
        const errorText = await response.text();
        console.error('❌ API Error Response:', errorText);
        throw new Error(`Execute API Error: ${response.status} - ${errorText}`);
      }

      const result = await response.json();
      console.log('✅ Command executed');
      console.log('📊 Execute result:', result);

      return {
        success: true,
        data: result,
      };
    }
    
    // New signature logic with enhanced CORS handling
    console.log('📊 Input transcript data:', transcriptData);
    
    const { rawTranscript, refinedTranscript, voiceAssetId } = transcriptData;
    
    // Check if transcript was edited/changed
    const hasChanges = rawTranscript !== refinedTranscript;
    console.log('🔍 Transcript changed:', hasChanges);
    console.log('📝 Raw:', rawTranscript);
    console.log('✨ Refined:', refinedTranscript);
    
    let finalVoiceAssetId = voiceAssetId;
    
    // If transcript was edited, get new voiceAssetId
    if (hasChanges) {
      console.log('🔄 Changes detected, calling /voice/transcript...');
      
      const transcriptResponse = await fetch(`${API_BASE_URL}/voice/transcript`, {
        method: 'PUT',
        mode: 'cors',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Methods': 'POST, GET, OPTIONS, PUT',
          'Access-Control-Allow-Headers': 'Content-Type, Authorization',
        },
        body: JSON.stringify({
          voiceAssetId: voiceAssetId,
          finalTranscript: refinedTranscript,
        }),
      });
      
      if (!transcriptResponse.ok) {
        const errorText = await transcriptResponse.text();
        console.error('❌ Transcript API Error:', errorText);
        throw new Error(`Transcript API Error: ${transcriptResponse.status} - ${errorText}`);
      }
      
      const transcriptResult = await transcriptResponse.json();
      console.log('✅ New voiceAssetId received:', transcriptResult.voiceAssetId);
      finalVoiceAssetId = transcriptResult.voiceAssetId;
    } else {
      console.log('➡️ No changes, using existing voiceAssetId');
    }
    
    // Execute command with final voiceAssetId
    console.log('🚀 Calling /voice/execute with voiceAssetId:', finalVoiceAssetId);
    
    const executeResponse = await fetch(`${API_BASE_URL}/voice/execute`, {
      method: 'POST',
      mode: 'cors',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'POST, GET, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization',
      },
      body: JSON.stringify({
        easyVoiceAssetId: finalVoiceAssetId, // Changed from voiceAssetId to easyVoiceAssetId
      }),
    });
    
    if (!executeResponse.ok) {
      const errorText = await executeResponse.text();
      console.error('❌ Execute API Error:', errorText);
      throw new Error(`Execute API Error: ${executeResponse.status} - ${errorText}`);
    }
    
    const executeResult = await executeResponse.json();
    console.log('✅ Command executed successfully');
    console.log('📊 Execute result:', executeResult);
    
    return {
      success: true,
      data: executeResult,
      voiceAssetId: finalVoiceAssetId,
      transcriptChanged: hasChanges,
    };
    
  } catch (error) {
    console.error('❌ Voice command execution failed:', error.message);
    console.error('🔍 Full error details:', {
      message: error.message,
      stack: error.stack,
      name: error.name,
      isCORS: error.message.includes('CORS') || error.message.includes('Network request failed'),
    });
    
    return {
      success: false,
      error: error.message,
      data: null,
    };
  }
}; 
