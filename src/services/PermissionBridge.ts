import { NativeModules, Platform } from 'react-native';

interface PermissionResult {
  granted: boolean;
  method: string;
  message?: string;
  error?: string;
}

interface AccessibilityResult {
  enabled: boolean;
  method: string;
  message?: string;
  error?: string;
}

interface SystemInfo {
  sdk_version: number;
  release: string;
  manufacturer: string;
  model: string;
  device: string;
  is_emulator: boolean;
}

interface PermissionModule {
  checkOverlayPermission(): Promise<PermissionResult>;
  requestOverlayPermission(): Promise<PermissionResult>;
  checkAccessibilityPermission(): Promise<AccessibilityResult>;
  requestAccessibilityPermission(): Promise<{ opened: boolean; method: string; message?: string; error?: string }>;
  getSystemInfo(): Promise<SystemInfo>;
}

const { PermissionModule } = NativeModules as { PermissionModule: PermissionModule };

class PermissionBridge {
  private isAndroid(): boolean {
    return Platform.OS === 'android';
  }

  async checkOverlayPermission(): Promise<PermissionResult> {
    if (!this.isAndroid()) {
      return { granted: true, method: 'not_android' };
    }

    if (!PermissionModule) {
      throw new Error('PermissionModule not available. Make sure the native module is properly linked.');
    }

    try {
      return await PermissionModule.checkOverlayPermission();
    } catch (error) {
      throw new Error(`Failed to check overlay permission: ${(error as Error).message}`);
    }
  }

  async requestOverlayPermission(): Promise<PermissionResult> {
    if (!this.isAndroid()) {
      return { granted: true, method: 'not_android' };
    }

    if (!PermissionModule) {
      throw new Error('PermissionModule not available. Make sure the native module is properly linked.');
    }

    try {
      return await PermissionModule.requestOverlayPermission();
    } catch (error) {
      throw new Error(`Failed to request overlay permission: ${(error as Error).message}`);
    }
  }

  async checkAccessibilityPermission(): Promise<AccessibilityResult> {
    if (!this.isAndroid()) {
      return { enabled: true, method: 'not_android' };
    }

    if (!PermissionModule) {
      throw new Error('PermissionModule not available. Make sure the native module is properly linked.');
    }

    try {
      return await PermissionModule.checkAccessibilityPermission();
    } catch (error) {
      throw new Error(`Failed to check accessibility permission: ${(error as Error).message}`);
    }
  }

  async requestAccessibilityPermission(): Promise<{ opened: boolean; method: string; message?: string; error?: string }> {
    if (!this.isAndroid()) {
      return { opened: true, method: 'not_android' };
    }

    if (!PermissionModule) {
      throw new Error('PermissionModule not available. Make sure the native module is properly linked.');
    }

    try {
      return await PermissionModule.requestAccessibilityPermission();
    } catch (error) {
      throw new Error(`Failed to request accessibility permission: ${(error as Error).message}`);
    }
  }

  async getSystemInfo(): Promise<SystemInfo> {
    if (!PermissionModule) {
      throw new Error('PermissionModule not available. Make sure the native module is properly linked.');
    }

    try {
      return await PermissionModule.getSystemInfo();
    } catch (error) {
      throw new Error(`Failed to get system info: ${(error as Error).message}`);
    }
  }

  async checkAllPermissions(): Promise<{
    overlay: PermissionResult;
    accessibility: AccessibilityResult;
    systemInfo: SystemInfo;
  }> {
    const [overlay, accessibility, systemInfo] = await Promise.all([
      this.checkOverlayPermission(),
      this.checkAccessibilityPermission(),
      this.getSystemInfo()
    ]);

    return { overlay, accessibility, systemInfo };
  }
}

export const permissionBridge = new PermissionBridge();
export default permissionBridge;
