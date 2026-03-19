package com.easyvoice.app

import android.content.Context
import android.content.Intent
import android.net.Uri
import android.os.Build
import android.provider.Settings
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.WritableMap
import com.facebook.react.bridge.Arguments

class PermissionModule(reactContext: ReactApplicationContext) : ReactContextBaseJavaModule(reactContext) {

    override fun getName(): String {
        return "PermissionModule"
    }

    @ReactMethod
    fun checkOverlayPermission(promise: Promise) {
        try {
            val context = reactContext.applicationContext
            val hasPermission = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                Settings.canDrawOverlays(context)
            } else {
                true // Not needed on older versions
            }

            val result = Arguments.createMap()
            result.putBoolean("granted", hasPermission)
            result.putString("method", "native_settings_api")
            result.putInt("sdk_version", Build.VERSION.SDK_INT)
            result.putString("manufacturer", Build.MANUFACTURER)
            result.putString("model", Build.MODEL)
            
            promise.resolve(result)
        } catch (e: Exception) {
            promise.reject("PERMISSION_ERROR", "Failed to check overlay permission: ${e.message}", e)
        }
    }

    @ReactMethod
    fun checkAccessibilityPermission(promise: Promise) {
        try {
            val context = reactContext.applicationContext
            var isEnabled = false

            try {
                val accessibilityEnabled = Settings.Secure.getInt(
                    context.contentResolver,
                    Settings.Secure.ACCESSIBILITY_ENABLED
                )
                isEnabled = accessibilityEnabled == 1
            } catch (e: Exception) {
                // Fallback
                isEnabled = false
            }

            val result = Arguments.createMap()
            result.putBoolean("enabled", isEnabled)
            result.putString("method", "native_settings_api")
            
            promise.resolve(result)
        } catch (e: Exception) {
            promise.reject("ACCESSIBILITY_ERROR", "Failed to check accessibility permission: ${e.message}", e)
        }
    }

    @ReactMethod
    fun requestOverlayPermission(promise: Promise) {
        try {
            val context = reactContext.applicationContext
            
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                val hasPermission = Settings.canDrawOverlays(context)
                
                if (hasPermission) {
                    // Already granted
                    val result = Arguments.createMap()
                    result.putBoolean("granted", true)
                    result.putString("method", "already_granted")
                    result.putString("message", "Overlay permission already granted")
                    promise.resolve(result)
                } else {
                    // Need to request - open settings
                    try {
                        val intent = Intent(
                            Settings.ACTION_MANAGE_OVERLAY_PERMISSION,
                            Uri.parse("package:" + context.packageName)
                        )
                        intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                        
                        context.startActivity(intent)
                        
                        val result = Arguments.createMap()
                        result.putBoolean("granted", false)
                        result.putString("method", "settings_opened")
                        result.putString("message", "Please enable 'Display over other apps' permission in settings")
                        promise.resolve(result)
                    } catch (e: Exception) {
                        promise.reject("INTENT_ERROR", "Failed to open overlay settings: ${e.message}", e)
                    }
                }
            } else {
                // Not needed on older versions
                val result = Arguments.createMap()
                result.putBoolean("granted", true)
                result.putString("method", "not_required_old_version")
                promise.resolve(result)
            }
        } catch (e: Exception) {
            promise.reject("PERMISSION_ERROR", "Failed to request overlay permission: ${e.message}", e)
        }
    }

    @ReactMethod
    fun requestAccessibilityPermission(promise: Promise) {
        try {
            val context = reactContext.applicationContext
            
            try {
                val intent = Intent(Settings.ACTION_ACCESSIBILITY_SETTINGS)
                intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                
                context.startActivity(intent)
                
                val result = Arguments.createMap()
                result.putBoolean("opened", true)
                result.putString("method", "accessibility_settings_opened")
                result.putString("message", "Accessibility settings opened. Please find 'EasyVoice System Assistant' and enable it.")
                promise.resolve(result)
            } catch (e: Exception) {
                promise.reject("INTENT_ERROR", "Failed to open accessibility settings: ${e.message}", e)
            }
        } catch (e: Exception) {
            promise.reject("ACCESSIBILITY_SETTINGS_ERROR", "Failed to open accessibility settings: ${e.message}", e)
        }
    }

    @ReactMethod
    fun getSystemInfo(promise: Promise) {
        try {
            val result = Arguments.createMap()
            result.putInt("sdk_version", Build.VERSION.SDK_INT)
            result.putString("release", Build.VERSION.RELEASE)
            result.putString("manufacturer", Build.MANUFACTURER)
            result.putString("model", Build.MODEL)
            result.putString("device", Build.DEVICE)
            result.putBoolean("is_emulator", Build.FINGERPRINT.startsWith("generic"))
            
            promise.resolve(result)
        } catch (e: Exception) {
            promise.reject("SYSTEM_INFO_ERROR", "Failed to get system info: ${e.message}", e)
        }
    }
}
