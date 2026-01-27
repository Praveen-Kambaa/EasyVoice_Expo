import Constants from 'expo-constants';
import * as IntentLauncher from 'expo-intent-launcher';
import { Platform } from 'react-native';

/**
 * FIXED Overlay Permission Manager
 * Resolves the App Info loop and ensures proper overlay permission handling
 */
class FixedOverlayPermissionManager {
  constructor() {
    // Get the exact package name from Constants or fallback
    this.packageName = Constants.expoConfig?.android?.package || 
                      Constants.manifest?.android?.package || 
                      'com.easyvoice.app';
    console.log('📦 Package name detected:', this.packageName);
  }

  /**
   * FIXED: Request overlay permission with exact intent
   * This will open "Draw over other apps" screen, NOT App Info
   */
  async requestOverlayPermission() {
    try {
      if (Platform.OS !== 'android') {
        return { granted: true, method: 'ios_not_needed' };
      }

      console.log('🔧 Requesting overlay permission with FIXED intent...');
      console.log('📦 Package name:', this.packageName);
      
      // FIXED: Use exact string action and proper data URI
      const result = await IntentLauncher.startActivityAsync(
        'android.settings.action.MANAGE_OVERLAY_PERMISSION',
        {
          // FIXED: Exact package URI format
          data: `package:${this.packageName}`,
          // FIXED: Use number flag, not array
          flags: 0x10000000 // FLAG_ACTIVITY_NEW_TASK
        }
      );
      
      console.log('📱 IntentLauncher result:', result);
      
      return {
        granted: false, // Requires user action
        method: 'fixed_intent_launcher',
        platform: 'android',
        user_action_required: true,
        result_code: result.result,
        package_name: this.packageName,
        message: 'Please enable "Display over other apps" permission in the settings that opened'
      };
      
    } catch (error) {
      console.error('❌ FIXED IntentLauncher failed:', error);
      
      // FIXED: No fallback to App Info - just show helpful message
      return { 
        granted: false, 
        method: 'error', 
        error: error.message,
        platform: 'android',
        message: 'Failed to open overlay permission settings. Please manually:\n1. Go to Settings\n2. Apps > EasyVoice\n3. Permissions > "Display over other apps"\n4. Enable permission'
      };
    }
  }

  /**
   * Check if overlay permission is granted
   */
  async checkOverlayPermission() {
    try {
      if (Platform.OS !== 'android') {
        return { granted: true, method: 'ios_not_needed' };
      }

      // Try to use Settings API if available
      const { default: Settings } = await import('react-native');
      
      if (Settings.canDrawOverlays && typeof Settings.canDrawOverlays === 'function') {
        const hasPermission = await Settings.canDrawOverlays();
        console.log('🪟 Settings.canDrawOverlays result:', hasPermission);
        
        return {
          granted: hasPermission,
          method: 'react_native_settings',
          platform: 'android',
          package_name: this.packageName
        };
      }
      
      // Fallback - assume not granted
      return {
        granted: false,
        method: 'fallback_assume_denied',
        platform: 'android',
        package_name: this.packageName
      };
      
    } catch (error) {
      console.error('❌ Error checking overlay permission:', error);
      return {
        granted: false,
        method: 'error',
        error: error.message,
        platform: 'android'
      };
    }
  }
}

// Export singleton instance
const fixedOverlayManager = new FixedOverlayPermissionManager();

export const requestFixedOverlayPermission = () => fixedOverlayManager.requestOverlayPermission();
export const checkFixedOverlayPermission = () => fixedOverlayManager.checkOverlayPermission();

export default fixedOverlayManager;
