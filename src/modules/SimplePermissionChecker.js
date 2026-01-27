import { Platform, NativeModules } from 'react-native';
import Constants from 'expo-constants';

/**
 * Simple Permission Checker - Fixed version
 */
class SimplePermissionChecker {
  constructor() {
    this.packageName = Constants.expoConfig?.android?.package || 'com.easyvoice.app';
  }

  /**
   * Clear permission cache
   */
  clearCache() {
    console.log('🗑️ Clearing permission cache');
  }

  /**
   * Check overlay permission
   */
  async checkOverlayPermission() {
    if (Platform.OS !== 'android') {
      return { granted: true, method: 'ios_not_needed' };
    }

    console.log('🔍 Checking overlay permission...');

    try {
      // Try native Settings.canDrawOverlays
      if (NativeModules.SettingsModule && NativeModules.SettingsModule.canDrawOverlays) {
        const canDraw = await NativeModules.SettingsModule.canDrawOverlays();
        console.log('🪟 Settings.canDrawOverlays result:', canDraw);
        
        return {
          granted: canDraw,
          method: 'native_settings_api',
          platform: 'android'
        };
      }
    } catch (error) {
      console.log('⚠️ Native Settings.canDrawOverlays failed:', error.message);
    }

    // Fallback - assume not granted
    return {
      granted: false,
      method: 'final_assumption',
      platform: 'android',
      requires_user_action: true,
      message: 'Overlay permission not granted. Please enable "Display over other apps" permission.'
    };
  }

  /**
   * Check accessibility service
   */
  async checkAccessibilityService() {
    if (Platform.OS !== 'android') {
      return { enabled: true, method: 'ios_not_needed' };
    }

    console.log('🔍 Checking accessibility service...');

    try {
      // Try native module
      if (NativeModules.AccessibilityModule && NativeModules.AccessibilityModule.isServiceEnabled) {
        const enabled = await NativeModules.AccessibilityModule.isServiceEnabled();
        return {
          enabled: enabled,
          method: 'native_accessibility_module',
          platform: 'android'
        };
      }
    } catch (error) {
      console.log('⚠️ Native accessibility module failed:', error.message);
    }

    // Fallback - assume not enabled
    return {
      enabled: false,
      method: 'final_assumption',
      platform: 'android',
      message: 'Accessibility service not enabled'
    };
  }

  /**
   * Request overlay permission
   */
  async requestOverlayPermission() {
    if (Platform.OS !== 'android') {
      return { granted: true, method: 'ios_not_needed' };
    }

    console.log('🔧 Requesting overlay permission...');

    return {
      granted: false,
      method: 'manual_instructions',
      platform: 'android',
      user_action_required: true,
      message: 'Please manually enable "Display over other apps" permission:\n\n' +
               '1. Go to Settings\n' +
               '2. Apps > EasyVoice\n' +
               '3. Permissions > "Display over other apps"\n' +
               '4. Enable permission'
    };
  }

  /**
   * Request accessibility service
   */
  async requestAccessibilityService() {
    if (Platform.OS !== 'android') {
      return { enabled: true, method: 'ios_not_needed' };
    }

    console.log('🔧 Opening accessibility settings...');

    return {
      enabled: false,
      method: 'manual_instructions',
      platform: 'android',
      user_action_required: true,
      message: 'Please manually enable accessibility service:\n\n' +
               '1. Go to Settings > Accessibility\n' +
               '2. Find "EasyVoice System Assistant"\n' +
               '3. Toggle to enable'
    };
  }
}

// Export singleton instance
const simplePermissionChecker = new SimplePermissionChecker();

export const checkOverlayPermission = () => simplePermissionChecker.checkOverlayPermission();
export const requestOverlayPermission = () => simplePermissionChecker.requestOverlayPermission();
export const checkAccessibilityService = () => simplePermissionChecker.checkAccessibilityService();
export const requestAccessibilityService = () => simplePermissionChecker.requestAccessibilityService();
export const clearPermissionCache = () => simplePermissionChecker.clearCache();

export default simplePermissionChecker;
