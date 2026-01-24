import { Alert, PermissionsAndroid, Platform } from 'react-native';

class SpeechRecognitionService {
  constructor() {
    this.isListening = false;
    this.listeners = [];
    this.recognition = null;
  }

  // Initialize speech recognition
  async initialize() {
    if (Platform.OS !== 'android') {
      return false;
    }

    try {
      // Request audio recording permission
      const hasPermission = await PermissionsAndroid.check(
        PermissionsAndroid.PERMISSIONS.RECORD_AUDIO
      );
      
      if (!hasPermission) {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.RECORD_AUDIO
        );
        
        if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
          Alert.alert(
            'Permission Required',
            'Microphone permission is required for voice recognition.',
            [{ text: 'OK' }]
          );
          return false;
        }
      }

      console.log('Speech recognition service initialized');
      return true;
    } catch (error) {
      console.error('Error initializing speech recognition:', error);
      return false;
    }
  }

  // Start voice recognition
  async startListening() {
    if (this.isListening) {
      console.warn('Speech recognition already active');
      return false;
    }

    try {
      this.isListening = true;
      console.log('Starting voice recognition...');

      // Emit start listening event
      this.listeners.forEach(listener => {
        listener('startListening', {});
      });

      // This would integrate with native speech recognition
      // For now, we'll simulate the process
      setTimeout(() => {
        this.simulateSpeechResult();
      }, 3000);

      return true;
    } catch (error) {
      console.error('Error starting speech recognition:', error);
      this.isListening = false;
      return false;
    }
  }

  // Stop voice recognition
  async stopListening() {
    if (!this.isListening) {
      return false;
    }

    try {
      this.isListening = false;
      console.log('Stopping voice recognition...');

      // Emit stop listening event
      this.listeners.forEach(listener => {
        listener('stopListening', {});
      });

      return true;
    } catch (error) {
      console.error('Error stopping speech recognition:', error);
      return false;
    }
  }

  // Simulate speech recognition result (for testing)
  simulateSpeechResult() {
    if (!this.isListening) return;

    const mockResults = [
      'Hello world',
      'This is a test message',
      'Voice recognition is working',
      'Testing the global keyboard assistant',
      'This text will be injected into the active field',
    ];

    const randomResult = mockResults[Math.floor(Math.random() * mockResults.length)];

    // Emit result event
    this.listeners.forEach(listener => {
      listener('speechResult', { text: randomResult });
    });

    this.isListening = false;
  }

  // Process speech result and inject text
  async processSpeechResult(text) {
    try {
      console.log('Processing speech result:', text);
      
      // Emit process event
      this.listeners.forEach(listener => {
        listener('processResult', { text });
      });

      return text;
    } catch (error) {
      console.error('Error processing speech result:', error);
      return null;
    }
  }

  // Add event listener
  addListener(callback) {
    this.listeners.push(callback);
  }

  // Remove event listener
  removeListener(callback) {
    this.listeners = this.listeners.filter(listener => listener !== callback);
  }

  // Get current state
  getState() {
    return {
      isListening: this.isListening,
      platform: Platform.OS,
    };
  }

  // Destroy service
  async destroy() {
    try {
      await this.stopListening();
      console.log('Speech recognition service destroyed');
      return true;
    } catch (error) {
      console.error('Error destroying speech recognition service:', error);
      return false;
    }
  }
}

export default new SpeechRecognitionService();
