import AsyncStorage from '@react-native-async-storage/async-storage';
import { Alert, AppState, Linking, Platform } from 'react-native';
import { checkOverlayPermission } from '../services/SimpleOverlayPermission';
import NativeTextInjection from './NativeTextInjection';

class AccessibilityService {
  constructor() {
    this.isEnabled = false;
    this.listeners = [];
    this.overlayPermissionCache = null;
    this.lastPermissionCheck = 0;
    this.PERMISSION_CHECK_INTERVAL = 5000; // 5 seconds
    this.appStateSubscription = null;
    this.onAppStateChange = this.handleAppStateChange.bind(this);
    
    // Debouncing for permission checks
    this.debounceTimeout = null;
    this.DEBOUNCE_DELAY = 1000; // 1 second debounce
    this.isCheckingPermissions = false; // Prevent infinite loops
    this.permissionCleanupListener = null; // Cleanup function for permission re-check listener
  }

  // Debounced permission check to prevent infinite loops
  async debouncedPermissionCheck() {
    if (this.isCheckingPermissions) {
      console.log('⏸️ Permission check already in progress, skipping...');
      return this.overlayPermissionCache || false;
    }

    // Clear existing timeout
    if (this.debounceTimeout) {
      clearTimeout(this.debounceTimeout);
    }

    // Set new timeout
    return new Promise((resolve) => {
      this.debounceTimeout = setTimeout(async () => {
        this.isCheckingPermissions = true;
        try {
          const result = await this.performNativePermissionCheck();
          resolve(result);
        } catch (error) {
          console.error('❌ Debounced permission check failed:', error);
          resolve(false);
        } finally {
          this.isCheckingPermissions = false;
        }
      }, this.DEBOUNCE_DELAY);
    });
  }

  // Native permission check using SimpleOverlayPermission
  async performNativePermissionCheck() {
    if (Platform.OS !== 'android') {
      console.warn('⚠️ Not on Android, permission not needed');
      return true;
    }

    try {
      console.log('🔍 Using SimpleOverlayPermission for overlay permission check...');
      
      const result = await checkOverlayPermission();
      console.log('📱 SimpleOverlayPermission result:', result);
      
      const hasPermission = result.granted || false;
      
      // Update cache
      this.overlayPermissionCache = hasPermission;
      this.lastPermissionCheck = Date.now();
      
      // Notify listeners
      this.listeners.forEach(listener => {
        listener('permissionChanged', {
          overlay: hasPermission,
          accessibility: this.isEnabled,
          timestamp: Date.now(),
          source: 'expo_permission_module',
          method: result.method,
          error: result.error
        });
      });
      
      return hasPermission;
    } catch (error) {
      console.error('❌ SimpleOverlayPermission check failed:', error);
      return false;
    }
  }

  // Initialize AppState monitoring
  initializeAppStateMonitoring() {
    if (Platform.OS === 'android') {
      this.appStateSubscription = AppState.addEventListener('change', this.onAppStateChange);
      console.log('📱 AppState monitoring initialized for permission sync');
    }
  }

  // Handle app state changes to sync permissions
  handleAppStateChange(nextAppState) {
    console.log('🔄 AppState changed to:', nextAppState);
    
    if (nextAppState === 'active') {
      // App returned to foreground, refresh permission status with debouncing
      console.log('🔄 App returned to foreground, refreshing permissions with debouncing...');
      this.debouncedPermissionCheck();
    }
  }

  // Refresh permission status without caching - more aggressive checking
  async refreshPermissionStatus() {
    try {
      console.log('🔄 Performing aggressive fresh permission check...');
      
      // Clear cache to force fresh check
      this.overlayPermissionCache = null;
      this.lastPermissionCheck = 0;
      
      // Check overlay permission immediately with multiple methods
      let overlayPermission = false;
      
      // Method 1: Try Settings.canDrawOverlays
      try {
        const { default: Settings } = await import('react-native');
        if (Settings.canDrawOverlays && typeof Settings.canDrawOverlays === 'function') {
          overlayPermission = await Settings.canDrawOverlays();
          console.log('🪟 Settings.canDrawOverlays check:', overlayPermission);
        }
      } catch (settingsError) {
        console.warn('⚠️ Settings.canDrawOverlays failed:', settingsError);
      }
      
      // Method 2: Try native module if available
      if (NativeTextInjection.isAvailable()) {
        try {
          const nativeResult = await NativeTextInjection.checkOverlayPermission();
          console.log('📱 Native module check:', nativeResult);
          
          // Use native result if it's true and Settings was false
          if (nativeResult && !overlayPermission) {
            console.log('🔄 Native module detected permission that Settings missed');
            overlayPermission = nativeResult;
          }
        } catch (nativeError) {
          console.warn('⚠️ Native module check failed:', nativeError);
        }
      }
      
      // Method 3: Check saved state as last resort
      if (!overlayPermission) {
        const savedState = await this.loadServiceState();
        if (savedState && savedState.overlayGranted) {
          console.log('💾 Using saved overlay permission state');
          overlayPermission = true;
        }
      }
      
      console.log('🪟 Final overlay permission result:', overlayPermission);
      
      // Notify listeners about permission change
      this.listeners.forEach(listener => {
        listener('permissionChanged', {
          overlay: overlayPermission,
          accessibility: this.isEnabled,
          timestamp: Date.now(),
          source: 'refresh'
        });
      });
      
      return overlayPermission;
    } catch (error) {
      console.error('❌ Error refreshing permission status:', error);
      return false;
    }
  }

  // Cleanup AppState monitoring
  cleanup() {
    if (this.appStateSubscription) {
      this.appStateSubscription.remove();
      this.appStateSubscription = null;
      console.log('🧹 AppState monitoring cleaned up');
    }
  }

  // Save service state to persistent storage
  async saveServiceState(state) {
    try {
      await AsyncStorage.setItem('globalAssistantState', JSON.stringify(state));
      console.log('Service state saved:', state);
    } catch (error) {
      console.error('Error saving service state:', error);
    }
  }

  // Load service state from persistent storage
  async loadServiceState() {
    try {
      const state = await AsyncStorage.getItem('globalAssistantState');
      if (state) {
        const parsedState = JSON.parse(state);
        console.log('Service state loaded:', parsedState);
        return parsedState;
      }
    } catch (error) {
      console.error('Error loading service state:', error);
    }
    return null;
  }

  // Truecaller-style overlay permission request
  async requestOverlayPermission() {
    try {
      console.log('🎭 Starting Truecaller-style permission request with re-check...');
      
      // Use the new requestPermissionWithRecheck method
      const result = await requestPermissionWithRecheck((permissionResult) => {
        console.log('🔄 Permission re-check callback:', permissionResult);
        
        // Update cache when permission is re-checked
        this.overlayPermissionCache = permissionResult.granted;
        this.lastPermissionCheck = Date.now();
        
        // Notify listeners about permission change
        this.listeners.forEach(listener => {
          listener('permissionChanged', {
            overlay: permissionResult.granted,
            accessibility: this.isEnabled,
            timestamp: Date.now(),
            source: 'app_return_recheck',
            method: permissionResult.method,
            user_action_required: permissionResult.user_action_required
          });
        });
        
        // If permission was granted after returning from settings, initialize overlay
        if (permissionResult.granted) {
          console.log('✅ Permission granted after settings return, initializing overlay...');
          this.initializeOverlay().catch(error => {
            console.error('❌ Failed to initialize overlay after permission grant:', error);
          });
        }
      });
      
      console.log('📱 Permission request result:', result);
      
      // Update cache after initial request
      this.overlayPermissionCache = result.granted;
      this.lastPermissionCheck = Date.now();
      
      // Notify listeners about initial request
      this.listeners.forEach(listener => {
        listener('permissionChanged', {
          overlay: result.granted,
          accessibility: this.isEnabled,
          timestamp: Date.now(),
          source: 'permission_request',
          method: result.method,
          user_action_required: result.user_action_required,
          onboarding_completed: result.onboarding_completed
        });
      });
      
      // Store cleanup function for later use
      if (result.cleanup_listener) {
        this.permissionCleanupListener = result.cleanup_listener;
      }
      
      return result;
    } catch (error) {
      console.error('❌ Permission request failed:', error);
      return { granted: false, method: 'error', error: error.message };
    }
  }

  // Initialize system-wide assistant with Truecaller-style flow
  async initializeSystemAssistant() {
    try {
      console.log('🚀 Initializing System-Wide Assistant...');
      
      // Check overlay permission first
      const permissionResult = await this.performNativePermissionCheck();
      
      if (!permissionResult.granted) {
        console.log('⚠️ Overlay permission required for System-Wide Assistant');
        
        // Show Truecaller-style onboarding
        const onboardingResult = await this.requestOverlayPermission();
        
        if (onboardingResult.granted) {
          console.log('✅ Permission granted, initializing overlay...');
          await this.initializeOverlay();
        } else {
          console.log('❌ Permission denied, System-Wide Assistant unavailable');
          return { success: false, reason: 'permission_denied' };
        }
      } else {
        console.log('✅ Permission already granted, initializing overlay...');
        await this.initializeOverlay();
      }
      
      return { success: true, reason: 'initialized' };
      
    } catch (error) {
      console.error('❌ System-Wide Assistant initialization failed:', error);
      return { success: false, reason: 'initialization_error', error: error.message };
    }
  }

  // Initialize overlay service
  async initializeOverlay() {
    try {
      console.log('🎭 Initializing overlay service...');
      
      // Setup overlay service listeners
      OverlayService.addEventListener('overlayShown', (event, data) => {
        console.log('📱 Overlay shown:', data);
        this.listeners.forEach(listener => {
          listener('overlayShown', data);
        });
      });
      
      OverlayService.addEventListener('overlayHidden', (event, data) => {
        console.log('📱 Overlay hidden:', data);
        this.listeners.forEach(listener => {
          listener('overlayHidden', data);
        });
      });
      
      OverlayService.addEventListener('fabClick', (event, data) => {
        console.log('🎯 FAB clicked:', data);
        this.listeners.forEach(listener => {
          listener('fabClick', data);
        });
      });
      
      // Show initial overlay
      OverlayService.showOverlay({
        autoHideDelay: 0, // Don't auto-hide initially
        showOnAppFocus: true
      });
      
      console.log('✅ Overlay service initialized successfully');
      
    } catch (error) {
      console.error('❌ Overlay service initialization failed:', error);
      throw error;
    }
  }

  // Check if accessibility service is enabled
  async isAccessibilityServiceEnabled() {
    if (Platform.OS !== 'android') {
      return false;
    }
    
    try {
      console.log('🔍 Checking actual Android accessibility service state...');
      
      // Method 1: Try to check using native module if available
      if (NativeTextInjection.isAvailable()) {
        try {
          const nativeResult = await NativeTextInjection.checkAccessibilityService();
          console.log('📱 Native accessibility check result:', nativeResult);
          if (typeof nativeResult === 'boolean') {
            return { enabled: nativeResult, method: 'native_module' };
          }
        } catch (nativeError) {
          console.warn('⚠️ Native accessibility check failed:', nativeError.message);
        }
      }
      
      // Method 2: Try using React Native's built-in accessibility check
      try {
        const { default: AccessibilityInfo } = await import('react-native');
        
        // Use the correct API method
        if (AccessibilityInfo.isReduceMotionEnabled) {
          // Try to get accessibility state
          const isEnabled = await AccessibilityInfo.isReduceMotionEnabled();
          console.log('🔊 AccessibilityInfo.isReduceMotionEnabled result:', isEnabled);
          
          // This is a proxy for accessibility being enabled
          return { enabled: isEnabled, method: 'accessibility_info' };
        } else if (AccessibilityInfo.fetch) {
          // Alternative method
          const accessibilityConfig = await AccessibilityInfo.fetch();
          console.log('🔊 AccessibilityInfo.fetch result:', accessibilityConfig);
          return { enabled: accessibilityConfig.reduceMotionEnabled, method: 'accessibility_info_fetch' };
        } else {
          console.warn('⚠️ No suitable AccessibilityInfo methods available');
        }
      } catch (accessibilityError) {
        console.warn('⚠️ AccessibilityInfo check failed:', accessibilityError.message);
      }
      
      // Method 3: Check saved state as fallback
      const savedState = await this.loadServiceState();
      if (savedState && savedState.accessibilityEnabled !== undefined) {
        console.log('💾 Using saved accessibility state:', savedState.accessibilityEnabled);
        return { enabled: savedState.accessibilityEnabled, method: 'saved_state' };
      }
      
      // Method 4: Default to current internal state as last resort
      console.log('⚠️ Using internal accessibility state as fallback:', this.isEnabled);
      return { enabled: this.isEnabled, method: 'internal_state' };
      
    } catch (error) {
      console.error('❌ Error checking accessibility service:', error);
      return { enabled: false, method: 'error', error: error.message };
    }
  }

  // Request accessibility permission
  async requestAccessibilityPermission() {
    if (Platform.OS !== 'android') {
      return false;
    }

    try {
      Alert.alert(
        'Accessibility Permission Required',
        'To enable global keyboard assistant, please enable accessibility service in settings.',
        [
          {
            text: 'Cancel',
            style: 'cancel',
          },
          {
            text: 'Open Settings',
            onPress: async () => {
              Linking.openSettings();
              // Save that we requested permission
              await this.saveServiceState({
                accessibilityRequested: true,
                timestamp: Date.now()
              });
            },
          },
        ]
      );
      return true;
    } catch (error) {
      console.error('Error requesting accessibility permission:', error);
      return false;
    }
  }

  // Request overlay permission with improved caching
  async requestOverlayPermission() {
    if (Platform.OS !== 'android') {
      return false;
    }

    try {
      // Check if we recently checked permissions to avoid loops
      const now = Date.now();
      if (this.overlayPermissionCache !== null && 
          (now - this.lastPermissionCheck) < this.PERMISSION_CHECK_INTERVAL) {
        console.log('Using cached overlay permission:', this.overlayPermissionCache);
        return this.overlayPermissionCache;
      }

      if (Platform.Version >= 23) {
        // For Android 6.0+, use Settings.canDrawOverlays
        const { default: Settings } = await import('react-native');
        
        // Check if we can draw over other apps
        if (Settings.canDrawOverlays && typeof Settings.canDrawOverlays === 'function') {
          const hasPermission = await Settings.canDrawOverlays();
          this.overlayPermissionCache = hasPermission;
          this.lastPermissionCheck = now;
          
          console.log('Overlay permission check result:', hasPermission);
          
          if (!hasPermission) {
            // Check if we already requested permission recently
            const savedState = await this.loadServiceState();
            const recentlyRequested = savedState && 
              savedState.overlayRequested && 
              (now - savedState.timestamp) < 60000; // 1 minute
            
            if (!recentlyRequested) {
              Alert.alert(
                'Overlay Permission Required',
                'To display floating assistant, please enable display over other apps permission.',
                [
                  {
                    text: 'Cancel',
                    style: 'cancel',
                  },
                  {
                    text: 'Open Settings',
                    onPress: async () => {
                      Linking.openSettings();
                      // Save that we requested permission
                      await this.saveServiceState({
                        overlayRequested: true,
                        timestamp: now
                      });
                    },
                  },
                ]
              );
            } else {
              console.log('Permission recently requested, skipping dialog');
            }
            return false;
          }
          
          // Permission granted, clear request flag
          await this.saveServiceState({
            overlayGranted: true,
            timestamp: now
          });
          
          return true;
        } else {
          // Fallback for older React Native versions
          console.log('Settings.canDrawOverlays not available, using fallback');
          
          const savedState = await this.loadServiceState();
          const recentlyRequested = savedState && 
            savedState.overlayRequested && 
            (now - savedState.timestamp) < 60000;
          
          if (!recentlyRequested) {
            Alert.alert(
              'Overlay Permission Required',
              'To display floating assistant, please manually enable "Display over other apps" permission in your device settings.',
              [
                {
                  text: 'OK',
                  onPress: async () => {
                    Linking.openSettings();
                    await this.saveServiceState({
                      overlayRequested: true,
                      timestamp: now
                    });
                  },
                },
              ]
            );
          }
          return false;
        }
      }
      return true;
    } catch (error) {
      console.error('Error requesting overlay permission:', error);
      // Fallback: Show manual instructions only if not recently shown
      const now = Date.now();
      const savedState = await this.loadServiceState();
      const recentlyRequested = savedState && 
        savedState.overlayRequested && 
        (now - savedState.timestamp) < 60000;
      
      if (!recentlyRequested) {
        Alert.alert(
          'Permission Required',
          'Please manually enable "Display over other apps" permission in your device settings for the floating assistant to work.',
          [
            {
              text: 'OK',
              onPress: async () => {
                Linking.openSettings();
                await this.saveServiceState({
                  overlayRequested: true,
                  timestamp: now
                });
              },
            },
          ]
        );
      }
      return false;
    }
  }

  // Check overlay permission status with native PermissionModule (no caching)
  async checkOverlayPermission() {
    if (Platform.OS !== 'android') {
      return true; // Not needed on iOS
    }

    try {
      console.log('🔍 Checking overlay permission using native PermissionModule...');
      
      // Use debounced check to prevent infinite loops
      if (this.isCheckingPermissions) {
        console.log('⏸️ Permission check already in progress, returning cached result');
        return this.overlayPermissionCache || false;
      }

      // Primary method: Use native PermissionModule
      console.log('📱 Using native PermissionModule for authoritative permission check...');
      return await this.performNativePermissionCheck();
      
    } catch (error) {
      console.error('❌ Error checking overlay permission:', error);
      return false;
    }
  }

  // Global text injection workflow - complete implementation
  async performGlobalTextInjection(transcribedText) {
    try {
      console.log('🎯 Starting global text injection workflow:', transcribedText);
      
      // Step 1: Verify accessibility service is enabled
      if (!this.isEnabled) {
        throw new Error('Accessibility service must be enabled for global text injection');
      }
      
      // Step 2: Find currently focused input field
      const focusedField = await this.findCurrentlyFocusedField();
      if (!focusedField) {
        throw new Error('No focused input field found. Please tap on a text field first.');
      }
      
      console.log('📱 Found focused input field:', focusedField);
      
      // Step 3: Inject text using native accessibility methods
      const injectionResult = await this.injectTextIntoFocusedField(focusedField, transcribedText);
      
      if (injectionResult) {
        console.log('✅ Global text injection successful');
        
        // Notify listeners of successful injection
        this.listeners.forEach(listener => {
          listener('textInjectionComplete', {
            text: transcribedText,
            field: focusedField,
            timestamp: Date.now()
          });
        });
        
        return true;
      } else {
        throw new Error('Text injection failed at native level');
      }
      
    } catch (error) {
      console.error('❌ Global text injection failed:', error);
      
      // Notify listeners of injection failure
      this.listeners.forEach(listener => {
        listener('textInjectionFailed', {
          error: error.message,
          text: transcribedText,
          timestamp: Date.now()
        });
      });
      
      return false;
    }
  }

  // Find currently focused input field using accessibility service
  async findCurrentlyFocusedField() {
    try {
      console.log('🔍 Searching for currently focused input field...');
      
      // Try native module first for accurate results
      if (NativeTextInjection.isAvailable()) {
        const focusedField = await NativeTextInjection.findFocusedInputField();
        if (focusedField) {
          console.log('✅ Found focused field via native module:', focusedField);
          return focusedField;
        }
      }
      
      // Fallback: Use accessibility service to traverse window hierarchy
      const rootNode = await this.getRootInActiveWindow();
      if (!rootNode) {
        console.warn('⚠️ Could not get root window node');
        return null;
      }
      
      // Search for focused, editable input field
      const focusedNode = await this.findFocusedEditableNode(rootNode);
      if (focusedNode) {
        console.log('✅ Found focused editable node:', focusedNode);
        return focusedNode;
      }
      
      console.warn('⚠️ No focused editable field found');
      return null;
      
    } catch (error) {
      console.error('❌ Error finding focused input field:', error);
      return null;
    }
  }

  // Get root node in active window
  async getRootInActiveWindow() {
    try {
      console.log('🪟 Getting root node in active window...');
      
      if (NativeTextInjection.isAvailable()) {
        const rootNode = await NativeTextInjection.getRootInActiveWindow();
        if (rootNode) {
          console.log('✅ Got root node via native module:', rootNode);
          return rootNode;
        }
      }
      
      console.warn('⚠️ Native getRootInActiveWindow not available');
      return null;
      
    } catch (error) {
      console.error('❌ Error getting root in active window:', error);
      return null;
    }
  }

  // Find focused editable node in accessibility tree
  async findFocusedEditableNode(rootNode) {
    try {
      console.log('🔍 Traversing accessibility tree for focused editable node...');
      
      // This would use native AccessibilityService methods:
      // - rootNode.findFocus(AccessibilityNodeInfo.FOCUS_INPUT)
      // - Check node.isFocused() && node.isEditable()
      // - Return the focused editable node
      
      if (NativeTextInjection.isAvailable()) {
        const focusedNode = await NativeTextInjection.findFocusedEditableNode(rootNode);
        if (focusedNode) {
          console.log('✅ Found focused editable node via native module:', focusedNode);
          return focusedNode;
        }
      }
      
      console.warn('⚠️ Native findFocusedEditableNode not available');
      return null;
      
    } catch (error) {
      console.error('❌ Error finding focused editable node:', error);
      return null;
    }
  }

  // Inject text into focused field using ACTION_SET_TEXT
  async injectTextIntoFocusedField(fieldNode, text) {
    try {
      console.log('� Injecting text into focused field:', text);
      
      // Try native module for proper ACTION_SET_TEXT implementation
      if (NativeTextInjection.isAvailable()) {
        const success = await NativeTextInjection.setTextUsingAction(fieldNode, text);
        if (success) {
          console.log('✅ Text injected via native ACTION_SET_TEXT');
          return true;
        }
      }
      
      // Fallback: Use InputConnection.commitText() if available
      const commitTextResult = await this.commitTextViaInputConnection(fieldNode, text);
      if (commitTextResult) {
        console.log('✅ Text injected via InputConnection.commitText');
        return true;
      }
      
      console.warn('⚠️ Both injection methods failed');
      return false;
      
    } catch (error) {
      console.error('❌ Error injecting text into focused field:', error);
      return false;
    }
  }

  // Commit text using InputConnection
  async commitTextViaInputConnection(fieldNode, text) {
    try {
      console.log('⌨️ Attempting InputConnection.commitText...');
      
      // This would use native InputConnection methods:
      // - Get InputConnection from focused view
      // - inputConnection.commitText(text, 1)
      // - Return success status
      
      if (NativeTextInjection.isAvailable()) {
        const success = await NativeTextInjection.commitTextViaInputConnection(fieldNode, text);
        if (success) {
          console.log('✅ Text committed via InputConnection');
          return true;
        }
      }
      
      console.warn('⚠️ Native commitText not available');
      return false;
      
    } catch (error) {
      console.error('❌ Error committing text via InputConnection:', error);
      return false;
    }
  }

  // Find focused input field with native support
  async findFocusedInputField() {
    try {
      console.log('🔍 Searching for focused input field...');
      
      // Try native module first if available
      if (NativeTextInjection.isAvailable()) {
        console.log('📱 Using native module to find focused input field');
        const result = await NativeTextInjection.findFocusedInputField();
        
        if (result) {
          console.log('✅ Native focused field found:', result);
          return result;
        } else {
          console.warn('⚠️ Native findFocusedInputField returned null');
        }
      }
      
      // Fallback implementation
      console.log('⚠️ Using fallback implementation for findFocusedInputField');
      return null;
    } catch (error) {
      console.error('❌ Error finding focused input field:', error);
      return null;
    }
  }

  // Set text using ACTION_SET_TEXT with native support
  async setTextUsingAction(nodeInfo, text) {
    try {
      console.log('📝 Setting text using ACTION_SET_TEXT:', text);
      
      // Try native module first if available
      if (NativeTextInjection.isAvailable()) {
        console.log('📱 Using native module for ACTION_SET_TEXT');
        const result = await NativeTextInjection.setTextUsingAction(nodeInfo, text);
        
        if (result) {
          console.log('✅ Native ACTION_SET_TEXT completed successfully');
          return true;
        } else {
          console.warn('⚠️ Native ACTION_SET_TEXT failed');
        }
      }
      
      // Fallback implementation
      console.log('⚠️ Using fallback implementation for setTextUsingAction');
      return false;
    } catch (error) {
      console.error('❌ Error setting text using action:', error);
      return false;
    }
  }

  // Add event listener
  addListener(callback) {
    this.listeners.push(callback);
  }

  // Remove event listener
  removeListener(callback) {
    this.listeners = this.listeners.filter(listener => listener !== callback);
  }

  // Set service state with persistent storage
  async setEnabled(enabled) {
    this.isEnabled = enabled;
    
    // Save state to persistent storage
    await this.saveServiceState({
      accessibilityEnabled: enabled,
      timestamp: Date.now()
    });
    
    console.log('Accessibility service enabled:', enabled);
    
    // Notify listeners
    this.listeners.forEach(listener => {
      listener('stateChanged', { enabled });
    });
  }

  // Get current state
  getState() {
    return {
      enabled: this.isEnabled,
      platform: Platform.OS,
      overlayPermissionCache: this.overlayPermissionCache,
      lastPermissionCheck: this.lastPermissionCheck,
    };
  }

  // Clear permission cache (useful for testing or manual refresh)
  clearPermissionCache() {
    this.overlayPermissionCache = null;
    this.lastPermissionCheck = 0;
    console.log('Permission cache cleared');
  }

  // Cleanup method to properly remove listeners
  cleanup() {
    console.log('🧹 Cleaning up AccessibilityService...');
    
    // Clear permission re-check listener
    if (this.permissionCleanupListener) {
      this.permissionCleanupListener();
      this.permissionCleanupListener = null;
    }
    
    // Clear app state subscription
    if (this.appStateSubscription) {
      this.appStateSubscription.remove();
      this.appStateSubscription = null;
    }
    
    // Clear debounce timeout
    if (this.debounceTimeout) {
      clearTimeout(this.debounceTimeout);
      this.debounceTimeout = null;
    }
    
    // Clear listeners
    this.listeners = [];
    
    // Clear cache
    this.overlayPermissionCache = null;
    this.lastPermissionCheck = 0;
    
    console.log('✅ AccessibilityService cleanup completed');
  }
}

export default new AccessibilityService();
