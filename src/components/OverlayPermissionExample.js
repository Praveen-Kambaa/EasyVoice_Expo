import { useEffect, useRef, useState } from 'react';
import { Alert, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import {
    checkOverlayPermission,
    requestPermissionWithRecheck
} from '../modules/ExpoPermissionModule';

/**
 * Example component demonstrating the fixed overlay permission system
 */
const OverlayPermissionExample = () => {
  const [permissionStatus, setPermissionStatus] = useState({
    granted: false,
    checking: false,
    message: 'Checking permission...'
  });
  
  const cleanupRef = useRef(null);

  useEffect(() => {
    // Check initial permission status
    checkInitialPermission();
    
    // Cleanup on unmount
    return () => {
      if (cleanupRef.current) {
        cleanupRef.current();
      }
    };
  }, []);

  const checkInitialPermission = async () => {
    try {
      setPermissionStatus(prev => ({ ...prev, checking: true }));
      
      const result = await checkOverlayPermission();
      console.log('Initial permission check:', result);
      
      setPermissionStatus({
        granted: result.granted,
        checking: false,
        message: result.granted ? 'Permission granted' : 'Permission required'
      });
      
    } catch (error) {
      console.error('Error checking permission:', error);
      setPermissionStatus({
        granted: false,
        checking: false,
        message: `Error: ${error.message}`
      });
    }
  };

  const handleRequestPermission = async () => {
    try {
      setPermissionStatus(prev => ({ 
        ...prev, 
        checking: true,
        message: 'Opening settings...' 
      }));
      
      // Use the new requestPermissionWithRecheck method
      const result = await requestPermissionWithRecheck((recheckResult) => {
        console.log('Permission re-check result:', recheckResult);
        
        setPermissionStatus({
          granted: recheckResult.granted,
          checking: false,
          message: recheckResult.granted 
            ? 'Permission granted!' 
            : 'Permission still required'
        });
        
        // Show appropriate alert based on result
        if (recheckResult.granted) {
          Alert.alert(
            'Success!',
            'Overlay permission has been granted. You can now use the floating assistant.',
            [{ text: 'Great!' }]
          );
        } else {
          Alert.alert(
            'Permission Required',
            'Overlay permission is still required for the floating assistant to work.',
            [{ text: 'OK' }]
          );
        }
      });
      
      // Store cleanup function
      if (result.cleanup_listener) {
        cleanupRef.current = result.cleanup_listener;
      }
      
      // Update UI for initial request
      setPermissionStatus({
        granted: result.granted,
        checking: false,
        message: result.message || 'Please grant permission in settings'
      });
      
    } catch (error) {
      console.error('Error requesting permission:', error);
      setPermissionStatus({
        granted: false,
        checking: false,
        message: `Error: ${error.message}`
      });
      
      Alert.alert(
        'Error',
        'Failed to request overlay permission. Please try again.',
        [{ text: 'OK' }]
      );
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.statusCard}>
        <Text style={styles.title}>Overlay Permission Status</Text>
        
        <View style={[
          styles.statusIndicator, 
          { backgroundColor: permissionStatus.granted ? '#4CAF50' : '#FF9800' }
        ]} />
        
        <Text style={styles.message}>
          {permissionStatus.message}
        </Text>
        
        {permissionStatus.checking && (
          <Text style={styles.checkingText}>Checking...</Text>
        )}
      </View>

      <TouchableOpacity 
        style={[
          styles.button, 
          { 
            backgroundColor: permissionStatus.granted ? '#4CAF50' : '#2196F3',
            opacity: permissionStatus.checking ? 0.6 : 1 
          }
        ]}
        onPress={handleRequestPermission}
        disabled={permissionStatus.checking || permissionStatus.granted}
      >
        <Text style={styles.buttonText}>
          {permissionStatus.granted 
            ? 'Permission Granted' 
            : permissionStatus.checking 
              ? 'Requesting...' 
              : 'Request Overlay Permission'
          }
        </Text>
      </TouchableOpacity>

      <View style={styles.infoCard}>
        <Text style={styles.infoTitle}>How it works:</Text>
        <Text style={styles.infoText}>
          1. Tap "Request Overlay Permission"{'\n'}
          2. Grant permission in device settings{'\n'}
          3. Return to app for automatic verification{'\n'}
          4. Enjoy floating voice assistant!
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#f5f5f5',
  },
  statusCard: {
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 12,
    marginBottom: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
    color: '#333',
  },
  statusIndicator: {
    width: 20,
    height: 20,
    borderRadius: 10,
    marginBottom: 10,
  },
  message: {
    fontSize: 16,
    textAlign: 'center',
    color: '#666',
    marginBottom: 5,
  },
  checkingText: {
    fontSize: 14,
    color: '#2196F3',
    fontStyle: 'italic',
  },
  button: {
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 20,
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  infoCard: {
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#333',
  },
  infoText: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
});

export default OverlayPermissionExample;
