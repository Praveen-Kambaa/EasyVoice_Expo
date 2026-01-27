import Constants from 'expo-constants';
import * as IntentLauncher from 'expo-intent-launcher';
import { NativeModules, Platform } from 'react-native';

/**
 * Universal Android Overlay Permission Fix
 * Works across all Android skins (Samsung, Xiaomi, Pixel, etc.)
 */
class UniversalOverlayPermissionFix {
  constructor() {
    this.packageName = Constants.expoConfig?.android?.package || 
                      Constants.manifest?.android?.package || 
                      'com.easyvoice.app';
    this.lastRequestTime = 0;
    this.debounceDelay = 5000; // 5 seconds debounce
    this.isRequesting = false; // Add state to prevent concurrent requests
  }

  /**
   * Check overlay permission using native Android Settings API
   */
  async checkOverlayPermission() {
    if (Platform.OS !== 'android') {
      return { granted: true, method: 'ios_not_needed' };
    }

    console.log('🔍 Checking overlay permission with universal fix...');
    console.log('📦 Package name:', this.packageName);

    try {
      // Method 1: Try native Settings.canDrawOverlays
      if (NativeModules.SettingsModule && NativeModules.SettingsModule.canDrawOverlays) {
        const hasPermission = await NativeModules.SettingsModule.canDrawOverlays();
        console.log('🪟 Native Settings.canDrawOverlays result:', hasPermission);
        
        if (hasPermission) {
          return {
            granted: true,
            method: 'native_settings_api',
            platform: 'android',
            package_name: this.packageName
          };
        }
      } else {
        console.log('⚠️ SettingsModule not available, using fallback methods');
      }

      // Method 2: Try React Native Settings
      try {
        const { default: Settings } = await import('react-native');
        if (Settings.canDrawOverlays && typeof Settings.canDrawOverlays === 'function') {
          const hasPermission = await Settings.canDrawOverlays();
          console.log('🪟 React Native Settings.canDrawOverlays result:', hasPermission);
          
          if (hasPermission) {
            return {
              granted: true,
              method: 'react_native_settings',
              platform: 'android',
              package_name: this.packageName
            };
          }
        }
      } catch (settingsError) {
        console.log('⚠️ React Native Settings not available:', settingsError.message);
      }

      // Method 3: Try native module check
      if (NativeModules.PermissionModule && NativeModules.PermissionModule.checkOverlayPermission) {
        const result = await NativeModules.PermissionModule.checkOverlayPermission();
        console.log('🔧 Native module result:', result);
        
        if (result.granted) {
          return result;
        }
      }

      // Method 4: Use Expo Permission Module as fallback
      try {
        const { default: ExpoPermissionModule } = await import('./ExpoPermissionModule');
        const result = await ExpoPermissionModule.checkOverlayPermission();
        console.log('📱 Expo Permission Module result:', result);
        
        if (result.granted) {
          return {
            granted: true,
            method: 'expo_permission_module',
            platform: 'android',
            package_name: this.packageName
          };
        }
      } catch (expoError) {
        console.log('⚠️ Expo Permission Module not available:', expoError.message);
      }

      // Final fallback - assume not granted
      return {
        granted: false,
        method: 'final_fallback',
        platform: 'android',
        requires_user_action: true,
        package_name: this.packageName,
        message: 'Overlay permission not granted. Please enable "Display over other apps" permission.'
      };

    } catch (error) {
      console.error('❌ Error checking overlay permission:', error);
      return {
        granted: false,
        method: 'error',
        error: error.message,
        platform: 'android',
        message: 'Failed to check overlay permission'
      };
    }
  }

  /**
   * Request overlay permission using simpler approach
   */
  async requestOverlayPermission() {
    if (Platform.OS !== 'android') {
      return { granted: true, method: 'ios_not_needed' };
    }
    
    // Add state management to prevent concurrent requests
    if (this.isRequesting) {
      console.log('⏳ Request already in progress, please wait...');
      return {
        granted: false,
        method: 'already_requesting',
        platform: 'android',
        message: 'Permission request already in progress. Please wait.'
      };
    }

    // Add debouncing to prevent multiple rapid calls
    const now = Date.now();
    if (now - this.lastRequestTime < this.debounceDelay) {
      console.log('⏰ Request debounced, please wait...');
      return {
        granted: false,
        method: 'debounced',
        platform: 'android',
        message: 'Please wait before making another request'
      };
    }
    
    this.lastRequestTime = now;
    this.isRequesting = true;

    try {
      console.log('🔧 Requesting overlay permission with simplified approach...');
      console.log('📦 Package name:', this.packageName);
      
      // Try Expo Permission Module first (more reliable)
      try {
        const { default: ExpoPermissionModule } = await import('./ExpoPermissionModule');
        const result = await ExpoPermissionModule.requestOverlayPermission();
        console.log('📱 Expo Permission Module request result:', result);
        
        // Reset requesting state
        this.isRequesting = false;
        
        return result;
      } catch (expoError) {
        console.log('⚠️ Expo Permission Module request failed:', expoError.message);
      }

      // Fallback to IntentLauncher only if Expo fails
      try {
        const result = await IntentLauncher.startActivityAsync(
          'android.settings.action.MANAGE_OVERLAY_PERMISSION',
          {
            data: `package:${this.packageName}`,
            flags: 0x10000000
          }
        );
        
        console.log('📱 IntentLauncher result:', result);
        
        // Reset requesting state
        this.isRequesting = false;
        
        return {
          granted: false, // Requires user action
          method: 'intent_launcher_fallback',
          platform: 'android',
          user_action_required: true,
          result_code: result.result,
          package_name: this.packageName,
          message: 'Please enable "Display over other apps" permission in the settings that opened'
        };
      } catch (intentError) {
        console.log('⚠️ IntentLauncher also failed:', intentError.message);
        
        // Reset requesting state
        this.isRequesting = false;
        
        return {
          granted: false,
          method: 'manual_instructions',
          platform: 'android',
          user_action_required: true,
          message: 'Please manually enable "Display over other apps" permission:\n1. Go to Settings\n2. Apps > EasyVoice\n3. Permissions > "Display over other apps"\n4. Enable permission'
        };
      }
      
    } catch (error) {
      console.error('❌ Permission request failed:', error);
      
      // Reset requesting state
      this.isRequesting = false;
      
      return {
        granted: false,
        method: 'error',
        error: error.message,
        platform: 'android',
        message: 'Failed to request overlay permission. Please enable it manually in settings.'
      };
    }
  }

  /**
   * Check if Settings.canDrawOverlays is available and true
   */
  async canDrawOverlays() {
    if (Platform.OS !== 'android') {
      return true;
    }

    try {
      // Try native module first
      if (NativeModules.SettingsModule && NativeModules.SettingsModule.canDrawOverlays) {
        return await NativeModules.SettingsModule.canDrawOverlays();
      }

      // Try React Native Settings
      try {
        const { default: Settings } = await import('react-native');
        if (Settings.canDrawOverlays && typeof Settings.canDrawOverlays === 'function') {
          return await Settings.canDrawOverlays();
        }
      } catch (settingsError) {
        console.log('⚠️ React Native Settings not available');
      }

      // Fallback to checking permission
      const result = await this.checkOverlayPermission();
      return result.granted;
    } catch (error) {
      console.error('❌ Error checking canDrawOverlays:', error);
      return false;
    }
  }
}

// Export singleton instance
const universalOverlayPermissionFix = new UniversalOverlayPermissionFix();

export const checkUniversalOverlayPermission = () => universalOverlayPermissionFix.checkOverlayPermission();
export const requestUniversalOverlayPermission = () => universalOverlayPermissionFix.requestOverlayPermission();
export const canDrawOverlays = () => universalOverlayPermissionFix.canDrawOverlays();

export default universalOverlayPermissionFix;
