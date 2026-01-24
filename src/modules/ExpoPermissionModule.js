import { NativeModules, Platform } from 'react-native';

// Expo Modules approach - try to access through expo-modules-core
let ExpoPermissionModule = null;

try {
  // Try to get the module through Expo's module registry
  ExpoPermissionModule = NativeModules.ExpoPermissionModule || NativeModules.PermissionModule;
  console.log('🔍 Expo Permission Module found:', !!ExpoPermissionModule);
} catch (error) {
  console.log('🔍 Expo Permission Module not found:', error.message);
}

// Fallback to React Native Settings API
export const checkOverlayPermission = async () => {
  try {
    if (ExpoPermissionModule && ExpoPermissionModule.checkOverlayPermission) {
      console.log('📱 Using Expo PermissionModule...');
      const result = await ExpoPermissionModule.checkOverlayPermission();
      return result;
    }
    
    // Fallback to React Native Settings
    if (Platform.OS === 'android' && Platform.Version >= 23) {
      console.log('🪟 Using React Native Settings API fallback...');
      const { default: Settings } = await import('react-native');
      
      if (Settings.canDrawOverlays && typeof Settings.canDrawOverlays === 'function') {
        const hasPermission = await Settings.canDrawOverlays();
        console.log('🪟 React Native Settings.canDrawOverlays result:', hasPermission);
        
        return { 
          granted: hasPermission, 
          method: 'react_native_settings',
          sdk_version: Platform.Version 
        };
      }
    }
    
    // Final fallback
    console.warn('⚠️ All permission check methods failed, returning false');
    return { granted: false, method: 'fallback', error: 'No method available' };
    
  } catch (error) {
    console.error('❌ Error checking overlay permission:', error);
    return { granted: false, method: 'error', error: error.message };
  }
};

export default ExpoPermissionModule;
