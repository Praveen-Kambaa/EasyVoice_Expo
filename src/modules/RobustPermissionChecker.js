import { Platform, NativeModules, Alert } from 'react-native';
import Constants from 'expo-constants';

/**
 * Robust Permission Checker - Fixes false negatives and prevents duplicate intents
 */
class RobustPermissionChecker {
  constructor() {
    this.packageName = Constants.expoConfig?.android?.package || 'com.easyvoice.app';
    this.permissionCache = new Map();
    this.CACHE_DURATION = 10000; // 10 seconds cache
    this.isRequesting = false;
    this.requestDebounceTime = 3000; // 3 seconds debounce
  }

  /**
   * Clear permission cache (call when returning from settings)
   */
  clearCache() {
    console.log('🗑️ Clearing permission cache');
    this.permissionCache.clear();
  }

  /**
   * Get cached permission result
   */
  getCachedResult(permissionType) {
    const cached = this.permissionCache.get(permissionType);
    if (cached && Date.now() - cached.timestamp < this.CACHE_DURATION) {
      console.log(`📋 Returning cached ${permissionType} result:`, cached.result);
      return cached.result;
    }
    return null;
  }

  /**
   * Set cached permission result
   */
  setCachedResult(permissionType, result) {
    this.permissionCache.set(permissionType, {
      result,
      timestamp: Date.now()
    });
  }

  /**
   * Check overlay permission with multiple methods (idempotent)
   */
  async checkOverlayPermission() {
    if (Platform.OS !== 'android') {
      return { granted: true, method: 'ios_not_needed' };
    }

    // Check cache first
    const cached = this.getCachedResult('overlay');
    if (cached) {
      return cached;
    }

    console.log('🔍 Checking overlay permission with robust method...');

    try {
      // Method 1: Native Settings.canDrawOverlays (most reliable)
      if (NativeModules.SettingsModule && NativeModules.SettingsModule.canDrawOverlays) {
        try {
          const canDraw = await NativeModules.SettingsModule.canDrawOverlays();
          console.log('🪟 Settings.canDrawOverlays result:', canDraw);
          
          const result = {
            granted: canDraw,
            method: 'native_settings_api',
            platform: 'android',
            package_name: this.packageName
          };
          
          this.setCachedResult('overlay', result);
          return result;
        } catch (error) {
          console.log('⚠️ Native Settings.canDrawOverlays failed:', error.message);
        }
      }

      // Method 2: React Native Settings
      try {
        const { default: Settings } = await import('react-native');
        if (Settings.canDrawOverlays && typeof Settings.canDrawOverlays === 'function') {
          const canDraw = await Settings.canDrawOverlays();
          console.log('🪟 React Native Settings.canDrawOverlays result:', canDraw);
          
          const result = {
            granted: canDraw,
            method: 'react_native_settings',
            platform: 'android',
            package_name: this.packageName
          };
          
          this.setCachedResult('overlay', result);
          return result;
        }
      } catch (settingsError) {
        console.log('⚠️ React Native Settings not available:', settingsError.message);
      }

      // Method 3: Expo Permission Module
      try {
        const { default: ExpoPermissionModule } = await import('./ExpoPermissionModule');
        const result = await ExpoPermissionModule.checkOverlayPermission();
        console.log('📱 Expo Permission Module result:', result);
        
        if (result.granted) {
          this.setCachedResult('overlay', result);
          return result;
        }
      } catch (expoError) {
        console.log('⚠️ Expo Permission Module not available:', expoError.message);
      }

      // Method 4: Assume not granted (don't use IntentLauncher for checking)
      console.log('⚠️ All overlay permission checks failed, assuming not granted');
      const result = {
        granted: false,
        method: 'final_assumption',
        platform: 'android',
        requires_user_action: true,
        package_name: this.packageName,
        message: 'Overlay permission not granted. Please enable "Display over other apps" permission.'
      };
      
      this.setCachedResult('overlay', result);
      return result;

    } catch (error) {
      console.error('❌ Error checking overlay permission:', error);
      const result = {
        granted: false,
        method: 'error',
        error: error.message,
        platform: 'android',
        message: 'Failed to check overlay permission'
      };
      
      this.setCachedResult('overlay', result);
      return result;
    }
  }

  /**
   * Request overlay permission safely (prevents duplicate intents)
   */
  async requestOverlayPermission() {
    if (Platform.OS !== 'android') {
      return { granted: true, method: 'ios_not_needed' };
    }

    // Prevent duplicate requests
    if (this.isRequesting) {
      console.log('⏳ Permission request already in progress');
      return {
        granted: false,
        method: 'already_requesting',
        platform: 'android',
        message: 'Permission request already in progress'
      };
    }

    this.isRequesting = true;

    try {
      console.log('🔧 Requesting overlay permission safely...');

      // Method 1: Try Expo Permission Module first
      try {
        const { default: ExpoPermissionModule } = await import('./ExpoPermissionModule');
        const result = await ExpoPermissionModule.requestOverlayPermission();
        console.log('📱 Expo Permission Module request result:', result);
        
        // Clear cache after request
        this.clearCache();
        
        return result;
      } catch (expoError) {
        console.log('⚠️ Expo Permission Module request failed:', expoError.message);
      }

      // Method 2: Manual instructions (avoid IntentLauncher issues)
      console.log('📝 Providing manual instructions for overlay permission');
      
      const result = {
        granted: false,
        method: 'manual_instructions',
        platform: 'android',
        user_action_required: true,
        message: 'Please manually enable "Display over other apps" permission:\n\n' +
                 '1. Go to Settings\n' +
                 '2. Apps > EasyVoice\n' +
                 '3. Permissions > "Display over other apps"\n' +
                 '4. Enable the permission\n\n' +
                 'Then return to the app and try again.'
      };
      
      // Clear cache after providing instructions
      this.clearCache();
      
      return result;

    } catch (error) {
      console.error('❌ Error requesting overlay permission:', error);
      
      const result = {
        granted: false,
        method: 'error',
        error: error.message,
        platform: 'android',
        message: 'Failed to request overlay permission. Please enable it manually in settings.'
      };
      
      this.clearCache();
      return result;
      
    } finally {
      // Reset requesting state after a delay
      setTimeout(() => {
        this.isRequesting = false;
      }, this.requestDebounceTime);
    }
  }

  /**
   * Check accessibility service status
   */
  async checkAccessibilityService() {
    if (Platform.OS !== 'android') {
      return { enabled: true, method: 'ios_not_needed' };
    }

    // Check cache first
    const cached = this.getCachedResult('accessibility');
    if (cached) {
      return cached;
    }

    console.log('🔍 Checking accessibility service status...');

    try {
      // Method 1: Try AccessibilityBridge
      try {
        const { default: AccessibilityBridge } = await import('./AccessibilityBridge');
        const result = await AccessibilityBridge.checkAccessibilityService();
        console.log('♿ AccessibilityBridge result:', result);
        
        this.setCachedResult('accessibility', result);
        return result;
      } catch (bridgeError) {
        console.log('⚠️ AccessibilityBridge not available:', bridgeError.message);
      }

      // Method 2: Try native module
      if (NativeModules.AccessibilityModule && NativeModules.AccessibilityModule.isServiceEnabled) {
        try {
          const enabled = await NativeModules.AccessibilityModule.isServiceEnabled();
          const result = {
            enabled: enabled,
            method: 'native_accessibility_module',
            platform: 'android'
          };
          
          this.setCachedResult('accessibility', result);
          return result;
        } catch (nativeError) {
          console.log('⚠️ Native accessibility module failed:', nativeError.message);
        }
      }

      // Method 3: Assume not enabled
      console.log('⚠️ All accessibility checks failed, assuming not enabled');
      const result = {
        enabled: false,
        method: 'final_assumption',
        platform: 'android',
        message: 'Accessibility service not enabled'
      };
      
      this.setCachedResult('accessibility', result);
      return result;

    } catch (error) {
      console.error('❌ Error checking accessibility service:', error);
      const result = {
        enabled: false,
        method: 'error',
        error: error.message,
        platform: 'android',
        message: 'Failed to check accessibility service'
      };
      
      this.setCachedResult('accessibility', result);
      return result;
    }
  }

  /**
   * Request accessibility service (opens settings)
   */
  async requestAccessibilityService() {
    if (Platform.OS !== 'android') {
      return { enabled: true, method: 'ios_not_needed' };
    }

    console.log('🔧 Opening accessibility settings...');

    try {
      // Method 1: Try AccessibilityBridge
      try {
        const { default: AccessibilityBridge } = await import('./AccessibilityBridge');
        const result = await AccessibilityBridge.openAccessibilitySettings();
        console.log('♿ AccessibilityBridge settings result:', result);
        
        // Clear cache after opening settings
        this.clearCache();
        
        return result;
      } catch (bridgeError) {
        console.log('⚠️ AccessibilityBridge not available:', bridgeError.message);
      }

      // Method 2: Try IntentLauncher for accessibility settings
      try {
        const { default: IntentLauncher } = await import('expo-intent-launcher');
        const result = await IntentLauncher.startActivityAsync(
          'android.settings.ACCESSIBILITY_SETTINGS',
          { flags: 0x10000000 }
        );
        
        console.log('📱 IntentLauncher accessibility settings result:', result);
        
        // Clear cache after opening settings
        this.clearCache();
        
        return {
          enabled: false,
          method: 'intent_launcher_accessibility',
          platform: 'android',
          user_action_required: true,
          result_code: result.result,
          message: 'Please enable "EasyVoice System Assistant" in accessibility settings'
        };
      } catch (intentError) {
        console.log('⚠️ IntentLauncher accessibility settings failed:', intentError.message);
      }

      // Method 3: Manual instructions
      const result = {
        enabled: false,
        method: 'manual_instructions',
        platform: 'android',
        user_action_required: true,
        message: 'Please manually enable accessibility service:\n\n' +
                 '1. Go to Settings > Accessibility\n' +
                 '2. Find "EasyVoice System Assistant"\n' +
                 '3. Toggle to enable\n\n' +
                 'Then return to the app.'
      };
      
      this.clearCache();
      return result;

    } catch (error) {
      console.error('❌ Error opening accessibility settings:', error);
      
      const result = {
        enabled: false,
        method: 'error',
        error: error.message,
        platform: 'android',
        message: 'Failed to open accessibility settings. Please enable it manually.'
      };
      
      this.clearCache();
      return result;
    }
  }
}

// Export singleton instance
const robustPermissionChecker = new RobustPermissionChecker();

export const checkOverlayPermission = () => robustPermissionChecker.checkOverlayPermission();
export const requestOverlayPermission = () => robustPermissionChecker.requestOverlayPermission();
export const checkAccessibilityService = () => robustPermissionChecker.checkAccessibilityService();
export const requestAccessibilityService = () => robustPermissionChecker.requestAccessibilityService();
export const clearPermissionCache = () => robustPermissionChecker.clearCache();

export default robustPermissionChecker;
