import { useEffect, useRef, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Dimensions,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import useVoice from '../hooks/useVoice';

const { width, height } = Dimensions.get('window');

const VoiceAssistScreen = ({ navigation }) => {
    // Use the useVoice hook for recording functionality
    const {
        isRecording: voiceRecording,
        isProcessing: voiceProcessing,
        text: transcriptionText,
        audioPath,
        startRecording: startVoiceRecording,
        stopRecording: stopVoiceRecording,
        setText: setTranscriptionText,
    } = useVoice();

    // Local state for UI
    const [recordingDuration, setRecordingDuration] = useState(0);
    const intervalRef = useRef(null);

    const assistOptions = [
        {
            id: 1,
            title: 'View Recordings',
            subtitle: 'Browse your voice recordings',
            icon: '📁',
            screen: 'Recordings',
            color: '#34C759',
        },
        {
            id: 2,
            title: 'Voice Commands',
            subtitle: 'Control app with voice commands',
            icon: '🗣️',
            action: 'commands',
            color: '#FF9500',
        },
        {
            id: 3,
            title: 'Voice Settings',
            subtitle: 'Configure voice recognition',
            icon: '⚙️',
            action: 'settings',
            color: '#8E8E93',
        },
    ];

    // Cleanup timer on unmount
    useEffect(() => {
        return () => {
            if (intervalRef.current) {
                clearInterval(intervalRef.current);
                intervalRef.current = null;
            }
        };
    }, []);

    // Start recording with timer
    const startRecording = async () => {
        try {
            setRecordingDuration(0);
            // Start timer
            intervalRef.current = setInterval(() => {
                setRecordingDuration(prev => prev + 1000);
            }, 1000);
            
            // Use the hook's startRecording function
            await startVoiceRecording();
        } catch (error) {
            console.error('❌ Error starting recording:', error);
            Alert.alert('Error', `Failed to start recording: ${error.message}`);
        }
    };

    // Stop recording
    const stopRecording = async () => {
        try {
            // Clear timer
            if (intervalRef.current) {
                clearInterval(intervalRef.current);
                intervalRef.current = null;
            }
            
            // Use the hook's stopRecording function
            await stopVoiceRecording();
            
            // Show success message
            Alert.alert('Recording Complete', 'Audio recorded and transcribed successfully!');
        } catch (error) {
            console.error('❌ Error stopping recording:', error);
            Alert.alert('Error', 'Failed to stop recording');
        } finally {
            setRecordingDuration(0);
        }
    };

    // Toggle recording
    const toggleRecording = () => {
        if (voiceRecording) {
            stopRecording();
        } else {
            startRecording();
        }
    };

    // Format duration display
    const formatDuration = (milliseconds) => {
        const seconds = Math.floor(milliseconds / 1000);
        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = seconds % 60;
        return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
    };

    const handleOptionPress = (option) => {
        if (option.screen) {
            navigation.navigate(option.screen);
        } else if (option.action === 'commands') {
            // Handle voice commands
            console.log('Voice commands selected');
        } else if (option.action === 'settings') {
            // Handle voice settings
            console.log('Voice settings selected');
        }
    };

    const renderOption = (item) => (
        <TouchableOpacity
            key={item.id}
            style={[styles.optionCard, { borderLeftColor: item.color }]}
            onPress={() => handleOptionPress(item)}
        >
            <View style={styles.optionContent}>
                <View style={[styles.iconContainer, { backgroundColor: item.color }]}>
                    <Text style={styles.icon}>{item.icon}</Text>
                </View>
                <View style={styles.optionText}>
                    <Text style={styles.optionTitle}>{item.title}</Text>
                    <Text style={styles.optionSubtitle}>{item.subtitle}</Text>
                </View>
            </View>
            <View style={styles.arrowContainer}>
                <Text style={styles.arrow}>›</Text>
            </View>
        </TouchableOpacity>
    );

    return (
        <View style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity
                    style={styles.backButton}
                    onPress={() => navigation.goBack()}
                >
                    <Text style={styles.backButtonText}>←</Text>
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Voice Assistant</Text>
                <View style={styles.placeholder} />
            </View>

            <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
                {/* Recording Section */}
                <View style={styles.recordingSection}>
                    <Text style={styles.recordingTitle}>Voice Recording</Text>
                    
                    {/* Recording Status */}
                    <View style={styles.recordingStatus}>
                        {voiceRecording && (
                            <View style={styles.recordingActive}>
                                <View style={styles.recordingIndicator} />
                                <Text style={styles.recordingText}>Recording... {formatDuration(recordingDuration)}</Text>
                            </View>
                        )}
                        {voiceProcessing && (
                            <View style={styles.transcribingStatus}>
                                <ActivityIndicator size="small" color="#007AFF" />
                                <Text style={styles.transcribingText}>Processing audio...</Text>
                            </View>
                        )}
                    </View>

                    {/* Recording Button */}
                    <TouchableOpacity
                        style={[
                            styles.recordButton,
                            voiceRecording ? styles.recordButtonActive : styles.recordButtonInactive
                        ]}
                        onPress={toggleRecording}
                        disabled={voiceProcessing}
                    >
                        <Text style={styles.recordButtonText}>
                            {voiceRecording ? '⏹ STOP' : '🎙 RECORD'}
                        </Text>
                    </TouchableOpacity>

                    <Text style={styles.recordHelperText}>
                        {voiceRecording ? 'Tap to stop recording' : 'Tap to start recording'}
                    </Text>
                </View>

                {/* Welcome Section */}
                <View style={styles.welcomeSection}>
                    <Text style={styles.welcomeTitle}>Voice Assistant</Text>
                    <Text style={styles.welcomeSubtitle}>
                        Control your app with voice commands and recordings
                    </Text>
                </View>

                {/* Options */}
                <View style={styles.optionsContainer}>
                    {assistOptions.map(renderOption)}
                </View>

                {/* Quick Tips */}
                <View style={styles.tipsSection}>
                    <Text style={styles.tipsTitle}>Voice Assistant Tips</Text>
                    <View style={styles.tipItem}>
                        <Text style={styles.tipText}>🎙 Tap to start voice recording</Text>
                    </View>
                    <View style={styles.tipItem}>
                        <Text style={styles.tipText}>🗣️ Use voice commands for quick actions</Text>
                    </View>
                    <View style={styles.tipItem}>
                        <Text style={styles.tipText}>⚙️ Customize voice recognition settings</Text>
                    </View>
                </View>
            </ScrollView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F5F5F7',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingVertical: 12,
        backgroundColor: '#FFFFFF',
        borderBottomWidth: 1,
        borderBottomColor: '#E5E5E7',
    },
    backButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: '#F0F0F0',
        justifyContent: 'center',
        alignItems: 'center',
    },
    backButtonText: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#007AFF',
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#000000',
    },
    placeholder: {
        width: 40,
    },
    content: {
        flex: 1,
        paddingHorizontal: 16,
    },
    recordingSection: {
        backgroundColor: '#FFFFFF',
        borderRadius: 12,
        padding: 20,
        marginTop: 16,
        marginBottom: 16,
        alignItems: 'center',
    },
    recordingTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#000000',
        marginBottom: 20,
    },
    recordingStatus: {
        minHeight: 40,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 20,
    },
    recordingActive: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FFE5E5',
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 20,
    },
    recordingIndicator: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: '#FF3B30',
        marginRight: 8,
    },
    recordingText: {
        fontSize: 14,
        color: '#FF3B30',
        fontWeight: '600',
    },
    transcribingStatus: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#E5F3FF',
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 20,
    },
    transcribingText: {
        fontSize: 14,
        color: '#007AFF',
        fontWeight: '600',
        marginLeft: 8,
    },
    recordButton: {
        width: 120,
        height: 120,
        borderRadius: 60,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 16,
        shadowColor: '#000',
        shadowOffset: {
            width: 0,
            height: 4,
        },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 8,
    },
    recordButtonInactive: {
        backgroundColor: '#007AFF',
    },
    recordButtonActive: {
        backgroundColor: '#FF3B30',
    },
    recordButtonText: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#FFFFFF',
    },
    recordHelperText: {
        fontSize: 14,
        color: '#8E8E93',
        textAlign: 'center',
    },
    welcomeSection: {
        backgroundColor: '#FFFFFF',
        borderRadius: 12,
        padding: 20,
        marginTop: 16,
        marginBottom: 16,
        alignItems: 'center',
    },
    welcomeTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#000000',
        marginBottom: 8,
    },
    welcomeSubtitle: {
        fontSize: 16,
        color: '#8E8E93',
        textAlign: 'center',
        lineHeight: 22,
    },
    optionsContainer: {
        marginBottom: 16,
    },
    optionCard: {
        backgroundColor: '#FFFFFF',
        borderRadius: 12,
        marginBottom: 12,
        borderLeftWidth: 4,
        shadowColor: '#000',
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: 0.1,
        shadowRadius: 3.84,
        elevation: 5,
    },
    optionContent: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
    },
    iconContainer: {
        width: 50,
        height: 50,
        borderRadius: 25,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 16,
    },
    icon: {
        fontSize: 24,
    },
    optionText: {
        flex: 1,
    },
    optionTitle: {
        fontSize: 18,
        fontWeight: '600',
        color: '#000000',
        marginBottom: 4,
    },
    optionSubtitle: {
        fontSize: 14,
        color: '#8E8E93',
    },
    arrowContainer: {
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 8,
    },
    arrow: {
        fontSize: 24,
        color: '#C7C7CC',
        fontWeight: 'bold',
    },
    tipsSection: {
        backgroundColor: '#FFFFFF',
        borderRadius: 12,
        padding: 20,
        marginBottom: 16,
    },
    tipsTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#000000',
        marginBottom: 16,
    },
    tipItem: {
        marginBottom: 12,
    },
    tipText: {
        fontSize: 14,
        color: '#8E8E93',
        lineHeight: 20,
    },
});

export default VoiceAssistScreen;
