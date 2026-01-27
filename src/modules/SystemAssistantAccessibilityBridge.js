import { NativeModules, Platform } from 'react-native';

const { SystemAssistantAccessibilityModule } = NativeModules;

/**
 * JavaScript bridge for SystemAssistantAccessibilityService
 */
class SystemAssistantAccessibilityBridge {
  /**
   * Check if SystemAssistantAccessibilityService is enabled
   */
  static async isServiceEnabled() {
    if (!this.isAvailable()) {
      return { enabled: false, message: 'System Assistant Accessibility not available on this platform' };
    }
    
    try {
      return await SystemAssistantAccessibilityModule.isServiceEnabled();
    } catch (error) {
      console.error('Error checking System Assistant Accessibility service:', error);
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
      return await SystemAssistantAccessibilityModule.openAccessibilitySettings();
    } catch (error) {
      console.error('Error opening accessibility settings:', error);
      return false;
    }
  }

  /**
   * Send transcribed text to accessibility service via broadcast
   */
  static async pasteText(text) {
    if (!this.isAvailable()) {
      return false;
    }
    
    try {
      return await SystemAssistantAccessibilityModule.sendTextToService(text);
    } catch (error) {
      console.error('Error sending text to accessibility service:', error);
      return false;
    }
  }

  /**
   * Check if the module is available
   */
  static isAvailable() {
    return Platform.OS === 'android' && SystemAssistantAccessibilityModule;
  }

  /**
   * Get platform-specific status message
   */
  static getPlatformMessage() {
    if (Platform.OS !== 'android') {
      return 'System Assistant Accessibility is only available on Android';
    }
    
    if (!SystemAssistantAccessibilityModule) {
      return 'System Assistant Accessibility module not available';
    }
    
    return 'System Assistant Accessibility service available';
  }

  /**
   * Get accessibility instructions for user
   */
  static getAccessibilityInstructions() {
    return [
      '1. Go to Settings > Accessibility',
      '2. Find "EasyVoice System Assistant" in the list',
      '3. Toggle the switch to enable it',
      '4. Grant all requested permissions',
      '5. Return to the app to use voice-to-text'
    ];
  }
}

export default SystemAssistantAccessibilityBridge;
