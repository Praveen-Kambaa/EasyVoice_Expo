package com.easyvoice.app;

import android.content.Context;
import android.os.Build;
import android.provider.Settings;
import android.view.accessibility.AccessibilityNodeInfo;
import android.view.accessibility.AccessibilityWindowInfo;
import android.accessibilityservice.AccessibilityService;
import android.view.inputmethod.InputConnection;
import android.text.TextUtils;
import android.widget.Toast;

import com.facebook.react.bridge.ReactApplicationContext;
import com.facebook.react.bridge.ReactContextBaseJavaModule;
import com.facebook.react.bridge.ReactMethod;
import com.facebook.react.bridge.Promise;
import com.facebook.react.bridge.WritableMap;
import com.facebook.react.bridge.Arguments;

public class PermissionModule extends ReactContextBaseJavaModule {

    public PermissionModule(ReactApplicationContext reactContext) {
        super(reactContext);
    }

    @Override
    public String getName() {
        return "PermissionModule";
    }

    // Native overlay permission check using Android Settings API
    @ReactMethod
    public void checkOverlayPermission(Promise promise) {
        try {
            ReactApplicationContext context = getReactApplicationContext();
            boolean hasPermission = false;
            
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                // Use Settings.canDrawOverlays with proper context
                hasPermission = Settings.canDrawOverlays(context);
            } else {
                // For older versions, check if permission is granted
                hasPermission = true; // Not needed on older versions
            }
            
            WritableMap result = Arguments.createMap();
            result.putBoolean("granted", hasPermission);
            result.putString("method", "native_settings_api");
            result.putInt("sdk_version", Build.VERSION.SDK_INT);
            
            promise.resolve(result);
        } catch (Exception e) {
            promise.reject("PERMISSION_ERROR", "Failed to check overlay permission: " + e.getMessage(), e);
        }
    }

    // Check accessibility service status
    @ReactMethod
    public void checkAccessibilityPermission(Promise promise) {
        try {
            ReactApplicationContext context = getReactApplicationContext();
            boolean isEnabled = false;
            
            // Check if accessibility service is enabled
            int accessibilityEnabled = 0;
            try {
                accessibilityEnabled = Settings.Secure.getInt(
                    context.getContentResolver(),
                    Settings.Secure.ACCESSIBILITY_ENABLED
                );
                isEnabled = accessibilityEnabled == 1;
            } catch (Exception e) {
                // Fallback
                isEnabled = false;
            }
            
            WritableMap result = Arguments.createMap();
            result.putBoolean("enabled", isEnabled);
            result.putString("method", "native_settings_api");
            
            promise.resolve(result);
        } catch (Exception e) {
            promise.reject("ACCESSIBILITY_ERROR", "Failed to check accessibility permission: " + e.getMessage(), e);
        }
    }

    // Find currently focused input field
    @ReactMethod
    public void findFocusedInputField(Promise promise) {
        try {
            // This would require integration with the accessibility service
            // For now, return a placeholder result
            WritableMap result = Arguments.createMap();
            result.putBoolean("found", false);
            result.putString("message", "Native implementation required");
            
            promise.resolve(result);
        } catch (Exception e) {
            promise.reject("FOCUS_ERROR", "Failed to find focused input field: " + e.getMessage(), e);
        }
    }

    // Inject text into focused field (placeholder)
    @ReactMethod
    public void injectText(String text, Promise promise) {
        try {
            // This would require integration with the accessibility service
            // For now, return a placeholder result
            WritableMap result = Arguments.createMap();
            result.putBoolean("success", false);
            result.putString("message", "Native implementation required");
            result.putString("text", text);
            
            promise.resolve(result);
        } catch (Exception e) {
            promise.reject("INJECTION_ERROR", "Failed to inject text: " + e.getMessage(), e);
        }
    }

    // Get system information for debugging
    @ReactMethod
    public void getSystemInfo(Promise promise) {
        try {
            WritableMap result = Arguments.createMap();
            result.putInt("sdk_version", Build.VERSION.SDK_INT);
            result.putString("release", Build.VERSION.RELEASE);
            result.putString("manufacturer", Build.MANUFACTURER);
            result.putString("model", Build.MODEL);
            result.putString("device", Build.DEVICE);
            
            promise.resolve(result);
        } catch (Exception e) {
            promise.reject("SYSTEM_INFO_ERROR", "Failed to get system info: " + e.getMessage(), e);
        }
    }
}
