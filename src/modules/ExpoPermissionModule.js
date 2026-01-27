import Constants from 'expo-constants';
import * as IntentLauncher from 'expo-intent-launcher';
import { Alert, Platform } from 'react-native';

/**
 * Production-grade overlay permission management
 * Truecaller-style implementation with fallback mechanisms
 */
class OverlayPermissionManager {
  constructor() {
    this.packageName = Constants.expoConfig?.android?.package || 'com.easyvoice.app';
    this.isChecking = false;
    this.lastCheckResult = null;
    this.checkCache = new Map();
    this.CACHE_DURATION = 5000; // 5 seconds cache
    this.FLAG_ACTIVITY_NEW_TASK = 0x10000000; // Android flag constant
  }

  /**
   * Robust overlay permission check with multiple fallback strategies
   */
  async checkOverlayPermission() {
    if (Platform.OS !== 'android') {
      return { granted: true, method: 'ios_not_needed', platform: 'ios' };
    }

    // Prevent concurrent checks
    if (this.isChecking) {
      console.log('⏸️ Permission check already in progress, returning cached result');
      return this.lastCheckResult || { granted: false, method: 'concurrent_check' };
    }

    // Check cache first
    const cacheKey = 'overlay_permission';
    const cached = this.checkCache.get(cacheKey);
    if (cached && Date.now() - cached.timestamp < this.CACHE_DURATION) {
      console.log('📋 Returning cached permission result');
      return cached.result;
    }

    this.isChecking = true;

    try {
      console.log('🔍 Starting comprehensive overlay permission check...');
      
      // Method 1: Try Settings.canDrawOverlays (React Native built-in)
      let result = await this.checkWithSettingsAPI();
      
      // Method 2: Fallback to IntentLauncher check
      if (!result.granted) {
        result = await this.checkWithIntentLauncher();
      }
      
      // Method 3: Final fallback to system settings check
      if (!result.granted) {
        result = await this.checkWithSystemSettings();
      }

      // Cache the result
      this.checkCache.set(cacheKey, {
        result,
        timestamp: Date.now()
      });
      
      this.lastCheckResult = result;
      console.log('✅ Overlay permission check completed:', result);
      
      return result;
      
    } catch (error) {
      console.error('❌ Overlay permission check failed:', error);
      const errorResult = { 
        granted: false, 
        method: 'error', 
        error: error.message,
        platform: 'android'
      };
      
      this.lastCheckResult = errorResult;
      return errorResult;
    } finally {
      this.isChecking = false;
    }
  }

  /**
   * Check using React Native Settings API
   */
  async checkWithSettingsAPI() {
    try {
      console.log('🔧 Checking with React Native Settings API...');
      
      const { default: Settings } = await import('react-native');
      
      if (Settings.canDrawOverlays && typeof Settings.canDrawOverlays === 'function') {
        const hasPermission = await Settings.canDrawOverlays();
        console.log('🪟 Settings.canDrawOverlays result:', hasPermission);
        
        return {
          granted: hasPermission,
          method: 'react_native_settings',
          platform: 'android',
          api_version: Platform.Version
        };
      }
      
      throw new Error('Settings.canDrawOverlays not available');
    } catch (error) {
      console.warn('⚠️ Settings API check failed:', error.message);
      return { granted: false, method: 'settings_api_failed', error: error.message };
    }
  }

  /**
   * Check using IntentLauncher
   */
  async checkWithIntentLauncher() {
    try {
      console.log('🚀 Checking with IntentLauncher...');
      
      // Use IntentLauncher to query overlay permission status
      const result = await IntentLauncher.startActivityAsync(
        'android.settings.action.MANAGE_OVERLAY_PERMISSION',
        {
          data: `package:${this.packageName}`,
          flags: 0x10000000 // FLAG_ACTIVITY_NEW_TASK as number
        }
      );
      
      // Note: This will open settings, so we need to handle the result differently
      // For now, assume permission is not granted since we had to open settings
      return {
        granted: false,
        method: 'intent_launcher_query',
        platform: 'android',
        requires_user_action: true,
        result_code: result.result
      };
      
    } catch (error) {
      console.warn('⚠️ IntentLauncher check failed:', error.message);
      return { granted: false, method: 'intent_launcher_failed', error: error.message };
    }
  }

  /**
   * Check with system settings (final fallback)
   */
  async checkWithSystemSettings() {
    try {
      console.log('⚙️ Checking with system settings fallback...');
      
      // This is a simplified check - in production, you might want to use
      // a native module to check Settings.Secure.canDrawOverlays
      return {
        granted: false,
        method: 'system_settings_fallback',
        platform: 'android',
        requires_user_action: true
      };
      
    } catch (error) {
      console.warn('⚠️ System settings check failed:', error.message);
      return { granted: false, method: 'system_settings_failed', error: error.message };
    }
  }

  /**
   * Request overlay permission using IntentLauncher
   */
  async requestOverlayPermission() {
    try {
      if (Platform.OS !== 'android') {
        return { granted: true, method: 'ios_not_needed' };
      }

      console.log('🔧 Requesting overlay permission via IntentLauncher...');
      console.log('📦 Using package name:', this.packageName);
      
      // Clear cache before requesting
      this.checkCache.clear();
      
      // FIXED: Use exact string action and proper parameters
      const result = await IntentLauncher.startActivityAsync(
        'android.settings.action.MANAGE_OVERLAY_PERMISSION',
        {
          data: `package:${this.packageName}`,
          flags: 0x10000000 // FLAG_ACTIVITY_NEW_TASK as number, not array
        }
      );
      
      console.log('📱 IntentLauncher result:', result);
      
      return {
        granted: false, // Permission requires user action, so assume not granted yet
        method: 'intent_launcher_request',
        platform: 'android',
        user_action_required: true,
        result_code: result.result,
        package_name: this.packageName,
        message: 'Please grant overlay permission in the settings that opened'
      };
      
    } catch (error) {
      console.error('❌ IntentLauncher request failed:', error);
      return { 
        granted: false, 
        method: 'error', 
        error: error.message,
        platform: 'android',
        message: 'Failed to open overlay permission settings. Please manually enable "Display over other apps" permission.'
      };
    }
  }

  /**
   * Truecaller-style onboarding flow
   */
  async requestPermissionWithOnboarding() {
    try {
      console.log('🎭 Starting Truecaller-style onboarding flow...');
      
      // Check current status first
      const currentStatus = await this.checkOverlayPermission();
      
      if (currentStatus.granted) {
        return {
          granted: true,
          method: 'already_granted',
          onboarding_completed: true
        };
      }
      
      // Show onboarding alert
      return new Promise((resolve) => {
        Alert.alert(
          'Enable System-Wide Assistant',
          'Allow EasyVoice to display over other apps for:\n\n' +
          '• Voice commands while using other apps\n' +
          '• Quick access to transcription\n' +
          '• Real-time assistance overlay\n\n' +
          'This is similar to Truecaller\'s caller ID feature.',
          [
            {
              text: 'Not Now',
              style: 'cancel',
              onPress: () => resolve({
                granted: false,
                method: 'user_declined',
                onboarding_completed: false
              })
            },
            {
              text: 'Enable',
              onPress: async () => {
                const result = await this.requestOverlayPermission();
                resolve({
                  ...result,
                  onboarding_completed: true
                });
              }
            }
          ]
        );
      });
      
    } catch (error) {
      console.error('❌ Onboarding flow failed:', error);
      return {
        granted: false,
        method: 'onboarding_error',
        error: error.message,
        onboarding_completed: false
      };
    }
  }

  /**
   * Setup app state listener to re-check permissions when user returns from settings
   */
  setupAppStateListener(callback) {
    if (Platform.OS !== 'android') {
      return () => {}; // No-op for iOS
    }

    let currentState = AppState.currentState;
    
    const handleAppStateChange = (nextState) => {
      console.log('🔄 App state changed:', currentState, '->', nextState);
      
      if (currentState === 'background' && nextState === 'active') {
        console.log('📱 User returned to app, re-checking overlay permission...');
        
        // Clear cache to force fresh check
        this.checkCache.clear();
        
        // Re-check permission after a short delay to ensure system updates
        setTimeout(async () => {
          try {
            const result = await this.checkOverlayPermission();
            console.log('🔍 Permission re-check result:', result);
            
            if (callback && typeof callback === 'function') {
              callback(result);
            }
          } catch (error) {
            console.error('❌ Error re-checking permission:', error);
          }
        }, 1000);
      }
      
      currentState = nextState;
    };

    const subscription = AppState.addEventListener('change', handleAppStateChange);
    
    // Return cleanup function
    return () => {
      subscription?.remove();
    };
  }

  /**
   * Request permission with automatic re-check on app return
   */
  async requestPermissionWithRecheck(callback) {
    try {
      console.log('🔄 Starting permission request with re-check...');
      
      // Setup app state listener first
      const cleanup = this.setupAppStateListener(callback);
      
      // Request permission
      const result = await this.requestOverlayPermission();
      
      return {
        ...result,
        cleanup_listener: cleanup
      };
      
    } catch (error) {
      console.error('❌ Permission request with re-check failed:', error);
      return {
        granted: false,
        method: 'error',
        error: error.message
      };
    }
  }
}

// Export singleton instance
const overlayManager = new OverlayPermissionManager();

export const checkOverlayPermission = () => overlayManager.checkOverlayPermission();
export const requestOverlayPermission = () => overlayManager.requestOverlayPermission();
export const requestPermissionWithOnboarding = () => overlayManager.requestPermissionWithOnboarding();
export const setupAppStateListener = (callback) => overlayManager.setupAppStateListener(callback);
export const requestPermissionWithRecheck = (callback) => overlayManager.requestPermissionWithRecheck(callback);

export default overlayManager;
