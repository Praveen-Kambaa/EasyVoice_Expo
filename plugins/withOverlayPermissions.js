const { withAndroidManifest } = require('@expo/config-plugins');

/**
 * Expo Config Plugin to inject overlay permissions into AndroidManifest.xml
 * Production-grade implementation for SYSTEM_ALERT_WINDOW and foreground services
 */
const withOverlayPermissions = (config) => {
  return withAndroidManifest(config, (config) => {
    const androidManifest = config.modResults;
    
    // Ensure manifest structure exists
    if (!androidManifest.manifest) {
      androidManifest.manifest = {};
    }
    
    if (!androidManifest.manifest['uses-permission']) {
      androidManifest.manifest['uses-permission'] = [];
    }
    
    // Core overlay permission (SYSTEM_ALERT_WINDOW)
    const permissions = androidManifest.manifest['uses-permission'];
    
    // Add SYSTEM_ALERT_WINDOW permission
    if (!permissions.some(perm => perm.$['android:name'] === 'android.permission.SYSTEM_ALERT_WINDOW')) {
      permissions.push({
        $: {
          'android:name': 'android.permission.SYSTEM_ALERT_WINDOW',
          'android:maxSdkVersion': '32' // For Android 13+ use new permission model
        }
      });
    }
    
    // Add FOREGROUND_SERVICE permissions for persistent overlay
    if (!permissions.some(perm => perm.$['android:name'] === 'android.permission.FOREGROUND_SERVICE')) {
      permissions.push({
        $: {
          'android:name': 'android.permission.FOREGROUND_SERVICE'
        }
      });
    }
    
    // Add FOREGROUND_SERVICE_SPECIAL_USE for Android 14+
    if (!permissions.some(perm => perm.$['android:name'] === 'android.permission.FOREGROUND_SERVICE_SPECIAL_USE')) {
      permissions.push({
        $: {
          'android:name': 'android.permission.FOREGROUND_SERVICE_SPECIAL_USE'
        }
      });
    }
    
    // Add POST_NOTIFICATIONS for Android 13+
    if (!permissions.some(perm => perm.$['android:name'] === 'android.permission.POST_NOTIFICATIONS')) {
      permissions.push({
        $: {
          'android:name': 'android.permission.POST_NOTIFICATIONS'
        }
      });
    }
    
    // Add WAKE_LOCK for persistent overlay
    if (!permissions.some(perm => perm.$['android:name'] === 'android.permission.WAKE_LOCK')) {
      permissions.push({
        $: {
          'android:name': 'android.permission.WAKE_LOCK'
        }
      });
    }
    
    // Ensure application node exists for service declarations
    if (!androidManifest.manifest.application) {
      androidManifest.manifest.application = {};
    }
    
    if (!androidManifest.manifest.application.service) {
      androidManifest.manifest.application.service = [];
    }
    
    // Add overlay service declaration
    const services = androidManifest.manifest.application.service;
    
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
        property: [{
          $: {
            'android:name': 'android.app.PROPERTY_SPECIAL_USE_FGS_SUBTYPE'
          },
          $: {
            'android:value': 'System-wide voice assistant overlay for accessibility and productivity features'
          }
        }]
      });
    }
    
    console.log('✅ Overlay permissions injected into AndroidManifest.xml');
    return config;
  });
};

module.exports = withOverlayPermissions;
