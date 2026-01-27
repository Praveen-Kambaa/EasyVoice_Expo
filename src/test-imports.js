// Simple test to verify RobustPermissionChecker imports
import { checkOverlayPermission, checkAccessibilityService, clearPermissionCache } from '../modules/RobustPermissionChecker';

console.log('Testing RobustPermissionChecker imports...');

try {
  const overlayResult = await checkOverlayPermission();
  console.log('✅ checkOverlayPermission works:', overlayResult);
} catch (error) {
  console.error('❌ checkOverlayPermission failed:', error);
}

try {
  const accessibilityResult = await checkAccessibilityService();
  console.log('✅ checkAccessibilityService works:', accessibilityResult);
} catch (error) {
  console.error('❌ checkAccessibilityService failed:', error);
}

try {
  clearPermissionCache();
  console.log('✅ clearPermissionCache works');
} catch (error) {
  console.error('❌ clearPermissionCache failed:', error);
}
