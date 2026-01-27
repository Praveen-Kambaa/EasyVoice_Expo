import { AppState, Dimensions } from 'react-native';
import { checkFixedOverlayPermission, requestFixedOverlayPermission } from '../modules/FixedOverlayPermissionChecker';

const { width, height } = Dimensions.get('window');

/**
 * Production-grade Overlay Service
 * Truecaller-style floating assistant implementation
 */
class OverlayService {
  constructor() {
    this.isOverlayActive = false;
    this.listeners = [];
    this.fabPosition = { x: 50, y: 100 };
    this.fabSize = 60; // FAB size in pixels
    this.overlayWindow = null;
    this.appStateSubscription = null;
    this.isInitialized = false;
    this.permissionCache = null;
    this.lastPermissionCheck = 0;
    this.PERMISSION_CHECK_INTERVAL = 10000; // 10 seconds
    
    // Performance optimization: Debounce rapid state changes
    this.stateChangeTimeout = null;
    this.STATE_CHANGE_DEBOUNCE = 300; // 300ms
    
    // Truecaller-style configuration
    this.overlayConfig = {
      initialPosition: { x: width - 100, y: height / 2 },
      dragThreshold: 10,
      snapToEdge: true,
      autoHideDelay: 5000, // 5 seconds
      showOnAppFocus: true,
      hideOnAppBackground: false
    };
    
    this.initialize();
  }

  /**
   * Initialize overlay service with permission check
   */
  async initialize() {
    try {
      console.log('🚀 Initializing OverlayService...');
      
      // Check overlay permission first
      const permissionResult = await this.checkOverlayPermission();
      
      if (!permissionResult.granted) {
        console.log('⚠️ Overlay permission not granted, showing onboarding...');
        await this.showPermissionOnboarding();
      } else {
        console.log('✅ Overlay permission granted, initializing service...');
        this.setupAppStateMonitoring();
        this.isInitialized = true;
        this.notifyListeners('serviceInitialized', { permissionGranted: true });
      }
      
    } catch (error) {
      console.error('❌ OverlayService initialization failed:', error);
      this.notifyListeners('initializationError', { error: error.message });
    }
  }

  /**
   * Check overlay permission with caching
   */
  async checkOverlayPermission() {
    const now = Date.now();
    
    // Use cached result if within interval
    if (this.permissionCache && (now - this.lastPermissionCheck) < this.PERMISSION_CHECK_INTERVAL) {
      console.log('📋 Using cached overlay permission result');
      return this.permissionCache;
    }

    try {
      const result = await checkFixedOverlayPermission();
      this.permissionCache = result;
      this.lastPermissionCheck = now;
      
      console.log('🔍 Overlay permission check result:', result);
      return result;
      
    } catch (error) {
      console.error('❌ Overlay permission check failed:', error);
      return { granted: false, method: 'error', error: error.message };
    }
  }

  /**
   * Show Truecaller-style permission onboarding
   */
  async showPermissionOnboarding() {
    try {
      console.log('🎭 Showing Truecaller-style permission onboarding...');
      
      const result = await requestFixedOverlayPermission();
      
      if (result.granted) {
        console.log('✅ Permission granted via onboarding');
        this.setupAppStateMonitoring();
        this.isInitialized = true;
        this.notifyListeners('permissionGranted', { method: result.method });
      } else {
        console.log('❌ Permission denied via onboarding');
        this.notifyListeners('permissionDenied', { method: result.method });
      }
      
      return result;
      
    } catch (error) {
      console.error('❌ Permission onboarding failed:', error);
      return { granted: false, method: 'onboarding_error', error: error.message };
    }
  }

  /**
   * Setup app state monitoring for smart overlay behavior
   */
  setupAppStateMonitoring() {
    if (this.appStateSubscription) {
      this.appStateSubscription.remove();
    }

    this.appStateSubscription = AppState.addEventListener('change', (nextAppState) => {
      console.log('📱 App state changed:', nextAppState);
      
      if (nextAppState === 'active') {
        // App came to foreground
        this.handleAppForeground();
      } else if (nextAppState === 'background') {
        // App went to background
        this.handleAppBackground();
      }
    });
  }

  /**
   * Handle app foreground state
   */
  handleAppForeground() {
    if (this.overlayConfig.showOnAppFocus && this.isInitialized) {
      console.log('🎯 Showing overlay on app focus');
      this.showOverlay();
    }
    
    // Refresh permission status
    this.checkOverlayPermission().then(result => {
      if (!result.granted && this.isOverlayActive) {
        console.log('⚠️ Permission revoked, hiding overlay');
        this.hideOverlay();
      }
    });
  }

  /**
   * Handle app background state
   */
  handleAppBackground() {
    if (this.overlayConfig.hideOnAppBackground && this.isOverlayActive) {
      console.log('🔄 Hiding overlay on app background');
      this.hideOverlay();
    }
  }

  /**
   * Show overlay with Truecaller-style animation
   */
  showOverlay(config = {}) {
    if (!this.isInitialized) {
      console.warn('⚠️ OverlayService not initialized');
      return false;
    }

    // Debounce rapid show/hide calls
    if (this.stateChangeTimeout) {
      clearTimeout(this.stateChangeTimeout);
    }

    this.stateChangeTimeout = setTimeout(() => {
      if (this.isOverlayActive) {
        console.log('📱 Overlay already active');
        return;
      }

      try {
        console.log('🎭 Showing overlay with config:', config);
        
        // Merge with default config
        const overlayConfig = { ...this.overlayConfig, ...config };
        
        // Create overlay window (implementation depends on your overlay library)
        this.createOverlayWindow(overlayConfig);
        
        this.isOverlayActive = true;
        this.notifyListeners('overlayShown', { 
          position: this.fabPosition,
          config: overlayConfig
        });
        
        // Auto-hide after delay if specified
        if (overlayConfig.autoHideDelay > 0) {
          setTimeout(() => {
            if (this.isOverlayActive) {
              this.hideOverlay();
            }
          }, overlayConfig.autoHideDelay);
        }
        
      } catch (error) {
        console.error('❌ Failed to show overlay:', error);
        this.notifyListeners('overlayError', { error: error.message });
      }
    }, this.STATE_CHANGE_DEBOUNCE);
  }

  /**
   * Hide overlay with animation
   */
  hideOverlay() {
    if (!this.isOverlayActive) {
      console.log('📱 Overlay already hidden');
      return;
    }

    // Debounce rapid show/hide calls
    if (this.stateChangeTimeout) {
      clearTimeout(this.stateChangeTimeout);
    }

    this.stateChangeTimeout = setTimeout(() => {
      try {
        console.log('🔄 Hiding overlay...');
        
        // Remove overlay window
        this.removeOverlayWindow();
        
        this.isOverlayActive = false;
        this.notifyListeners('overlayHidden', { position: this.fabPosition });
        
      } catch (error) {
        console.error('❌ Failed to hide overlay:', error);
        this.notifyListeners('overlayError', { error: error.message });
      }
    }, this.STATE_CHANGE_DEBOUNCE);
  }

  /**
   * Create overlay window (placeholder for actual implementation)
   */
  createOverlayWindow(config) {
    // This is where you'd integrate with your overlay library
    // Examples: react-native-outside-press, react-native-overlay, or custom implementation
    
    console.log('🏗️ Creating overlay window with config:', config);
    
    // Store overlay reference
    this.overlayWindow = {
      id: Date.now(),
      position: config.initialPosition,
      size: this.fabSize,
      visible: true
    };
  }

  /**
   * Remove overlay window
   */
  removeOverlayWindow() {
    if (this.overlayWindow) {
      console.log('🗑️ Removing overlay window');
      this.overlayWindow = null;
    }
  }

  /**
   * Update FAB position with smooth animation
   */
  updatePosition(x, y, animate = true) {
    const newPosition = { x, y };
    
    // Apply edge snapping if enabled
    if (this.overlayConfig.snapToEdge) {
      const edgeMargin = 20;
      
      if (x < edgeMargin) newPosition.x = edgeMargin;
      if (x > width - this.fabSize - edgeMargin) {
        newPosition.x = width - this.fabSize - edgeMargin;
      }
      if (y < edgeMargin) newPosition.y = edgeMargin;
      if (y > height - this.fabSize - edgeMargin) {
        newPosition.y = height - this.fabSize - edgeMargin;
      }
    }
    
    this.fabPosition = newPosition;
    
    if (this.overlayWindow) {
      this.overlayWindow.position = newPosition;
    }
    
    this.notifyListeners('positionUpdated', { 
      position: this.fabPosition,
      animate 
    });
  }

  /**
   * Handle FAB drag gesture
   */
  handleFABDrag(gestureState) {
    const { dx, dy } = gestureState;
    const newX = this.fabPosition.x + dx;
    const newY = this.fabPosition.y + dy;
    
    this.updatePosition(newX, newY, false);
  }

  /**
   * Handle FAB press
   */
  handleFABPress() {
    console.log('🎯 FAB pressed');
    this.notifyListeners('fabClick', { position: this.fabPosition });
  }

  /**
   * Add event listener
   */
  addEventListener(event, callback) {
    if (!this.listeners[event]) {
      this.listeners[event] = [];
    }
    this.listeners[event].push(callback);
  }

  /**
   * Remove event listener
   */
  removeEventListener(event, callback) {
    if (this.listeners[event]) {
      this.listeners[event] = this.listeners[event].filter(cb => cb !== callback);
    }
  }

  /**
   * Notify all listeners
   */
  notifyListeners(event, data) {
    if (this.listeners[event]) {
      this.listeners[event].forEach(callback => {
        try {
          callback(event, data);
        } catch (error) {
          console.error(`❌ Error in overlay listener for ${event}:`, error);
        }
      });
    }
  }

  /**
   * Get current overlay state
   */
  getState() {
    return {
      isActive: this.isOverlayActive,
      position: this.fabPosition,
      isInitialized: this.isInitialized,
      permissionCache: this.permissionCache,
      config: this.overlayConfig
    };
  }

  /**
   * Cleanup resources
   */
  cleanup() {
    console.log('🧹 Cleaning up OverlayService...');
    
    if (this.stateChangeTimeout) {
      clearTimeout(this.stateChangeTimeout);
    }
    
    if (this.appStateSubscription) {
      this.appStateSubscription.remove();
      this.appStateSubscription = null;
    }
    
    this.hideOverlay();
    this.listeners = {};
    this.isInitialized = false;
  }
}

// Export singleton instance
const overlayService = new OverlayService();

export default overlayService;
