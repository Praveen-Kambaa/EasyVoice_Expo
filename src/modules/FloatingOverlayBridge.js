import { NativeModules, Platform } from 'react-native';

const { FloatingOverlayModule } = NativeModules;

/**
 * Production-ready JavaScript bridge for Floating Overlay Service
 * Provides React Native interface to control the floating voice assistant
 */
class FloatingOverlayBridge {
  /**
   * Check if overlay permission is granted
   */
  static async checkOverlayPermission() {
    if (!this.isAvailable()) {
      return { granted: false, message: 'Floating overlay not available on this platform' };
    }
    
    try {
      return await FloatingOverlayModule.checkOverlayPermission();
    } catch (error) {
      console.error('Error checking overlay permission:', error);
      return { granted: false, message: error.message };
    }
  }

  /**
   * Request overlay permission
   */
  static async requestOverlayPermission() {
    if (!this.isAvailable()) {
      return { user_action_required: false, message: 'Floating overlay not available on this platform' };
    }
    
    try {
      return await FloatingOverlayModule.requestOverlayPermission();
    } catch (error) {
      console.error('Error requesting overlay permission:', error);
      return { user_action_required: false, message: error.message };
    }
  }

  /**
   * Check if accessibility service is enabled
   */
  static async checkAccessibilityService() {
    if (!this.isAvailable()) {
      return { enabled: false, message: 'Accessibility service not available on this platform' };
    }
    
    try {
      return await FloatingOverlayModule.checkAccessibilityService();
    } catch (error) {
      console.error('Error checking accessibility service:', error);
      return { enabled: false, message: error.message };
    }
  }

  /**
   * Open accessibility settings
   */
  static async openAccessibilitySettings() {
    if (!this.isAvailable()) {
      return false;
    }
    
    try {
      return await FloatingOverlayModule.openAccessibilitySettings();
    } catch (error) {
      console.error('Error opening accessibility settings:', error);
      return false;
    }
  }

  /**
   * Start floating overlay service
   */
  static async startFloatingOverlay() {
    if (!this.isAvailable()) {
      throw new Error('Floating overlay not available on this platform');
    }
    
    try {
      return await FloatingOverlayModule.startFloatingOverlay();
    } catch (error) {
      console.error('Error starting floating overlay:', error);
      throw error;
    }
  }

  /**
   * Stop floating overlay service
   */
  static async stopFloatingOverlay() {
    if (!this.isAvailable()) {
      return false;
    }
    
    try {
      return await FloatingOverlayModule.stopFloatingOverlay();
    } catch (error) {
      console.error('Error stopping floating overlay:', error);
      return false;
    }
  }

  /**
   * Get overall permission status
   */
  static async getPermissionStatus() {
    if (!this.isAvailable()) {
      return {
        status: 'Floating overlay not available on this platform',
        all_granted: false,
        overlay_permission: false,
        accessibility_service: false,
      };
    }
    
    try {
      return await FloatingOverlayModule.getPermissionStatus();
    } catch (error) {
      console.error('Error getting permission status:', error);
      return {
        status: error.message,
        all_granted: false,
        overlay_permission: false,
        accessibility_service: false,
      };
    }
  }

  /**
   * Check if the module is available
   */
  static isAvailable() {
    return Platform.OS === 'android' && FloatingOverlayModule;
  }

  /**
   * Get platform-specific status message
   */
  static getPlatformMessage() {
    if (Platform.OS !== 'android') {
      return 'Floating overlay is only available on Android';
    }
    
    if (!FloatingOverlayModule) {
      return 'Floating overlay module not available';
    }
    
    return 'Floating overlay available';
  }
}

export default FloatingOverlayBridge;
