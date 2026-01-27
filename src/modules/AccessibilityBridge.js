import { NativeModules, Platform } from 'react-native';

const { AccessibilityModule } = NativeModules;

/**
 * JavaScript bridge for Accessibility Service
 */
class AccessibilityBridge {
  /**
   * Check if accessibility service is enabled
   */
  static async checkAccessibilityService() {
    if (!this.isAvailable()) {
      return { enabled: false, message: 'Accessibility service not available on this platform' };
    }
    
    try {
      return await AccessibilityModule.checkAccessibilityService();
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
      return await AccessibilityModule.openAccessibilitySettings();
    } catch (error) {
      console.error('Error opening accessibility settings:', error);
      return false;
    }
  }

  /**
   * Paste text using accessibility service
   */
  static async pasteText(text) {
    if (!this.isAvailable()) {
      return false;
    }
    
    try {
      return await AccessibilityModule.pasteText(text);
    } catch (error) {
      console.error('Error pasting text:', error);
      return false;
    }
  }

  /**
   * Check if the module is available
   */
  static isAvailable() {
    return Platform.OS === 'android' && AccessibilityModule;
  }

  /**
   * Get platform-specific status message
   */
  static getPlatformMessage() {
    if (Platform.OS !== 'android') {
      return 'Accessibility service is only available on Android';
    }
    
    if (!AccessibilityModule) {
      return 'Accessibility module not available';
    }
    
    return 'Accessibility service available';
  }
}

export default AccessibilityBridge;
