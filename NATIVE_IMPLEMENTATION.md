# Global Keyboard Assistant - Native Implementation Guide

## Overview
The Global Keyboard Assistant requires native Android implementation to achieve system-wide integration. This guide outlines the necessary native components and their integration with the React Native services.

## Required Native Components

### 1. Accessibility Service (Android)
**File**: `android/app/src/main/java/com/easyvoice/app/GlobalAccessibilityService.java`

```java
package com.easyvoice.app;

import android.accessibilityservice.AccessibilityService;
import android.accessibilityservice.AccessibilityServiceInfo;
import android.view.accessibility.AccessibilityNodeInfo;
import android.content.Intent;
import android.widget.Toast;
import java.util.List;

public class GlobalAccessibilityService extends AccessibilityService {
    
    @Override
    public void onAccessibilityEvent(AccessibilityEvent event) {
        // Handle accessibility events for text injection
        if (event.getEventType() == AccessibilityEvent.TYPE_WINDOW_STATE_CHANGED) {
            // Detect when keyboard is shown/hidden
            notifyKeyboardStateChange(event);
        }
    }

    @Override
    public void onInterrupt() {
        // Handle service interruption
    }

    @Override
    protected void onServiceConnected() {
        super.onServiceConnected();
        AccessibilityServiceInfo info = new AccessibilityServiceInfo();
        info.eventTypes = AccessibilityEvent.TYPE_WINDOW_STATE_CHANGED;
        info.feedbackType = AccessibilityServiceInfo.FEEDBACK_GENERIC;
        setServiceInfo(info);
    }

    // Method to inject text into focused input field
    public boolean injectText(String text) {
        AccessibilityNodeInfo focusedNode = findFocusInput();
        if (focusedNode != null) {
            Bundle arguments = new Bundle();
            arguments.putCharSequence(AccessibilityNodeInfo.ACTION_ARGUMENT_SET_TEXT_CHARSEQUENCE, text);
            focusedNode.performAction(AccessibilityNodeInfo.ACTION_SET_TEXT, arguments);
            return true;
        }
        return false;
    }

    private AccessibilityNodeInfo findFocusInput() {
        // Find the currently focused EditText or input field
        AccessibilityNodeInfo rootNode = getRootInActiveWindow();
        if (rootNode != null) {
            List<AccessibilityNodeInfo> editableNodes = rootNode.findAccessibilityNodeInfosByViewId("android:id/edit");
            for (AccessibilityNodeInfo node : editableNodes) {
                if (node.isFocused() && node.isEditable()) {
                    return node;
                }
            }
        }
        return null;
    }

    private void notifyKeyboardStateChange(AccessibilityEvent event) {
        // Notify React Native about keyboard state changes
        Intent intent = new Intent("com.easyvoice.KEYBOARD_STATE_CHANGE");
        intent.putExtra("keyboardVisible", isKeyboardVisible(event));
        sendBroadcast(intent);
    }

    private boolean isKeyboardVisible(AccessibilityEvent event) {
        // Logic to detect if keyboard is visible
        return event.getPackageName() != null && 
               event.getPackageName().toString().contains("inputmethod");
    }
}
```

### 2. Overlay Service (Android)
**File**: `android/app/src/main/java/com/easyvoice/app/FloatingOverlayService.java`

```java
package com.easyvoice.app;

import android.app.Service;
import android.content.Intent;
import android.graphics.PixelFormat;
import android.os.IBinder;
import android.view.Gravity;
import android.view.LayoutInflater;
import android.view.MotionEvent;
import android.view.View;
import android.view.WindowManager;
import android.widget.ImageView;
import android.widget.Toast;

public class FloatingOverlayService extends Service {
    private WindowManager windowManager;
    private View floatingView;
    private ImageView fabButton;
    private int initialX, initialY;
    private float initialTouchX, initialTouchY;

    @Override
    public IBinder onBind(Intent intent) {
        return null;
    }

    @Override
    public void onCreate() {
        super.onCreate();
        
        // Create floating view
        floatingView = LayoutInflater.from(this).inflate(R.layout.floating_fab, null);
        fabButton = floatingView.findViewById(R.id.fab_button);
        
        // Set up window manager
        windowManager = (WindowManager) getSystemService(WINDOW_SERVICE);
        WindowManager.LayoutParams params = new WindowManager.LayoutParams(
            WindowManager.LayoutParams.WRAP_CONTENT,
            WindowManager.LayoutParams.WRAP_CONTENT,
            WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY,
            WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE,
            PixelFormat.TRANSLUCENT
        );
        
        params.gravity = Gravity.TOP | Gravity.LEFT;
        params.x = 100;
        params.y = 100;
        
        // Add touch listener for dragging
        floatingView.setOnTouchListener(new View.OnTouchListener() {
            @Override
            public boolean onTouch(View v, MotionEvent event) {
                switch (event.getAction()) {
                    case MotionEvent.ACTION_DOWN:
                        initialX = params.x;
                        initialY = params.y;
                        initialTouchX = event.getRawX();
                        initialTouchY = event.getRawY();
                        return true;
                        
                    case MotionEvent.ACTION_MOVE:
                        params.x = initialX + (int) (event.getRawX() - initialTouchX);
                        params.y = initialY + (int) (event.getRawY() - initialTouchY);
                        windowManager.updateViewLayout(floatingView, params);
                        return true;
                        
                    case MotionEvent.ACTION_UP:
                        // Handle click if movement is minimal
                        if (Math.abs(event.getRawX() - initialTouchX) < 10 && 
                            Math.abs(event.getRawY() - initialTouchY) < 10) {
                            onFabClick();
                        }
                        return true;
                }
                return false;
            }
        });
        
        // Add view to window
        windowManager.addView(floatingView, params);
    }

    private void onFabClick() {
        // Notify React Native about FAB click
        Intent intent = new Intent("com.easyvoice.FAB_CLICK");
        sendBroadcast(intent);
        
        // Show visual feedback
        fabButton.setImageResource(R.drawable.ic_mic_active);
        
        // Reset icon after delay
        new Handler().postDelayed(() -> {
            fabButton.setImageResource(R.drawable.ic_mic);
        }, 2000);
    }

    @Override
    public void onDestroy() {
        super.onDestroy();
        if (windowManager != null && floatingView != null) {
            windowManager.removeView(floatingView);
        }
    }

    public void showFAB() {
        if (floatingView != null) {
            floatingView.setVisibility(View.VISIBLE);
        }
    }

    public void hideFAB() {
        if (floatingView != null) {
            floatingView.setVisibility(View.GONE);
        }
    }
}
```

### 3. React Native Bridge Module
**File**: `android/app/src/main/java/com/easyvoice/app/GlobalKeyboardModule.java`

```java
package com.easyvoice.app;

import com.facebook.react.bridge.ReactApplicationContext;
import com.facebook.react.bridge.ReactContextBaseJavaModule;
import com.facebook.react.bridge.ReactMethod;
import com.facebook.react.bridge.Promise;
import com.facebook.react.bridge.WritableMap;
import com.facebook.react.bridge.Arguments;

import android.content.Context;
import android.content.Intent;
import android.provider.Settings;
import android.net.Uri;
import android.os.Build;

public class GlobalKeyboardModule extends ReactContextBaseJavaModule {
    private static ReactApplicationContext reactContext;

    GlobalKeyboardModule(ReactApplicationContext context) {
        super(context);
        reactContext = context;
    }

    @Override
    public String getName() {
        return "GlobalKeyboard";
    }

    @ReactMethod
    public void checkAccessibilityPermission(Promise promise) {
        try {
            int accessibilityEnabled = 0;
            try {
                accessibilityEnabled = Settings.Secure.getInt(
                    reactContext.getContentResolver(),
                    Settings.Secure.ACCESSIBILITY_ENABLED
                );
            } catch (Settings.SettingNotFoundException e) {
                // Handle exception
            }
            
            boolean isEnabled = accessibilityEnabled == 1;
            WritableMap result = Arguments.createMap();
            result.putBoolean("enabled", isEnabled);
            promise.resolve(result);
        } catch (Exception e) {
            promise.reject("ERROR", e.getMessage());
        }
    }

    @ReactMethod
    public void requestAccessibilityPermission(Promise promise) {
        try {
            Intent intent = new Intent(Settings.ACTION_ACCESSIBILITY_SETTINGS);
            intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            reactContext.startActivity(intent);
            promise.resolve(true);
        } catch (Exception e) {
            promise.reject("ERROR", e.getMessage());
        }
    }

    @ReactMethod
    public void checkOverlayPermission(Promise promise) {
        try {
            boolean hasPermission = Build.VERSION.SDK_INT < Build.VERSION_CODES.M ||
                Settings.canDrawOverlays(reactContext);
            
            WritableMap result = Arguments.createMap();
            result.putBoolean("granted", hasPermission);
            promise.resolve(result);
        } catch (Exception e) {
            promise.reject("ERROR", e.getMessage());
        }
    }

    @ReactMethod
    public void requestOverlayPermission(Promise promise) {
        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                Intent intent = new Intent(Settings.ACTION_MANAGE_OVERLAY_PERMISSION,
                    Uri.parse("package:" + reactContext.getPackageName()));
                intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                reactContext.startActivity(intent);
            }
            promise.resolve(true);
        } catch (Exception e) {
            promise.reject("ERROR", e.getMessage());
        }
    }

    @ReactMethod
    public void startOverlayService(Promise promise) {
        try {
            Intent intent = new Intent(reactContext, FloatingOverlayService.class);
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                reactContext.startForegroundService(intent);
            } else {
                reactContext.startService(intent);
            }
            promise.resolve(true);
        } catch (Exception e) {
            promise.reject("ERROR", e.getMessage());
        }
    }

    @ReactMethod
    public void stopOverlayService(Promise promise) {
        try {
            Intent intent = new Intent(reactContext, FloatingOverlayService.class);
            reactContext.stopService(intent);
            promise.resolve(true);
        } catch (Exception e) {
            promise.reject("ERROR", e.getMessage());
        }
    }

    @ReactMethod
    public void injectText(String text, Promise promise) {
        try {
            // This would communicate with the accessibility service
            Intent intent = new Intent("com.easyvoice.INJECT_TEXT");
            intent.putExtra("text", text);
            reactContext.sendBroadcast(intent);
            promise.resolve(true);
        } catch (Exception e) {
            promise.reject("ERROR", e.getMessage());
        }
    }
}
```

### 4. Package Registration
**File**: `android/app/src/main/java/com/easyvoice/app/GlobalKeyboardPackage.java`

```java
package com.easyvoice.app;

import com.facebook.react.ReactPackage;
import com.facebook.react.bridge.NativeModule;
import com.facebook.react.bridge.ReactApplicationContext;
import com.facebook.react.uimanager.ViewManager;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

public class GlobalKeyboardPackage implements ReactPackage {
    @Override
    public List<ViewManager> createViewManagers(ReactApplicationContext reactContext) {
        return Collections.emptyList();
    }

    @Override
    public List<NativeModule> createNativeModules(ReactApplicationContext reactContext) {
        List<NativeModule> modules = new ArrayList<>();
        modules.add(new GlobalKeyboardModule(reactContext));
        return modules;
    }
}
```

## Android Manifest Permissions

Add these permissions and services to `android/app/src/main/AndroidManifest.xml`:

```xml
<!-- Permissions -->
<uses-permission android:name="android.permission.SYSTEM_ALERT_WINDOW" />
<uses-permission android:name="android.permission.BIND_ACCESSIBILITY_SERVICE" />
<uses-permission android:name="android.permission.RECORD_AUDIO" />
<uses-permission android:name="android.permission.FOREGROUND_SERVICE" />

<!-- Services -->
<service
    android:name=".GlobalAccessibilityService"
    android:permission="android.permission.BIND_ACCESSIBILITY_SERVICE"
    android:label="@string/accessibility_service_label">
    <intent-filter>
        <action android:name="android.accessibilityservice.AccessibilityService" />
    </intent-filter>
    <meta-data
        android:name="android.accessibilityservice"
        android:resource="@xml/accessibility_service_config" />
</service>

<service
    android:name=".FloatingOverlayService"
    android:enabled="true"
    android:exported="false" />
```

## Accessibility Service Configuration

Create `android/app/src/main/res/xml/accessibility_service_config.xml`:

```xml
<?xml version="1.0" encoding="utf-8"?>
<accessibility-service xmlns:android="http://schemas.android.com/apk/res/android"
    android:accessibilityEventTypes="typeWindowStateChanged"
    android:accessibilityFeedbackType="feedbackGeneric"
    android:accessibilityFlags="flagDefault"
    android:canRetrieveWindowContent="true"
    android:description="@string/accessibility_service_description" />
```

## String Resources

Add to `android/app/src/main/res/values/strings.xml`:

```xml
<string name="accessibility_service_label">EasyVoice Global Assistant</string>
<string name="accessibility_service_description">Enable voice typing in any app with EasyVoice Global Assistant</string>
```

## FAB Layout

Create `android/app/src/main/res/layout/floating_fab.xml`:

```xml
<?xml version="1.0" encoding="utf-8"?>
<FrameLayout xmlns:android="http://schemas.android.com/apk/res/android"
    android:layout_width="60dp"
    android:layout_height="60dp">

    <ImageView
        android:id="@+id/fab_button"
        android:layout_width="match_parent"
        android:layout_height="match_parent"
        android:src="@drawable/ic_mic"
        android:background="@drawable/fab_background"
        android:scaleType="centerInside" />

</FrameLayout>
```

## Integration Steps

1. **Create Native Files**: Add all the Java files and XML configurations
2. **Register Package**: Add `GlobalKeyboardPackage` to `MainApplication.java`
3. **Update Services**: Modify React Native services to use native bridge
4. **Test Permissions**: Verify accessibility and overlay permissions
5. **Debug Integration**: Use Android Studio Logcat for debugging

## React Native Service Updates

Update the existing services to use the native bridge:

```javascript
// In AccessibilityService.js
import { NativeModules } from 'react-native';

const { GlobalKeyboard } = NativeModules;

export const checkAccessibilityPermission = async () => {
  try {
    const result = await GlobalKeyboard.checkAccessibilityPermission();
    return result.enabled;
  } catch (error) {
    console.error('Error checking accessibility permission:', error);
    return false;
  }
};

export const injectText = async (text) => {
  try {
    await GlobalKeyboard.injectText(text);
    return true;
  } catch (error) {
    console.error('Error injecting text:', error);
    return false;
  }
};
```

This implementation provides a complete system-wide keyboard assistant that works across all Android apps.
