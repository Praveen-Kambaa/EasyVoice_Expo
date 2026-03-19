// App.js
import { Audio } from 'expo-av';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import AppNavigator from "./src/navigation/AppNavigator";

export default function App() {
  useEffect(() => {
    const requestPermissions = async () => {
      try {
        console.log('🔐 Requesting app permissions...');
        
        const audioPermission = await Audio.requestPermissionsAsync();
        console.log('🎤 Audio status:', audioPermission.status);

        await Audio.setAudioModeAsync({
          allowsRecordingIOS: true,
          playsInSilentModeIOS: true,
          staysActiveInBackground: false,
        });

        console.log('✅ Permissions & Audio Mode set');
      } catch (error) {
        console.error('❌ Initialization error:', error);
      }
    };

    requestPermissions();
  }, []);

  return (
    <SafeAreaProvider>
      <StatusBar style="dark" backgroundColor="#FFFFFF" translucent={false} />
      {/* Using flex: 1 on this wrapper View is fine, 
          as long as AppNavigator contains the NavigationContainer 
      */}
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