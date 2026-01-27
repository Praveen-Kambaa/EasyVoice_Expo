import { NativeModules, Platform } from 'react-native';

const { VoiceTextAccessibilityModule } = NativeModules;

/**
 * JavaScript bridge for VoiceTextAccessibilityService
 */
class VoiceTextAccessibilityBridge {
  /**
   * Check if VoiceTextAccessibilityService is enabled
   */
  static async isServiceEnabled() {
    if (!this.isAvailable()) {
      return { enabled: false, message: 'Voice Text Accessibility not available on this platform' };
    }
    
    try {
      return await VoiceTextAccessibilityModule.isServiceEnabled();
    } catch (error) {
      console.error('Error checking Voice Text Accessibility service:', error);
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
      return await VoiceTextAccessibilityModule.openAccessibilitySettings();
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
      return await VoiceTextAccessibilityModule.sendTextToService(text);
    } catch (error) {
      console.error('Error sending text to accessibility service:', error);
      return false;
    }
  }

  /**
   * Check if the module is available
   */
  static isAvailable() {
    return Platform.OS === 'android' && VoiceTextAccessibilityModule;
  }

  /**
   * Get platform-specific status message
   */
  static getPlatformMessage() {
    if (Platform.OS !== 'android') {
      return 'Voice Text Accessibility is only available on Android';
    }
    
    if (!VoiceTextAccessibilityModule) {
      return 'Voice Text Accessibility module not available';
    }
    
    return 'Voice Text Accessibility service available';
  }

  /**
   * Get accessibility instructions for user
   */
  static getAccessibilityInstructions() {
    return [
      '1. Go to Settings > Accessibility',
      '2. Find "EasyVoice Voice Text" in the list',
      '3. Toggle the switch to enable it',
      '4. Grant all requested permissions',
      '5. Return to the app to use voice-to-text'
    ];
  }
}

export default VoiceTextAccessibilityBridge;
