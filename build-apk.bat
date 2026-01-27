@echo off
echo ========================================
echo EasyVoice APK Build Script
echo ========================================
echo.

echo Step 1: Cleaning previous builds...
cd android
if exist "app\build\outputs" (
    rmdir /s /q "app\build\outputs"
    echo - Cleaned previous build outputs
)

echo.
echo Step 2: Building Debug APK...
echo This may take several minutes, please be patient...
echo.

call gradlew assembleDebug --no-daemon --stacktrace

if %ERRORLEVEL% EQU 0 (
    echo.
    echo ========================================
    echo BUILD SUCCESSFUL!
    echo ========================================
    echo.
    echo APK Location: android\app\build\outputs\apk\debug\app-debug.apk
    echo.
    echo You can now install this APK on your Android device.
    echo.
    
    if exist "app\build\outputs\apk\debug\app-debug.apk" (
        echo Opening APK location...
        explorer "app\build\outputs\apk\debug\"
    ) else (
        echo APK file not found at expected location.
    )
) else (
    echo.
    echo ========================================
    echo BUILD FAILED!
    echo ========================================
    echo.
    echo Please check the error messages above.
    echo Common issues:
    echo 1. JDK not installed or not in PATH
    echo 2. Android SDK not configured
    echo 3. Gradle wrapper permissions
    echo.
    echo Try running: npx expo doctor
    echo.
)

pause
