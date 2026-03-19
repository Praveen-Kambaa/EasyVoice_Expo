import { Audio } from 'expo-av';
import { useEffect, useRef, useState } from 'react';
import {
  Alert,
  Animated,
  PermissionsAndroid,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { permissionBridge } from '../services/PermissionBridge';

const VoiceOverlayButton = ({
  onTextReceived,
  style,
  size = 60,
  autoHide = false,
  autoHideDelay = 5000
}) => {
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [recording, setRecording] = useState(null);
  const [transcript, setTranscript] = useState('');
  const [overlayGranted, setOverlayGranted] = useState(true);
  const [permissionLoading, setPermissionLoading] = useState(false);

  // Animation values
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  // Check overlay permission on mount
  useEffect(() => {
    const checkOverlayPermission = async () => {
      try {
        setPermissionLoading(true);
        const result = await permissionBridge.checkOverlayPermission();
        setOverlayGranted(result.granted);
      } catch (error) {
        console.error('Failed to check overlay permission:', error);
        setOverlayGranted(false);
      } finally {
        setPermissionLoading(false);
      }
    };

    checkOverlayPermission();
  }, []);

  // Request overlay permission
  const requestOverlayPermission = async () => {
    try {
      const result = await permissionBridge.requestOverlayPermission();
      if (result.granted) {
        setOverlayGranted(true);
      }
      return result;
    } catch (error) {
      console.error('Failed to request overlay permission:', error);
      Alert.alert('Error', 'Failed to request overlay permission.');
      return { granted: false };
    }
  };

  // Check and request audio permission
  const checkAudioPermission = async () => {
    if (Platform.OS === 'android') {
      const granted = await PermissionsAndroid.check(
        PermissionsAndroid.PERMISSIONS.RECORD_AUDIO
      );
      if (!granted) {
        const result = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.RECORD_AUDIO
        );
        return result === PermissionsAndroid.RESULTS.GRANTED;
      }
      return true;
    }
    return true;
  };

  // Start recording animation
  const startRecordingAnimation = () => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1.2,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }),
      ])
    ).start();
  };

  // Stop recording animation
  const stopRecordingAnimation = () => {
    pulseAnim.setValue(1);
  };

  // Press animation
  const animatePress = () => {
    Animated.sequence([
      Animated.timing(scaleAnim, {
        toValue: 0.9,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 100,
        useNativeDriver: true,
      }),
    ]).start();
  };

  // Start recording
  const startRecording = async () => {
    try {
      // Check permissions
      const hasAudioPermission = await checkAudioPermission();
      if (!hasAudioPermission) {
        Alert.alert('Permission Required', 'Please grant microphone access to use voice recording.');
        return;
      }

      if (!overlayGranted) {
        Alert.alert('Permission Required', 'Please grant overlay permission to use voice features.');
        await requestOverlayPermission();
        return;
      }

      // Set recording options
      const recordingOptions = {
        android: {
          extension: '.m4a',
          outputFormat: Audio.RECORDING_OPTION_ANDROID_OUTPUT_FORMAT_MPEG_4,
          audioEncoder: Audio.RECORDING_OPTION_ANDROID_AUDIO_ENCODER_AAC,
          sampleRate: 44100,
          numberOfChannels: 2,
          bitRate: 128000,
        },
        ios: {
          extension: '.wav',
          outputFormat: Audio.RECORDING_OPTION_IOS_OUTPUT_FORMAT_LINEARPCM,
          audioQuality: Audio.RECORDING_OPTION_IOS_AUDIO_QUALITY_HIGH,
          sampleRate: 44100,
          numberOfChannels: 2,
          bitRate: 128000,
          linearPCMBitDepth: 16,
          linearPCMIsBigEndian: false,
          linearPCMIsFloat: false,
        },
      };

      // Start recording
      const { recording } = await Audio.Recording.createAsync(recordingOptions);
      setRecording(recording);
      setIsRecording(true);
      startRecordingAnimation();

      console.log('🎤 Recording started');
    } catch (error) {
      console.error('❌ Failed to start recording:', error);
      Alert.alert('Error', 'Failed to start recording. Please check microphone permissions.');
    }
  };

  // Stop recording and process
  const stopRecording = async () => {
    if (!recording) return;

    try {
      setIsRecording(false);
      stopRecordingAnimation();
      setIsProcessing(true);

      console.log('🛑 Recording stopped');

      // Stop and get the recording URI
      await recording.stopAndUnloadAsync();
      const uri = recording.getURI();
      setRecording(null);

      // For demo purposes, simulate speech recognition
      // In a real app, you would use a speech recognition service
      setTimeout(() => {
        const simulatedTranscript = "Hello world, this is a test transcription";
        setTranscript(simulatedTranscript);
        setIsProcessing(false);

        // Inject text via native module
        injectText(simulatedTranscript);

        // Callback to parent
        if (onTextReceived) {
          onTextReceived(simulatedTranscript);
        }

        // Auto-hide if enabled
        if (autoHide) {
          setTimeout(() => {
            // Handle auto-hide logic
          }, autoHideDelay);
        }
      }, 1500);

    } catch (error) {
      console.error('❌ Failed to stop recording:', error);
      setIsProcessing(false);
      Alert.alert('Error', 'Failed to process recording.');
    }
  };

  // Inject text using native bridge
  const injectText = async (text) => {
    try {
      // Check accessibility permission first
      const accessibilityResult = await permissionBridge.checkAccessibilityPermission();
      if (!accessibilityResult.enabled) {
        Alert.alert('Accessibility Permission Required',
          'Please enable accessibility service to use text injection. We\'ll open the settings for you.');
        await permissionBridge.requestAccessibilityPermission();
        return;
      }

      // Use the native module for text injection
      const { NativeModules } = require('react-native');
      if (NativeModules.VoiceBridgeModule) {
        const result = await NativeModules.VoiceBridgeModule.injectText(text);
        console.log('✅ Text injection result:', result);

        if (!result.success) {
          Alert.alert('Injection Failed', result.error || 'Failed to inject text');
        }
      } else {
        console.warn('⚠️ VoiceBridgeModule not available');
        Alert.alert('Feature Unavailable', 'Text injection service is not available.');
      }
    } catch (error) {
      console.error('❌ Text injection error:', error);
      Alert.alert('Error', 'Failed to inject text.');
    }
  };

  // Handle button press
  const handlePress = () => {
    animatePress();

    if (isRecording) {
      stopRecording();
    } else {
      startRecording();
    }
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (recording) {
        recording.stopAndUnloadAsync();
      }
    };
  }, [recording]);

  if (permissionLoading) {
    return (
      <View style={[styles.container, style]}>
        <View style={[styles.button, { width: size, height: size, backgroundColor: '#ccc' }]}>
          <Text style={styles.loadingText}>...</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container, style]}>
      <Animated.View
        style={[
          styles.button,
          {
            width: size,
            height: size,
            backgroundColor: isRecording ? '#ff4444' : '#007AFF',
            transform: [
              { scale: scaleAnim },
              { scale: pulseAnim }
            ]
          }
        ]}
      >
        <TouchableOpacity
          style={styles.touchable}
          onPress={handlePress}
          disabled={isProcessing}
          activeOpacity={0.8}
        >
          <Text style={styles.buttonText}>
            {isProcessing ? '⏳' : isRecording ? '⏹️' : '🎤'}
          </Text>
        </TouchableOpacity>
      </Animated.View>

      {transcript && (
        <View style={styles.transcriptContainer}>
          <Text style={styles.transcriptText}>{transcript}</Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  button: {
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  touchable: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 30,
  },
  buttonText: {
    fontSize: 24,
    color: 'white',
  },
  loadingText: {
    fontSize: 16,
    color: 'white',
  },
  transcriptContainer: {
    marginTop: 10,
    padding: 8,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    borderRadius: 8,
    maxWidth: 200,
  },
  transcriptText: {
    color: 'white',
    fontSize: 12,
    textAlign: 'center',
  },
});

export default VoiceOverlayButton;
