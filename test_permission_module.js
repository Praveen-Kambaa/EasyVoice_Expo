// Test script to verify PermissionModule is working
import { checkOverlayPermission } from './src/modules/PermissionModule';

async function testPermissionModule() {
  console.log('🧪 Testing PermissionModule...');
  
  try {
    const result = await checkOverlayPermission();
    console.log('✅ PermissionModule test result:', result);
    
    if (result.granted !== undefined) {
      console.log('🎉 SUCCESS: PermissionModule is properly linked!');
      console.log(`📱 Overlay permission granted: ${result.granted}`);
      console.log(`🔧 Method used: ${result.method}`);
      if (result.sdk_version) {
        console.log(`📲 Android SDK version: ${result.sdk_version}`);
      }
    } else {
      console.log('❌ FAILURE: PermissionModule returned unexpected result');
    }
  } catch (error) {
    console.error('❌ PermissionModule test failed:', error);
  }
}

testPermissionModule();
