import { useEffect, useState } from 'react';
import { Alert, StyleSheet, Switch, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import FloatingOverlayBridge from '../modules/FloatingOverlayBridge';

/**
 * Complete Flow Test Component
 * Tests the entire flow from permission request to floating bubble to text insertion
 */
const CompleteFlowTest = () => {
  const [permissionStatus, setPermissionStatus] = useState({
    overlay: false,
    accessibility: false,
    checking: false
  });
  
  const [globalAssistantEnabled, setGlobalAssistantEnabled] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    checkAllPermissions();
  }, []);

  const checkAllPermissions = async () => {
    try {
      setPermissionStatus(prev => ({ ...prev, checking: true }));
      
      // Check if modules are available
      console.log('🔍 Checking module availability...');
      const isFloatingOverlayAvailable = FloatingOverlayBridge.isAvailable();
      console.log('FloatingOverlayBridge available:', isFloatingOverlayAvailable);
      
      if (!isFloatingOverlayAvailable) {
        console.error('❌ FloatingOverlayBridge not available');
        setPermissionStatus(prev => ({ ...prev, checking: false }));
        Alert.alert('Error', 'Floating overlay module not available on this platform');
        return;
      }
      
      // Check overlay permission
      const overlayResult = await FloatingOverlayBridge.checkOverlayPermission();
      console.log('Overlay permission result:', overlayResult);
      
      // Check accessibility service
      const accessibilityResult = await FloatingOverlayBridge.checkAccessibilityService();
      console.log('Accessibility service result:', accessibilityResult);
      
      setPermissionStatus({
        overlay: overlayResult.granted,
        accessibility: accessibilityResult.enabled,
        checking: false
      });
      
      console.log('✅ Permission check completed:', {
        overlay: overlayResult.granted,
        accessibility: accessibilityResult.enabled
      });
      
    } catch (error) {
      console.error('❌ Error checking permissions:', error);
      setPermissionStatus(prev => ({ ...prev, checking: false }));
      Alert.alert('Error', 'Failed to check permissions: ' + error.message);
    }
  };

  const handleEnableSystemAssistant = async () => {
    try {
      setIsLoading(true);
      console.log('🚀 Starting complete flow test...');
      
      // Step 1: Check permissions
      if (!permissionStatus.overlay) {
        console.log('Step 1: Requesting overlay permission...');
        
        const result = await FloatingOverlayBridge.startFloatingOverlay();
        console.log('Overlay service start result:', result);
        
        // The permission request will open settings
        Alert.alert(
          'Permission Required',
          'Please enable "Display over other apps" permission in the settings that opened.\n\n' +
          'After enabling, return to this app to continue.',
          [
            { text: 'Cancel', style: 'cancel' },
            { 
              text: 'I Enabled It', 
              onPress: async () => {
                // Re-check permission
                await checkAllPermissions();
                
                if (permissionStatus.overlay) {
                  await proceedWithAccessibilitySetup();
                } else {
                  Alert.alert('Permission Still Required', 'Please enable the overlay permission to continue.');
                }
              }
            }
          ]
        );
      } else {
        await proceedWithAccessibilitySetup();
      }
      
    } catch (error) {
      console.error('Error in complete flow:', error);
      Alert.alert('Error', 'Failed to enable system assistant: ' + error.message);
    } finally {
      setIsLoading(false);
    }
  };

  const proceedWithAccessibilitySetup = async () => {
    console.log('Step 2: Checking accessibility service...');
    
    if (!permissionStatus.accessibility) {
      console.log('Opening accessibility settings...');
      
      await FloatingOverlayBridge.openAccessibilitySettings();
      
      Alert.alert(
        'Accessibility Service Required',
        'Please enable "EasyVoice Auto-Paste" accessibility service in the settings that opened.\n\n' +
        'This allows the app to paste text into other apps.',
        [
          { text: 'Cancel', style: 'cancel' },
          { 
            text: 'I Enabled It', 
            onPress: async () => {
              await checkAllPermissions();
              
              if (permissionStatus.accessibility) {
                await startFloatingOverlay();
              } else {
                Alert.alert('Service Still Required', 'Please enable the accessibility service to continue.');
              }
            }
          }
        ]
      );
    } else {
      await startFloatingOverlay();
    }
  };

  const startFloatingOverlay = async () => {
    try {
      console.log('Step 3: Starting floating overlay service...');
      
      const result = await FloatingOverlayBridge.startFloatingOverlay();
      console.log('Floating overlay started:', result);
      
      setGlobalAssistantEnabled(true);
      
      Alert.alert(
        '🎉 System-Wide Assistant Enabled!',
        'The floating voice assistant is now active!\n\n' +
        'Instructions:\n' +
        '1. Look for the floating bubble\n' +
        '2. Long-press the bubble to start voice input\n' +
        '3. Speak your text\n' +
        '4. Release to paste into any text field\n\n' +
        'Test it in any app with a text field!',
        [{ text: 'Got it!' }]
      );
      
    } catch (error) {
      console.error('Error starting floating overlay:', error);
      Alert.alert('Error', 'Failed to start floating overlay: ' + error.message);
    }
  };

  const handleDisableSystemAssistant = async () => {
    try {
      setIsLoading(true);
      
      const result = await FloatingOverlayBridge.stopFloatingOverlay();
      console.log('Floating overlay stopped:', result);
      
      setGlobalAssistantEnabled(false);
      
      Alert.alert(
        'System-Wide Assistant Disabled',
        'The floating voice assistant has been hidden.',
        [{ text: 'OK' }]
      );
      
    } catch (error) {
      console.error('Error stopping floating overlay:', error);
      Alert.alert('Error', 'Failed to stop floating overlay: ' + error.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>🎯 Complete Flow Test</Text>
        <Text style={styles.subtitle}>Test the entire voice assistant system</Text>
      </View>

      <View style={styles.statusCard}>
        <Text style={styles.statusTitle}>Permission Status</Text>
        
        <View style={styles.statusItem}>
          <Text style={styles.statusLabel}>Overlay Permission:</Text>
          <View style={[
            styles.statusIndicator, 
            { backgroundColor: permissionStatus.overlay ? '#34C759' : '#FF3B30' }
          ]} />
          <Text style={styles.statusText}>
            {permissionStatus.overlay ? 'Granted' : 'Required'}
          </Text>
        </View>
        
        <View style={styles.statusItem}>
          <Text style={styles.statusLabel}>Accessibility Service:</Text>
          <View style={[
            styles.statusIndicator, 
            { backgroundColor: permissionStatus.accessibility ? '#34C759' : '#FF3B30' }
          ]} />
          <Text style={styles.statusText}>
            {permissionStatus.accessibility ? 'Enabled' : 'Required'}
          </Text>
        </View>
        
        <TouchableOpacity 
          style={styles.refreshButton}
          onPress={checkAllPermissions}
          disabled={permissionStatus.checking}
        >
          <Text style={styles.refreshButtonText}>
            {permissionStatus.checking ? 'Checking...' : '🔄 Refresh'}
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.controlCard}>
        <Text style={styles.controlTitle}>System-Wide Assistant</Text>
        <Text style={styles.controlSubtitle}>
          Enable floating voice assistant for any app
        </Text>
        
        <View style={styles.toggleContainer}>
          <Text style={styles.toggleLabel}>
            {globalAssistantEnabled ? 'Enabled' : 'Disabled'}
          </Text>
          <Switch
            value={globalAssistantEnabled}
            onValueChange={(enabled) => {
              if (enabled) {
                handleEnableSystemAssistant();
              } else {
                handleDisableSystemAssistant();
              }
            }}
            disabled={isLoading}
          />
        </View>
        
        {globalAssistantEnabled && (
          <View style={styles.activeIndicator}>
            <Text style={styles.activeText}>🎙️ Floating Assistant Active</Text>
            <Text style={styles.activeSubtext}>
              Long-press the floating bubble to start voice input
            </Text>
          </View>
        )}
      </View>

      <View style={styles.instructionsCard}>
        <Text style={styles.instructionsTitle}>📋 Test Instructions</Text>
        <Text style={styles.instructionsText}>
          1. Enable all permissions above{'\n'}
          2. Toggle on System-Wide Assistant{'\n'}
          3. Open any app with a text field{'\n'}
          4. Long-press the floating bubble{'\n'}
          5. Speak your text{'\n'}
          6. Release to paste automatically
        </Text>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    padding: 20,
    alignItems: 'center',
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  subtitle: {
    fontSize: 14,
    color: '#666',
  },
  statusCard: {
    margin: 20,
    padding: 20,
    backgroundColor: 'white',
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statusTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
    color: '#333',
  },
  statusItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  statusLabel: {
    flex: 1,
    fontSize: 16,
    color: '#333',
  },
  statusIndicator: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginHorizontal: 10,
  },
  statusText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
  },
  refreshButton: {
    marginTop: 15,
    padding: 10,
    backgroundColor: '#2196F3',
    borderRadius: 8,
    alignItems: 'center',
  },
  refreshButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  controlCard: {
    margin: 20,
    padding: 20,
    backgroundColor: 'white',
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  controlTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 5,
    color: '#333',
  },
  controlSubtitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 20,
  },
  toggleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 15,
  },
  toggleLabel: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
  },
  activeIndicator: {
    padding: 15,
    backgroundColor: '#E8F5E8',
    borderRadius: 8,
    alignItems: 'center',
  },
  activeText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#34C759',
    marginBottom: 5,
  },
  activeSubtext: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
  },
  instructionsCard: {
    margin: 20,
    padding: 20,
    backgroundColor: 'white',
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  instructionsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#333',
  },
  instructionsText: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
});

export default CompleteFlowTest;
