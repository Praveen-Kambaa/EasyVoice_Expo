import { useCallback, useEffect, useState } from 'react';
import { Alert, Platform } from 'react-native';
import { permissionBridge } from '../services/PermissionBridge';

interface PermissionState {
  overlay: {
    granted: boolean;
    loading: boolean;
    error: string | null;
  };
  accessibility: {
    enabled: boolean;
    loading: boolean;
    error: string | null;
  };
}

interface UsePermissionsOptions {
  autoRequest?: boolean;
  checkOnAppStateChange?: boolean;
}

export const usePermissions = ({
  autoRequest = false,
  checkOnAppStateChange = true
}: UsePermissionsOptions = {}) => {
  const [state, setState] = useState<PermissionState>({
    overlay: {
      granted: false,
      loading: true,
      error: null
    },
    accessibility: {
      enabled: false,
      loading: true,
      error: null
    }
  });

  const checkOverlayPermission = useCallback(async (force = false) => {
    if (Platform.OS !== 'android') {
      setState(prev => ({
        ...prev,
        overlay: { granted: true, loading: false, error: null }
      }));
      return { granted: true, method: 'not_android' };
    }

    try {
      setState(prev => ({
        ...prev,
        overlay: { ...prev.overlay, loading: true, error: null }
      }));

      const result = await permissionBridge.checkOverlayPermission();
      
      setState(prev => ({
        ...prev,
        overlay: {
          granted: result.granted,
          loading: false,
          error: null
        }
      }));

      return result;
    } catch (error) {
      const errorMessage = (error as Error).message;
      setState(prev => ({
        ...prev,
        overlay: {
          granted: false,
          loading: false,
          error: errorMessage
        }
      }));
      return { granted: false, error: errorMessage };
    }
  }, []);

  const requestOverlayPermission = useCallback(async () => {
    if (Platform.OS !== 'android') {
      return { granted: true, method: 'not_android' };
    }

    try {
      setState(prev => ({
        ...prev,
        overlay: { ...prev.overlay, loading: true, error: null }
      }));

      const result = await permissionBridge.requestOverlayPermission();
      
      setState(prev => ({
        ...prev,
        overlay: {
          granted: result.granted,
          loading: false,
          error: null
        }
      }));

      return result;
    } catch (error) {
      const errorMessage = (error as Error).message;
      setState(prev => ({
        ...prev,
        overlay: {
          granted: false,
          loading: false,
          error: errorMessage
        }
      }));
      
      Alert.alert('Error', 'Failed to request overlay permission.');
      return { granted: false, error: errorMessage };
    }
  }, []);

  const checkAccessibilityPermission = useCallback(async () => {
    if (Platform.OS !== 'android') {
      setState(prev => ({
        ...prev,
        accessibility: { enabled: true, loading: false, error: null }
      }));
      return { enabled: true, method: 'not_android' };
    }

    try {
      setState(prev => ({
        ...prev,
        accessibility: { ...prev.accessibility, loading: true, error: null }
      }));

      const result = await permissionBridge.checkAccessibilityPermission();
      
      setState(prev => ({
        ...prev,
        accessibility: {
          enabled: result.enabled,
          loading: false,
          error: null
        }
      }));

      return result;
    } catch (error) {
      const errorMessage = (error as Error).message;
      setState(prev => ({
        ...prev,
        accessibility: {
          enabled: false,
          loading: false,
          error: errorMessage
        }
      }));
      return { enabled: false, error: errorMessage };
    }
  }, []);

  const requestAccessibilityPermission = useCallback(async () => {
    if (Platform.OS !== 'android') {
      return { opened: true, method: 'not_android' };
    }

    try {
      setState(prev => ({
        ...prev,
        accessibility: { ...prev.accessibility, loading: true, error: null }
      }));

      const result = await permissionBridge.requestAccessibilityPermission();
      
      setState(prev => ({
        ...prev,
        accessibility: {
          ...prev.accessibility,
          loading: false,
          error: null
        }
      }));

      return result;
    } catch (error) {
      const errorMessage = (error as Error).message;
      setState(prev => ({
        ...prev,
        accessibility: {
          ...prev.accessibility,
          loading: false,
          error: errorMessage
        }
      }));
      
      Alert.alert('Error', 'Failed to request accessibility permission.');
      return { opened: false, error: errorMessage };
    }
  }, []);

  const checkAllPermissions = useCallback(async () => {
    const [overlay, accessibility] = await Promise.all([
      checkOverlayPermission(),
      checkAccessibilityPermission()
    ]);

    return { overlay, accessibility };
  }, [checkOverlayPermission, checkAccessibilityPermission]);

  // Initial check on mount
  useEffect(() => {
    checkAllPermissions();
  }, [checkAllPermissions]);

  // Auto-request if enabled
  useEffect(() => {
    if (autoRequest && !state.overlay.loading && !state.overlay.granted) {
      requestOverlayPermission();
    }
  }, [autoRequest, state.overlay.loading, state.overlay.granted, requestOverlayPermission]);

  // Check permissions on app state change if enabled
  useEffect(() => {
    if (!checkOnAppStateChange) return;

    const handleAppStateChange = (nextAppState: string) => {
      if (nextAppState === 'active') {
        checkAllPermissions();
      }
    };

    // Note: You would need to import AppState from 'react-native' and add the listener
    // This is a placeholder for the app state change functionality
    import('react-native').then(({ AppState }) => {
      const subscription = AppState.addEventListener('change', handleAppStateChange);
      return () => subscription?.remove();
    });
  }, [checkOnAppStateChange, checkAllPermissions]);

  return {
    // Overlay permission
    overlayGranted: state.overlay.granted,
    overlayLoading: state.overlay.loading,
    overlayError: state.overlay.error,
    checkOverlayPermission,
    requestOverlayPermission,
    
    // Accessibility permission
    accessibilityEnabled: state.accessibility.enabled,
    accessibilityLoading: state.accessibility.loading,
    accessibilityError: state.accessibility.error,
    checkAccessibilityPermission,
    requestAccessibilityPermission,
    
    // Combined
    checkAllPermissions,
    
    // Legacy compatibility
    granted: state.overlay.granted,
    loading: state.overlay.loading,
    error: state.overlay.error,
    checkPermission: checkOverlayPermission,
    requestPermission: requestOverlayPermission
  };
};

export default usePermissions;
