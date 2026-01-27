import Constants from 'expo-constants';
import * as IntentLauncher from 'expo-intent-launcher';
import { NativeModules, Platform } from 'react-native';

/**
 * Fixed Overlay Permission Checker
 * Uses multiple methods to accurately detect overlay permission
 */
class FixedOverlayPermissionChecker {
  constructor() {
    this.packageName = Constants.expoConfig?.android?.package || 
                      Constants.manifest?.android?.package || 
                      'com.easyvoice.app';
  }

  /**
   * Check overlay permission using multiple methods
   */
  async checkOverlayPermission() {
    if (Platform.OS !== 'android') {
      return { granted: true, method: 'ios_not_needed' };
    }

    console.log('🔍 Starting comprehensive overlay permission check...');
    console.log('📦 Package name:', this.packageName);

    // Method 1: Try React Native Settings API
    try {
      const { default: Settings } = await import('react-native');
      if (Settings.canDrawOverlays && typeof Settings.canDrawOverlays === 'function') {
        const hasPermission = await Settings.canDrawOverlays();
        console.log('🪟 Settings.canDrawOverlays result:', hasPermission);
        
        if (hasPermission) {
          return {
            granted: true,
            method: 'react_native_settings',
            platform: 'android',
            package_name: this.packageName
          };
        }
      }
    } catch (error) {
      console.log('⚠️ Settings API check failed:', error.message);
    }

    // Method 2: Try native module if available
    try {
      if (NativeModules.PermissionModule && NativeModules.PermissionModule.checkOverlayPermission) {
        const result = await NativeModules.PermissionModule.checkOverlayPermission();
        console.log('🔧 Native module result:', result);
        
        if (result.granted) {
          return result;
        }
      }
    } catch (error) {
      console.log('⚠️ Native module check failed:', error.message);
    }

    // Method 3: Try IntentLauncher as a fallback (this will open settings)
    try {
      console.log('🚀 Using IntentLauncher as fallback check...');
      
      // This will open settings, so we can't directly check, but we can try
      const result = await IntentLauncher.startActivityAsync(
        'android.settings.action.MANAGE_OVERLAY_PERMISSION',
        {
          data: `package:${this.packageName}`,
          flags: 0x10000000
        }
      );
      
      console.log('📱 IntentLauncher result:', result);
      
      // Since we opened settings, assume permission needs to be granted
      return {
        granted: false,
        method: 'intent_launcher_fallback',
        platform: 'android',
        requires_user_action: true,
        result_code: result.result,
        package_name: this.packageName,
        message: 'Please grant overlay permission in the settings that opened'
      };
      
    } catch (error) {
      console.log('⚠️ IntentLauncher check failed:', error.message);
    }

    // Final fallback - assume not granted
    return {
      granted: false,
      method: 'final_fallback',
      platform: 'android',
      requires_user_action: true,
      package_name: this.packageName,
      message: 'Overlay permission check failed. Please manually enable "Display over other apps" permission.'
    };
  }

  /**
   * Request overlay permission
   */
  async requestOverlayPermission() {
    if (Platform.OS !== 'android') {
      return { granted: true, method: 'ios_not_needed' };
    }

    try {
      console.log('🔧 Requesting overlay permission...');
      console.log('📦 Package name:', this.packageName);
      
      const result = await IntentLauncher.startActivityAsync(
        'android.settings.action.MANAGE_OVERLAY_PERMISSION',
        {
          data: `package:${this.packageName}`,
          flags: 0x10000000
        }
      );
      
      console.log('📱 IntentLauncher result:', result);
      
      return {
        granted: false, // Requires user action
        method: 'intent_launcher_request',
        platform: 'android',
        user_action_required: true,
        result_code: result.result,
        package_name: this.packageName,
        message: 'Please enable "Display over other apps" permission in the settings that opened'
      };
      
    } catch (error) {
      console.error('❌ IntentLauncher request failed:', error);
      return {
        granted: false,
        method: 'error',
        error: error.message,
        platform: 'android',
        message: 'Failed to open overlay permission settings. Please manually:\n1. Go to Settings\n2. Apps > EasyVoice\n3. Permissions > "Display over other apps"\n4. Enable permission'
      };
    }
  }
}

// Export singleton instance
const fixedOverlayPermissionChecker = new FixedOverlayPermissionChecker();

export const checkFixedOverlayPermission = () => fixedOverlayPermissionChecker.checkOverlayPermission();
export const requestFixedOverlayPermission = () => fixedOverlayPermissionChecker.requestOverlayPermission();

export default fixedOverlayPermissionChecker;
