import { NativeModules, Platform } from 'react-native';

const { GlobalKeyboard } = NativeModules;

class NativeTextInjection {
  // Check if native module is available
  static isAvailable() {
    return Platform.OS === 'android' && GlobalKeyboard;
  }

  // Inject text using native AccessibilityService
  static async injectText(text) {
    if (!this.isAvailable()) {
      console.warn('Native text injection not available on this platform');
      return false;
    }

    try {
      console.log('🔧 Using native module for text injection:', text);
      const result = await GlobalKeyboard.injectText(text);
      console.log('📱 Native injection result:', result);
      return result;
    } catch (error) {
      console.error('❌ Native text injection failed:', error);
      return false;
    }
  }

  // Check accessibility service status
  static async checkAccessibilityService() {
    if (!this.isAvailable()) {
      return false;
    }

    try {
      const result = await GlobalKeyboard.checkAccessibilityPermission();
      console.log('♿ Native accessibility check:', result);
      return result.enabled || false;
    } catch (error) {
      console.error('❌ Error checking accessibility service:', error);
      return false;
    }
  }

  // Request accessibility permission
  static async requestAccessibilityPermission() {
    if (!this.isAvailable()) {
      return false;
    }

    try {
      await GlobalKeyboard.requestAccessibilityPermission();
      return true;
    } catch (error) {
      console.error('❌ Error requesting accessibility permission:', error);
      return false;
    }
  }

  // Find focused input field
  static async findFocusedInputField() {
    if (!this.isAvailable()) {
      console.warn('Native findFocusedInputField not available');
      return null;
    }

    try {
      console.log('🔍 Using native module to find focused input field');
      const result = await GlobalKeyboard.findFocusedInputField();
      console.log('📱 Native focused field result:', result);
      return result;
    } catch (error) {
      console.error('❌ Error finding focused input field:', error);
      return null;
    }
  }

  // Set text using ACTION_SET_TEXT
  static async setTextUsingAction(nodeInfo, text) {
    if (!this.isAvailable()) {
      return false;
    }

    try {
      console.log('📝 Using native ACTION_SET_TEXT:', text);
      const result = await GlobalKeyboard.setTextUsingAction(nodeInfo, text);
      console.log('📱 Native setText result:', result);
      return result;
    } catch (error) {
      console.error('❌ Error setting text using action:', error);
      return false;
    }
  }

  // Get root in active window
  static async getRootInActiveWindow() {
    if (!this.isAvailable()) {
      return null;
    }

    try {
      console.log('🪟 Using native module to get root in active window');
      const result = await GlobalKeyboard.getRootInActiveWindow();
      console.log('📱 Native root window result:', result);
      return result;
    } catch (error) {
      console.error('❌ Error getting root in active window:', error);
      return null;
    }
  }

  // Check overlay permission
  static async checkOverlayPermission() {
    if (!this.isAvailable()) {
      return Platform.OS !== 'android'; // Not needed on iOS
    }

    try {
      const result = await GlobalKeyboard.checkOverlayPermission();
      console.log('🪟 Native overlay permission check:', result);
      return result.granted || false;
    } catch (error) {
      console.error('❌ Error checking overlay permission:', error);
      return false;
    }
  }

  // Request overlay permission
  static async requestOverlayPermission() {
    if (!this.isAvailable()) {
      return false;
    }

    try {
      await GlobalKeyboard.requestOverlayPermission();
      return true;
    } catch (error) {
      console.error('❌ Error requesting overlay permission:', error);
      return false;
    }
  }

  // Start overlay service
  static async startOverlayService() {
    if (!this.isAvailable()) {
      return false;
    }

    try {
      console.log('🚀 Starting native overlay service');
      await GlobalKeyboard.startOverlayService();
      return true;
    } catch (error) {
      console.error('❌ Error starting overlay service:', error);
      return false;
    }
  }

  // Stop overlay service
  static async stopOverlayService() {
    if (!this.isAvailable()) {
      return false;
    }

    try {
      console.log('🛑 Stopping native overlay service');
      await GlobalKeyboard.stopOverlayService();
      return true;
    } catch (error) {
      console.error('❌ Error stopping overlay service:', error);
      return false;
    }
  }
}

export default NativeTextInjection;
