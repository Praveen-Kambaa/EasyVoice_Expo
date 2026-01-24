import { NativeModules, Platform } from 'react-native';

// Debug: Log all available native modules
console.log('🔍 Available NativeModules:', Object.keys(NativeModules));
console.log('🔍 NativeModules.PermissionModule:', NativeModules.PermissionModule);

// Safe module export with fallback for when native module is not available
const PermissionModule = Platform.OS === 'android' ? NativeModules.PermissionModule : null;

// Safe wrapper functions with error handling
export const checkOverlayPermission = async () => {
  try {
    if (!PermissionModule) {
      console.warn('⚠️ PermissionModule not available. Native module may not be linked.');
      return { granted: false, method: 'fallback', error: 'Native module not available' };
    }

    const result = await PermissionModule.checkOverlayPermission();
    console.log('📱 Native PermissionModule result:', result);
    return result;
  } catch (error) {
    console.error('❌ Error checking overlay permission:', error);
    return { granted: false, method: 'error', error: error.message };
  }
};

export const checkAccessibilityPermission = async () => {
  try {
    if (!PermissionModule) {
      console.warn('⚠️ PermissionModule not available. Native module may not be linked.');
      return { enabled: false, method: 'fallback', error: 'Native module not available' };
    }

    const result = await PermissionModule.checkAccessibilityPermission();
    console.log('📱 Native PermissionModule accessibility result:', result);
    return result;
  } catch (error) {
    console.error('❌ Error checking accessibility permission:', error);
    return { enabled: false, method: 'error', error: error.message };
  }
};

export const getSystemInfo = async () => {
  try {
    if (!PermissionModule) {
      console.warn('⚠️ PermissionModule not available. Native module may not be linked.');
      return { sdk_version: 0, method: 'fallback', error: 'Native module not available' };
    }

    const result = await PermissionModule.getSystemInfo();
    console.log('📱 Native PermissionModule system info:', result);
    return result;
  } catch (error) {
    console.error('❌ Error getting system info:', error);
    return { sdk_version: 0, method: 'error', error: error.message };
  }
};

// Export the module itself for direct access if needed
export default PermissionModule;
