const { withAndroidManifest, withInfoPlist } = require('@expo/config-plugins');
const fs = require('fs');
const path = require('path');

/**
 * Config Plugin for Voice Overlay Permissions and AccessibilityService
 * Injects all required permissions, services, and configurations
 */
const withVoiceOverlayPermissions = (config) => {
  // 1. Android Manifest modifications
  config = withAndroidManifest(config, (config) => {
    const androidManifest = config.modResults;
    
    // Ensure manifest structure exists
    if (!androidManifest.manifest) {
      androidManifest.manifest = {};
    }
    
    if (!androidManifest.manifest['uses-permission']) {
      androidManifest.manifest['uses-permission'] = [];
    }
    
    // Add all required permissions
    const permissions = androidManifest.manifest['uses-permission'];
    const requiredPermissions = [
      'android.permission.SYSTEM_ALERT_WINDOW',
      'android.permission.RECORD_AUDIO',
      'android.permission.BIND_ACCESSIBILITY_SERVICE',
      'android.permission.FOREGROUND_SERVICE',
      'android.permission.FOREGROUND_SERVICE_SPECIAL_USE',
      'android.permission.POST_NOTIFICATIONS',
      'android.permission.WAKE_LOCK',
      'android.permission.MODIFY_AUDIO_SETTINGS'
    ];
    
    requiredPermissions.forEach(permission => {
      if (!permissions.some(perm => perm.$['android:name'] === permission)) {
        permissions.push({
          $: {
            'android:name': permission
          }
        });
      }
    });
    
    // Ensure application node exists
    if (!androidManifest.manifest.application) {
      androidManifest.manifest.application = {};
    }
    
    if (!androidManifest.manifest.application.service) {
      androidManifest.manifest.application.service = [];
    }
    
    // Add Voice Accessibility Service
    const services = androidManifest.manifest.application.service;
    
    if (!services.some(service => 
      service.$ && service.$['android:name'] === '.services.VoiceAccessibilityService'
    )) {
      services.push({
        $: {
          'android:name': '.services.VoiceAccessibilityService',
          'android:permission': 'android.permission.BIND_ACCESSIBILITY_SERVICE',
          'android:label': '@string/app_name',
          'android:description': '@string/accessibility_service_description',
          'android:exported': 'true',
          'android:enabled': 'true'
        },
        'intent-filter': [{
          action: [{
            $: {
              'android:name': 'android.accessibilityservice.AccessibilityService'
            }
          }]
        }],
        'meta-data': [{
          $: {
            'android:name': 'android.accessibilityservice',
            'android:resource': '@xml/accessibility_service_config'
          }
        }]
      });
    }
    
    // Add Overlay Service for floating UI
    if (!services.some(service => 
      service.$ && service.$['android:name'] === '.services.OverlayService'
    )) {
      services.push({
        $: {
          'android:name': '.services.OverlayService',
          'android:enabled': 'true',
          'android:exported': 'false',
          'android:foregroundServiceType': 'specialUse'
        },
        'intent-filter': [{
          action: [{
            $: {
              'android:name': 'com.easyvoice.app.OVERLAY_SERVICE'
            }
          }]
        }],
        'meta-data': [{
          $: {
            'android:name': 'android.app.PROPERTY_SPECIAL_USE_FGS_SUBTYPE',
            'android:value': 'Voice-to-text overlay service for accessibility and productivity features'
          }
        }]
      });
    }
    
    console.log('✅ Voice overlay permissions and services injected into AndroidManifest.xml');
    return config;
  });
  
  // 2. iOS Info.plist modifications
  config = withInfoPlist(config, (config) => {
    if (!config.modResults.NSMicrophoneUsageDescription) {
      config.modResults.NSMicrophoneUsageDescription = 
        'This app needs access to your microphone to record voice and convert it to text.';
    }
    
    return config;
  });
  
  return config;
};

module.exports = withVoiceOverlayPermissions;
