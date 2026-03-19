import { Audio } from 'expo-av';
import { checkAudioFileExists } from './fileUtils';

class AudioManager {
    constructor() {
        this.currentRecording = null;
        this.currentSound = null;
        this.isRecording = false;
        this.isPlaying = false;
        this.audioModeSet = false;
    }

    // Initialize audio session and check permissions
    async initializeAudio() {
        try {
            // Check and request permissions
            const { status } = await Audio.requestPermissionsAsync();
            if (status !== 'granted') {
                throw new Error('Audio permission not granted');
            }

            // Set audio mode
            await Audio.setAudioModeAsync({
                allowsRecordingIOS: true,
                playsInSilentModeIOS: true,
                staysActiveInBackground: false,
            });
            
            this.audioModeSet = true;
            return { status };
        } catch (error) {
            console.error('Audio initialization failed:', error);
            throw error;
        }
    }

    // Start recording with cleanup
    async startRecording() {
        try {
            // Ensure audio mode is set
            if (!this.audioModeSet) {
                await this.initializeAudio();
            }

            // Force cleanup of any existing audio instances
            await this.forceCleanup();

            // Set recording mode
            await Audio.setAudioModeAsync({
                allowsRecordingIOS: true,
                playsInSilentModeIOS: false,
                staysActiveInBackground: false,
            });

            // Add delay to ensure cleanup is complete
            await new Promise(resolve => setTimeout(resolve, 100));

            console.log('🎙️ Creating new recording instance...');
            const { recording } = await Audio.Recording.createAsync(
                Audio.RECORDING_OPTIONS_PRESET_HIGH_QUALITY
            );

            // Validate the recording object has required methods
            if (!recording || typeof recording.stopAsync !== 'function') {
                throw new Error('Invalid recording object created');
            }

            this.currentRecording = recording;
            this.isRecording = true;
            
            console.log('🎙️ Recording started successfully, object methods:', {
                hasStopAsync: typeof recording.stopAsync === 'function',
                hasGetURI: typeof recording.getURI === 'function',
                hasUnloadAsync: typeof recording.unloadAsync === 'function',
                hasGetStatusAsync: typeof recording.getStatusAsync === 'function'
            });
            
            return recording;
        } catch (error) {
            console.error('❌ Failed to start recording:', error);
            // Try to force cleanup one more time
            await this.forceCleanup();
            throw error;
        }
    }

    // Force cleanup of all audio resources
    async forceCleanup() {
        try {
            console.log('🧹 Force cleaning up audio resources...');
            
            // Stop and unload current recording
            if (this.currentRecording) {
                try {
                    console.log('🧹 Cleaning up recording, methods available:', {
                        hasStopAsync: typeof this.currentRecording.stopAsync === 'function',
                        hasGetStatusAsync: typeof this.currentRecording.getStatusAsync === 'function',
                        hasUnloadAsync: typeof this.currentRecording.unloadAsync === 'function'
                    });
                    
                    // Check if recording is still valid before stopping
                    if (typeof this.currentRecording.getStatusAsync === 'function') {
                        const status = await this.currentRecording.getStatusAsync().catch(() => null);
                        if (status && status.isRecording && typeof this.currentRecording.stopAsync === 'function') {
                            await this.currentRecording.stopAsync();
                        }
                    }
                    
                    // Always try to unload if method exists
                    if (typeof this.currentRecording.unloadAsync === 'function') {
                        await this.currentRecording.unloadAsync();
                    }
                } catch (error) {
                    console.log('Error stopping recording during cleanup:', error.message);
                }
                this.currentRecording = null;
            }
            
            // Stop and unload current sound
            if (this.currentSound) {
                try {
                    await this.currentSound.stopAsync();
                    await this.currentSound.unloadAsync();
                } catch (error) {
                    console.log('Error stopping sound during cleanup:', error.message);
                }
                this.currentSound = null;
            }
            
            // Reset states
            this.isRecording = false;
            this.isPlaying = false;
            
            // Reset audio mode to default
            await Audio.setAudioModeAsync({
                allowsRecordingIOS: false,
                playsInSilentModeIOS: true,
                staysActiveInBackground: false,
            }).catch(() => {});
            
            // Add delay for cleanup to complete
            await new Promise(resolve => setTimeout(resolve, 300));
            
            console.log('✅ Force cleanup completed');
        } catch (error) {
            console.error('❌ Error during force cleanup:', error);
            // Ensure states are reset even on error
            this.currentRecording = null;
            this.currentSound = null;
            this.isRecording = false;
            this.isPlaying = false;
        }
    }

    // Stop recording
    async stopRecording() {
        console.log('🛑 Attempting to stop recording, current state:', {
            hasRecording: !!this.currentRecording,
            isRecording: this.isRecording,
            recordingType: typeof this.currentRecording,
            recordingMethods: this.currentRecording ? Object.getOwnPropertyNames(Object.getPrototypeOf(this.currentRecording)) : []
        });

        if (!this.currentRecording) {
            console.log('⚠️ No current recording to stop');
            this.isRecording = false;
            return null;
        }

        // Validate recording object has required methods
        if (typeof this.currentRecording.stopAsync !== 'function') {
            console.error('❌ Invalid recording object: missing stopAsync method');
            this.currentRecording = null;
            this.isRecording = false;
            throw new Error('Invalid recording object: missing stopAsync method');
        }

        try {
            // Check if recording is still valid
            let status = null;
            if (typeof this.currentRecording.getStatusAsync === 'function') {
                status = await this.currentRecording.getStatusAsync().catch(() => null);
            }
            
            if (!status) {
                console.log('⚠️ Recording is no longer valid, cleaning up');
                if (typeof this.currentRecording.unloadAsync === 'function') {
                    await this.currentRecording.unloadAsync().catch(() => {});
                }
                this.currentRecording = null;
                this.isRecording = false;
                return null;
            }

            // Stop recording if it's actually recording
            if (status.isRecording) {
                console.log('🛑 Stopping active recording...');
                await this.currentRecording.stopAsync();
            }

            // Get URI if method exists
            let uri = null;
            if (typeof this.currentRecording.getURI === 'function') {
                uri = this.currentRecording.getURI();
            }
            
            console.log('🛑 Recording stopped, URI:', uri);
            
            // Cleanup recording if method exists
            if (typeof this.currentRecording.unloadAsync === 'function') {
                await this.currentRecording.unloadAsync();
            }
            
            this.currentRecording = null;
            this.isRecording = false;
            
            return uri;
        } catch (error) {
            console.error('❌ Failed to stop recording:', error);
            // Force cleanup on error
            try {
                if (this.currentRecording && typeof this.currentRecording.unloadAsync === 'function') {
                    await this.currentRecording.unloadAsync().catch(() => {});
                }
            } catch (cleanupError) {
                console.log('Cleanup error:', cleanupError.message);
            }
            this.currentRecording = null;
            this.isRecording = false;
            throw error;
        }
    }

    // Play audio file
    async playSound(uri) {
        try {
            // Check if the audio file exists before attempting playback
            const fileExists = await checkAudioFileExists(uri);
            if (!fileExists) {
                throw new Error(`Audio file not found: ${uri}`);
            }

            // Stop any existing recording or playback
            await this.stopAll();

            // Set playback mode
            await Audio.setAudioModeAsync({
                allowsRecordingIOS: false,
                playsInSilentModeIOS: true,
                staysActiveInBackground: false,
            });

            const { sound } = await Audio.Sound.createAsync(
                { uri },
                { shouldPlay: true }
            );

            this.currentSound = sound;
            this.isPlaying = true;

            sound.setOnPlaybackStatusUpdate((status) => {
                if (status.didJustFinish) {
                    this.stopSound();
                }
            });

            console.log('🔊 Playing sound:', uri);
            return sound;
        } catch (error) {
            console.error('❌ Failed to play sound:', error);
            throw error;
        }
    }

    // Stop sound playback
    async stopSound() {
        if (!this.currentSound || !this.isPlaying) {
            return;
        }

        try {
            await this.currentSound.stopAsync();
            await this.currentSound.unloadAsync();
            this.currentSound = null;
            this.isPlaying = false;
            console.log('⏹ Sound stopped');
        } catch (error) {
            console.error('❌ Failed to stop sound:', error);
        }
    }

    // Stop all audio activities
    async stopAll() {
        try {
            if (this.isRecording && this.currentRecording) {
                await this.stopRecording();
            }
            
            if (this.isPlaying && this.currentSound) {
                await this.stopSound();
            }
        } catch (error) {
            console.error('❌ Failed to stop all audio:', error);
        }
    }

    // Cleanup on app exit
    async cleanup() {
        await this.stopAll();
        this.audioModeSet = false;
    }

    // Get current state
    getState() {
        return {
            isRecording: this.isRecording,
            isPlaying: this.isPlaying,
            hasRecording: !!this.currentRecording,
            hasSound: !!this.currentSound,
        };
    }
}

// Export singleton instance
export const audioManager = new AudioManager();
export default audioManager;
