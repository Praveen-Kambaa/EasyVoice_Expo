import { Audio } from 'expo-av';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import AppNavigator from './src/navigation/AppNavigator';

export default function App() {
  useEffect(() => {
    // Request permissions on app launch
    const requestPermissions = async () => {
      try {
        console.log('🔐 Requesting app permissions...');
        
        // Request audio recording permissions using expo-av (still needed for permissions)
        const audioPermission = await Audio.requestPermissionsAsync();
        console.log('🎤 Audio permission:', audioPermission.status);
        
        // Set audio mode using expo-av
        await Audio.setAudioModeAsync({
          allowsRecordingIOS: true,
          playsInSilentModeIOS: true,
          staysActiveInBackground: false,
        });
        
        console.log('✅ Permissions requested successfully');
      } catch (error) {
        console.error('❌ Error requesting permissions:', error);
      }
    };

    requestPermissions();
  }, []);

  return (
    <SafeAreaProvider>
      <StatusBar 
        style="dark" 
        backgroundColor="#FFFFFF" 
        translucent={false}
      />
      <View style={styles.container}>
        <AppNavigator />
      </View>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
});
