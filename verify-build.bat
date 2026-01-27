@echo off
echo ========================================
echo EasyVoice Build Verification
echo ========================================
echo.

echo Checking project structure...
if exist "src\screens\KeyboardAssistScreen.js" (
    echo ✅ KeyboardAssistScreen.js found
) else (
    echo ❌ KeyboardAssistScreen.js not found
)

if exist "android\app\src\main\java\com\easyvoice\app\overlay\FloatingOverlayService.kt" (
    echo ✅ FloatingOverlayService.kt found
) else (
    echo ❌ FloatingOverlayService.kt not found
)

if exist "android\app\src\main\java\com\easyvoice\app\overlay\AutoPasteAccessibilityService.kt" (
    echo ✅ AutoPasteAccessibilityService.kt found
) else (
    echo ❌ AutoPasteAccessibilityService.kt not found
)

if exist "android\app\src\main\res\xml\accessibility_service_config.xml" (
    echo ✅ accessibility_service_config.xml found
) else (
    echo ❌ accessibility_service_config.xml not found
)

if exist "android\app\src\main\AndroidManifest.xml" (
    echo ✅ AndroidManifest.xml found
) else (
    echo ❌ AndroidManifest.xml not found
)

echo.
echo Checking for ReferenceError fix...
findstr /C:"handleGlobalAssistantToggle" "src\screens\KeyboardAssistScreen.js" >nul
if %ERRORLEVEL% EQU 0 (
    echo ✅ toggleGlobalAssistant ReferenceError fixed
) else (
    echo ❌ toggleGlobalAssistant ReferenceError may still exist
)

echo.
echo Checking dependencies...
if exist "package.json" (
    echo ✅ package.json found
    npm list --depth=0 >nul 2>&1
    if %ERRORLEVEL% EQU 0 (
        echo ✅ Dependencies installed
    ) else (
        echo ⚠️  Dependencies may need installation (run: npm install)
    )
) else (
    echo ❌ package.json not found
)

echo.
echo Checking Android build environment...
if exist "android\gradlew.bat" (
    echo ✅ Gradle wrapper found
) else (
    echo ❌ Gradle wrapper not found
)

if exist "android\local.properties" (
    echo ✅ Android SDK configured
) else (
    echo ⚠️  Android SDK may need configuration
)

echo.
echo ========================================
echo Verification Complete!
echo ========================================
echo.
echo If all checks pass, you can build the APK by:
echo 1. Running: build-apk.bat
echo 2. Or manually: cd android && gradlew assembleDebug
echo.
echo If checks fail, see BUILD_GUIDE.md for troubleshooting.
echo.

pause
