import AsyncStorage from '@react-native-async-storage/async-storage';
import { Audio } from 'expo-av';
import { useState } from 'react';
import { transcribeAudio } from '../api';
import { getAudioFileMetadata, moveAudioToPermanentStorage } from '../utils/fileUtils';

const useVoice = (language = 'en') => {
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [text, setText] = useState('');
  const [audioPath, setAudioPath] = useState(null);
  const [recording, setRecording] = useState(null);
  const [transcriptionData, setTranscriptionData] = useState(null); // Add this to store full API response

  const saveRecordingToStorage = async (uri, transcription) => {
    try {
      // Move the temporary recording to permanent storage
      const permanentUri = await moveAudioToPermanentStorage(uri);
      
      // Get file metadata
      const metadata = await getAudioFileMetadata(permanentUri);
      
      const recordings = await AsyncStorage.getItem('voiceRecordings');
      const parsedRecordings = recordings ? JSON.parse(recordings) : [];
      
      const newRecording = {
        id: Date.now().toString(),
        uri: permanentUri,
        transcription: transcription,
        date: new Date().toISOString(),
        duration: 0, // Will be updated when we implement duration tracking
        size: metadata?.size || 0,
      };
      
      const updatedRecordings = [newRecording, ...parsedRecordings];
      await AsyncStorage.setItem('voiceRecordings', JSON.stringify(updatedRecordings));
      console.log('✅ Recording saved to permanent storage:', permanentUri);
    } catch (error) {
      console.error('❌ Error saving recording to storage:', error);
      // Fallback: save with temporary URI if permanent storage fails
      try {
        const recordings = await AsyncStorage.getItem('voiceRecordings');
        const parsedRecordings = recordings ? JSON.parse(recordings) : [];
        
        const newRecording = {
          id: Date.now().toString(),
          uri: uri,
          transcription: transcription,
          date: new Date().toISOString(),
          duration: 0,
          size: 0,
        };
        
        const updatedRecordings = [newRecording, ...parsedRecordings];
        await AsyncStorage.setItem('voiceRecordings', JSON.stringify(updatedRecordings));
        console.log('⚠️ Recording saved to temporary storage as fallback');
      } catch (fallbackError) {
        console.error('❌ Fallback storage also failed:', fallbackError);
      }
    }
  };

  const startRecording = async () => {
    try {
      console.log('Requesting permissions..');
      await Audio.requestPermissionsAsync();
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
      });

      console.log('Starting recording..');
      const { recording } = await Audio.Recording.createAsync(
        Audio.RecordingOptionsPresets.HIGH_QUALITY
      );
      setRecording(recording);
      setIsRecording(true);
      setText(''); // Clear previous text
      setTranscriptionData(null); // Clear previous transcription data
      console.log('Recording started');
    } catch (err) {
      console.error('Failed to start recording', err);
      setIsRecording(false);
    }
  };

  const stopRecording = async () => {
    try {
      console.log('Stopping recording..');
      setIsRecording(false);
      setIsProcessing(true);
      
      await recording.stopAndUnloadAsync();
      const uri = recording.getURI();
      setAudioPath(uri);
      console.log('Recording stopped and stored at', uri);

      // Upload to API for transcription using the simplified API
      console.log(" Uploading audio to transcription API...");
      const result = await transcribeAudio(uri);
      
      console.log(" Transcription result:", JSON.stringify(result, null, 2));
      
      if (result.success) {
        setText(result.text);
        setTranscriptionData(result.data); // Store the full API response data
        console.log(" Transcription successful:", result.text);
        console.log(" Full transcription data:", JSON.stringify(result.data, null, 2));
        
        // Save recording to local storage
        await saveRecordingToStorage(uri, result.text);
      } else {
        setText(result.text || 'Transcription failed');
        console.error(" Transcription failed:", result.error);
        
        // Save recording even if transcription failed
        await saveRecordingToStorage(uri, result.text || 'Transcription failed');
      }

      setIsProcessing(false);
      setRecording(null);

    } catch (e) {
      console.error(' Stop record error:', e);
      console.error('❌ Stop record error:', e);
      setIsRecording(false);
      setIsProcessing(false);
      setText('Recording failed. Please try again.');
      setRecording(null);
    }
  };

  return {
    isRecording,
    isProcessing,
    text,
    audioPath,
    transcriptionData, // Expose the full transcription data
    startRecording,
    stopRecording,
    setText,
  };
};

export default useVoice;
