import { useEffect, useState } from 'react';
import {
  Alert,
  AppState,
  Dimensions,
  StyleSheet,
  Text,
  View
} from 'react-native';
import VoiceOverlayButton from '../components/VoiceOverlayButton';

const { width, height } = Dimensions.get('window');

const VoiceOverlayScreen = () => {
  const [isServiceActive, setIsServiceActive] = useState(false);
  const [lastTranscript, setLastTranscript] = useState('');
  const [showInstructions, setShowInstructions] = useState(false);
  const [overlayGranted, setOverlayGranted] = useState(false);
  const [permissionLoading, setPermissionLoading] = useState(true);
  const [isRequesting, setIsRequesting] = useState(false);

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
      setIsRequesting(true);
      const result = await permissionBridge.requestOverlayPermission();
      setOverlayGranted(result.granted);
      return result;
    } catch (error) {
      console.error('Failed to request overlay permission:', error);
      Alert.alert('Error', 'Failed to request overlay permission.');
      return { granted: false };
    } finally {
      setIsRequesting(false);
    }
  };

  // Check accessibility service status
  const checkAccessibilityService = async () => {
    try {
      const result = await permissionBridge.checkAccessibilityPermission();
      setIsServiceActive(result.enabled);
      return result.enabled;
    } catch (error) {
      console.error('❌ Failed to check accessibility service:', error);
      return false;
    }
  };

  // Request accessibility service
  const requestAccessibilityService = async () => {
    try {
      await permissionBridge.requestAccessibilityPermission();
    } catch (error) {
      console.error('❌ Failed to request accessibility service:', error);
    }
  };

  // Handle voice text received
  const handleVoiceTextReceived = (text) => {
    setLastTranscript(text);
    console.log('🎤 Voice text received:', text);
  };

  // Check permissions on app start and focus
  useEffect(() => {
    const checkAllPermissions = async () => {
      await checkAccessibilityService();
    };

    checkAllPermissions();

    // Check permissions when app comes to foreground
    const appStateSubscription = AppState.addEventListener('change', (nextAppState) => {
      if (nextAppState === 'active') {
        checkAllPermissions();
      }
    });

    return () => {
      appStateSubscription?.remove();
    };
  }, []);

  // Show instructions if permissions are missing
  useEffect(() => {
    if (!permissionLoading && (!overlayGranted || !isServiceActive)) {
      setShowInstructions(true);
    } else {
      setShowInstructions(false);
    }
  }, [overlayGranted, isServiceActive, permissionLoading]);

  if (permissionLoading) {
    return (
      <View style={styles.container}>
        <Text style={styles.statusText}>Loading permissions...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Status Bar */}
      <View style={styles.statusBar}>
        <Text style={styles.statusTitle}>EasyVoice Overlay</Text>
        <View style={styles.statusIndicators}>
          <View style={[styles.indicator, { backgroundColor: overlayGranted ? '#4CAF50' : '#f44336' }]} />
          <Text style={styles.statusText}>Overlay</Text>
          <View style={[styles.indicator, { backgroundColor: isServiceActive ? '#4CAF50' : '#f44336' }]} />
          <Text style={styles.statusText}>Accessibility</Text>
        </View>
      </View>

      {/* Instructions */}
      {showInstructions && (
        <View style={styles.instructionsContainer}>
          <Text style={styles.instructionsTitle}>Setup Required</Text>
          
          {!overlayGranted && (
            <View style={styles.instructionItem}>
              <Text style={styles.instructionText}>
                1. Enable "Display over other apps" permission
              </Text>
              <TouchableOpacity 
                style={styles.actionButton}
                onPress={requestOverlayPermission}
              >
                {isRequesting ? 'Requesting...' : 'Enable Overlay'}
              </TouchableOpacity>
            </View>
          )}
          
          {!isServiceActive && (
            <View style={styles.instructionItem}>
              <Text style={styles.instructionText}>
                2. Enable Accessibility Service for text injection
              </Text>
              <TouchableOpacity 
                style={styles.actionButton}
                onPress={requestAccessibilityService}
              >
                Enable Accessibility
              </TouchableOpacity>
            </View>
          )}
        </View>
      )}

      {/* Voice Button */}
      {overlayGranted && isServiceActive && (
        <View style={styles.voiceContainer}>
          <Text style={styles.voiceTitle}>Voice-to-Text Ready</Text>
          <Text style={styles.voiceSubtitle}>Tap the microphone to start recording</Text>
          
          <VoiceOverlayButton
            onTextReceived={handleVoiceTextReceived}
            size={80}
            autoHide={false}
          />
          
          {lastTranscript && (
            <View style={styles.transcriptDisplay}>
              <Text style={styles.transcriptLabel}>Last Transcript:</Text>
              <Text style={styles.transcriptText}>{lastTranscript}</Text>
            </View>
          )}
        </View>
      )}

      {/* Usage Instructions */}
      {overlayGranted && isServiceActive && (
        <View style={styles.usageContainer}>
          <Text style={styles.usageTitle}>How to Use:</Text>
          <Text style={styles.usageText}>1. Tap the microphone button to start recording</Text>
          <Text style={styles.usageText}>2. Speak clearly into your device</Text>
          <Text style={styles.usageText}>3. Tap again to stop recording</Text>
          <Text style={styles.usageText}>4. Text will be automatically inserted into the active input field</Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    padding: 20,
  },
  statusBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: 'white',
    padding: 15,
    borderRadius: 10,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.22,
    shadowRadius: 2.22,
    elevation: 3,
  },
  statusTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  statusIndicators: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  indicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginHorizontal: 4,
  },
  statusText: {
    fontSize: 12,
    color: '#666',
    marginHorizontal: 2,
  },
  instructionsContainer: {
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 10,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.22,
    shadowRadius: 2.22,
    elevation: 3,
  },
  instructionsTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  instructionItem: {
    marginBottom: 15,
  },
  instructionText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  actionButton: {
    fontSize: 14,
    color: '#007AFF',
    fontWeight: 'bold',
  },
  voiceContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'white',
    borderRadius: 10,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.22,
    shadowRadius: 2.22,
    elevation: 3,
  },
  voiceTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  voiceSubtitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 30,
    textAlign: 'center',
  },
  transcriptDisplay: {
    marginTop: 30,
    padding: 15,
    backgroundColor: '#f8f8f8',
    borderRadius: 8,
    width: '100%',
  },
  transcriptLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 5,
  },
  transcriptText: {
    fontSize: 14,
    color: '#333',
  },
  usageContainer: {
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 10,
    marginTop: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.22,
    shadowRadius: 2.22,
    elevation: 3,
  },
  usageTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
  },
  usageText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 5,
  },
});

export default VoiceOverlayScreen;
