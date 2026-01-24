import { Dimensions, Platform } from 'react-native';

const { width, height } = Dimensions.get('window');

class OverlayService {
  constructor() {
    this.isOverlayActive = false;
    this.listeners = [];
    this.fabPosition = { x: 50, y: 100 };
    this.fabSize = 60; // FAB size in pixels
    this.safeAreaInsets = { top: 0, bottom: 0, left: 0, right: 0 };
    this.keyboardHeight = 0;
    this.isDragging = false;
  }

  // Set safe area insets for proper FAB positioning
  setSafeAreaInsets(insets) {
    this.safeAreaInsets = insets;
    console.log(' Safe area insets updated:', insets);
    
    // Adjust FAB position if it's outside safe area
    this.adjustFABPositionToSafeArea();
  }

  // Adjust FAB position to stay within safe area boundaries
  adjustFABPositionToSafeArea() {
    const maxX = width - this.fabSize - this.safeAreaInsets.right - 20; // 20px padding
    const maxY = height - this.fabSize - this.safeAreaInsets.bottom - this.keyboardHeight - 20;
    const minX = this.safeAreaInsets.left + 20;
    const minY = this.safeAreaInsets.top + 100; // Leave space for header

    // Adjust X position
    if (this.fabPosition.x < minX) {
      this.fabPosition.x = minX;
    } else if (this.fabPosition.x > maxX) {
      this.fabPosition.x = maxX;
    }

    // Adjust Y position
    if (this.fabPosition.y < minY) {
      this.fabPosition.y = minY;
    } else if (this.fabPosition.y > maxY) {
      this.fabPosition.y = maxY;
    }

    console.log(' FAB position adjusted to safe area:', this.fabPosition);
    
    // Notify listeners about position change
    this.listeners.forEach(listener => {
      listener('positionChanged', { position: this.fabPosition });
    });
  }

  // Update keyboard height for FAB positioning
  setKeyboardHeight(keyboardHeight) {
    this.keyboardHeight = keyboardHeight;
    console.log(' Keyboard height updated:', keyboardHeight);
    
    // Adjust FAB position when keyboard appears/disappears
    this.adjustFABPositionToSafeArea();
  }

  // Initialize overlay service
  async initialize() {
    if (Platform.OS !== 'android') {
      return false;
    }

    try {
      // Initialize overlay window
      console.log('Initializing overlay service...');
      return true;
    } catch (error) {
      console.error('Error initializing overlay service:', error);
      return false;
    }
  }

  // Show floating action button
  async showFAB() {
    if (!this.isOverlayActive) {
      try {
        this.isOverlayActive = true;
        console.log('Showing floating action button');
        
        // Emit event to native module
        this.listeners.forEach(listener => {
          listener('showFAB', {
            position: this.fabPosition,
          });
        });
        
        return true;
      } catch (error) {
        console.error('Error showing FAB:', error);
        return false;
      }
    }
    return false;
  }

  // Hide floating action button
  async hideFAB() {
    if (this.isOverlayActive) {
      try {
        this.isOverlayActive = false;
        console.log('Hiding floating action button');
        
        // Emit event to native module
        this.listeners.forEach(listener => {
          listener('hideFAB', {});
        });
        
        return true;
      } catch (error) {
        console.error('Error hiding FAB:', error);
        return false;
      }
    }
    return false;
  }

  // Update FAB position
  updateFABPosition(x, y) {
    const { width, height } = Dimensions.get('window');
    
    // Keep FAB within screen bounds
    this.fabPosition.x = Math.max(0, Math.min(x, width - 60));
    this.fabPosition.y = Math.max(0, Math.min(y, height - 60));
    
    // Emit position update
    this.listeners.forEach(listener => {
      listener('updateFABPosition', {
        position: this.fabPosition,
      });
    });
  }

  // Handle FAB click
  async onFABClick() {
    console.log('FAB clicked - starting voice recognition');
    
    // Emit click event
    this.listeners.forEach(listener => {
      listener('fabClick', {});
    });
  }

  // Show keyboard detection
  async onKeyboardShow() {
    if (this.isOverlayActive) {
      console.log('Keyboard shown - showing FAB');
      await this.showFAB();
    }
  }

  // Hide keyboard detection
  async onKeyboardHide() {
    console.log('Keyboard hidden - hiding FAB');
    await this.hideFAB();
  }

  // Add event listener
  addListener(callback) {
    this.listeners.push(callback);
  }

  // Remove event listener
  removeListener(callback) {
    this.listeners = this.listeners.filter(listener => listener !== callback);
  }

  // Get current state
  getState() {
    return {
      isActive: this.isOverlayActive,
      position: this.fabPosition,
      platform: Platform.OS,
    };
  }

  // Destroy overlay
  async destroy() {
    try {
      await this.hideFAB();
      console.log('Overlay service destroyed');
      return true;
    } catch (error) {
      console.error('Error destroying overlay service:', error);
      return false;
    }
  }
}

export default new OverlayService();
