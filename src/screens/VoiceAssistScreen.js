import { useEffect, useRef, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Dimensions,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TextInput,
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
        transcriptionData: hookTranscriptionData, // Get the full transcription data from hook
        startRecording: startVoiceRecording,
        stopRecording: stopVoiceRecording,
        setText: setTranscriptionText,
    } = useVoice();

    // Local state for voice command workflow
    const [currentStep, setCurrentStep] = useState('recording'); // 'recording', 'review', 'executing'
    const [transcriptionData, setTranscriptionData] = useState(null);
    const [editedText, setEditedText] = useState('');
    const [isExecuting, setIsExecuting] = useState(false);
    const [recordingDuration, setRecordingDuration] = useState(0);
    const intervalRef = useRef(null);

    // Update transcription data when hook transcription data changes
    useEffect(() => {
        if (hookTranscriptionData && voiceProcessing === false && currentStep === 'recording') {
            console.log('🎯 Real transcription data received from hook:', JSON.stringify(hookTranscriptionData, null, 2));
            
            // Validate that we have the required fields
            if (hookTranscriptionData.voiceAssetId && hookTranscriptionData.refinedTranscript) {
                setTranscriptionData(hookTranscriptionData);
                setEditedText(hookTranscriptionData.refinedTranscript);
                setCurrentStep('review');
                console.log('✅ Transcription completed, moving to review step');
                console.log('📝 Transcription data:', JSON.stringify(hookTranscriptionData, null, 2));
            } else {
                console.log('⚠️ Transcription data missing required fields:', JSON.stringify({
                    hasVoiceAssetId: !!hookTranscriptionData.voiceAssetId,
                    hasRefinedTranscript: !!hookTranscriptionData.refinedTranscript,
                    availableFields: Object.keys(hookTranscriptionData),
                }, null, 2));
                
                // Still move to review but with error handling
                setTranscriptionData({
                    voiceAssetId: "temp-id",
                    rawTranscript: transcriptionText,
                    refinedTranscript: transcriptionText,
                    confidence: 0.9,
                    detectedLanguage: "english"
                });
                setEditedText(transcriptionText);
                setCurrentStep('review');
            }
        }
    }, [hookTranscriptionData, voiceProcessing, currentStep, transcriptionText]);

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
            setCurrentStep('recording');
            setRecordingDuration(0);
            setTranscriptionData(null);
            setEditedText('');
            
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
            
        } catch (error) {
            console.error('❌ Error stopping recording:', error);
            Alert.alert('Error', 'Failed to stop recording');
        } finally {
            setRecordingDuration(0);
        }
    };

    // Execute the voice command
    const executeCommand = async () => {
        if (!transcriptionData || !editedText.trim()) {
            Alert.alert('Error', 'No command to execute.');
            return;
        }

        try {
            console.log('🚀 Executing voice command...');
            setCurrentStep('executing');
            setIsExecuting(true);

            // Use our enhanced executeVoiceCommand function with change detection
            const transcriptData = {
                rawTranscript: transcriptionData.rawTranscript,
                refinedTranscript: editedText.trim(),
                voiceAssetId: transcriptionData.voiceAssetId,
            };

            console.log('📤 Calling executeVoiceCommand with transcript data:', transcriptData);

            // Import and use our API function
            const { executeVoiceCommand } = require('../api');
            const result = await executeVoiceCommand(transcriptData);

            if (result.success) {
                console.log('✅ Command executed successfully:', result.data);
                Alert.alert('Success', 'Command executed successfully!');
                resetWorkflow();
            } else {
                throw new Error(result.error || 'Execution failed');
            }

        } catch (error) {
            console.error('❌ Command execution failed:', error);
            const errorMessage = error.message || 'Failed to execute command. Please try again.';
            Alert.alert('Execution Failed', errorMessage, [{ text: 'OK' }]);
            setCurrentStep('review');
        } finally {
            setIsExecuting(false);
        }
    };

    // Cancel the review and reset workflow
    const cancelReview = () => {
        resetWorkflow();
    };

    // Reset the entire workflow
    const resetWorkflow = () => {
        setCurrentStep('recording');
        setTranscriptionData(null);
        setEditedText('');
        setIsExecuting(false);
        setTranscriptionText('');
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

    return (
        <View style={styles.container}>
            <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
            
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity
                    style={styles.backButton}
                    onPress={() => navigation.goBack()}
                    activeOpacity={0.6}
                >
                    <Text style={styles.backButtonText}>←</Text>
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Voice Commands</Text>
                <View style={styles.placeholder} />
            </View>

            <KeyboardAvoidingView 
                style={styles.keyboardContainer}
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
            >
                <ScrollView 
                    style={styles.content} 
                    showsVerticalScrollIndicator={false}
                    keyboardShouldPersistTaps="handled"
                    contentContainerStyle={styles.scrollContent}
                >
                    {/* Step 1: Recording */}
                    {currentStep === 'recording' && (
                        <View style={styles.stepContainer}>
                            <View style={styles.stepHeader}>
                                <View style={styles.stepIndicator}>
                                    <Text style={styles.stepIndicatorText}>1</Text>
                                </View>
                                <Text style={styles.stepTitle}>Record Your Command</Text>
                            </View>
                            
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
                                        <Text style={styles.transcribingText}>Transcribing audio...</Text>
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
                                activeOpacity={0.8}
                            >
                                <View style={styles.recordButtonContent}>
                                    <Text style={styles.recordButtonIcon}>
                                        {voiceRecording ? '⏹' : '🎙️'}
                                    </Text>
                                    <Text style={styles.recordButtonText}>
                                        {voiceRecording ? 'STOP' : 'RECORD'}
                                    </Text>
                                </View>
                            </TouchableOpacity>

                            <Text style={styles.recordHelperText}>
                                {voiceRecording ? 'Tap to stop recording' : 'Tap to start recording'}
                            </Text>
                        </View>
                    )}

                    {/* Step 2: Review and Edit */}
                    {currentStep === 'review' && transcriptionData && (
                        <View style={styles.stepContainer}>
                            <View style={styles.stepHeader}>
                                <View style={styles.stepIndicator}>
                                    <Text style={styles.stepIndicatorText}>2</Text>
                                </View>
                                <Text style={styles.stepTitle}>Review & Edit Command</Text>
                            </View>
                            
                            {/* Transcription Info */}
                            <View style={styles.infoCard}>
                                <View style={styles.infoRow}>
                                    <Text style={styles.infoLabel}>Confidence:</Text>
                                    <View style={styles.confidenceBadge}>
                                        <Text style={styles.confidenceText}>
                                            {Math.round(transcriptionData.confidence * 100)}%
                                        </Text>
                                    </View>
                                </View>
                                <View style={styles.infoRow}>
                                    <Text style={styles.infoLabel}>Language:</Text>
                                    <Text style={styles.infoValue}>
                                        {transcriptionData.detectedLanguage}
                                    </Text>
                                </View>
                                <View style={styles.infoRow}>
                                    <Text style={styles.infoLabel}>Voice Asset ID:</Text>
                                    <Text style={styles.infoValue} numberOfLines={1}>
                                        {transcriptionData.voiceAssetId}
                                    </Text>
                                </View>
                            </View>

                            {/* Original Transcript */}
                            <View style={styles.section}>
                                <Text style={styles.sectionTitle}>Original Transcript:</Text>
                                <View style={styles.originalTextContainer}>
                                    <Text style={styles.originalText}>
                                        {transcriptionData.rawTranscript}
                                    </Text>
                                </View>
                            </View>

                            {/* Editable Command */}
                            <View style={styles.section}>
                                <Text style={styles.sectionTitle}>Edit Command:</Text>
                                <TextInput
                                    style={styles.textInput}
                                    value={editedText}
                                    onChangeText={setEditedText}
                                    multiline
                                    placeholder="Edit your command here..."
                                    placeholderTextColor="#8E8E93"
                                    autoFocus
                                />
                            </View>

                            {/* Action Buttons */}
                            <View style={styles.buttonContainer}>
                                <TouchableOpacity
                                    style={styles.cancelButton}
                                    onPress={cancelReview}
                                    disabled={isExecuting}
                                    activeOpacity={0.8}
                                >
                                    <Text style={styles.cancelButtonText}>Cancel</Text>
                                </TouchableOpacity>
                                
                                <TouchableOpacity
                                    style={[
                                        styles.executeButton,
                                        (!editedText.trim() || isExecuting) && styles.executeButtonDisabled,
                                    ]}
                                    onPress={executeCommand}
                                    disabled={!editedText.trim() || isExecuting}
                                    activeOpacity={0.8}
                                >
                                    {isExecuting ? (
                                        <ActivityIndicator size="small" color="#FFFFFF" />
                                    ) : (
                                        <Text style={styles.executeButtonText}>Send Command</Text>
                                    )}
                                </TouchableOpacity>
                            </View>
                        </View>
                    )}

                    {/* Step 3: Executing */}
                    {currentStep === 'executing' && (
                        <View style={styles.stepContainer}>
                            <View style={styles.stepHeader}>
                                <View style={styles.stepIndicator}>
                                    <Text style={styles.stepIndicatorText}>3</Text>
                                </View>
                                <Text style={styles.stepTitle}>Executing Command</Text>
                            </View>
                            
                            <View style={styles.executingContent}>
                                <ActivityIndicator size="large" color="#34C759" style={styles.spinner} />
                                <Text style={styles.processingText}>
                                    Sending your command to the server. Please wait...
                                </Text>
                            </View>
                        </View>
                    )}

                    {/* Reset Button */}
                    {currentStep === 'review' && (
                        <TouchableOpacity 
                            style={styles.resetButton} 
                            onPress={resetWorkflow}
                            activeOpacity={0.6}
                        >
                            <Text style={styles.resetButtonText}>Start New Recording</Text>
                        </TouchableOpacity>
                    )}
                </ScrollView>
            </KeyboardAvoidingView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F8F9FA',
    },
    keyboardContainer: {
        flex: 1,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        paddingVertical: 16,
        backgroundColor: '#FFFFFF',
        borderBottomWidth: 1,
        borderBottomColor: '#E5E5EA',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
        elevation: 2,
    },
    backButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: '#F2F2F7',
        justifyContent: 'center',
        alignItems: 'center',
    },
    backButtonText: {
        fontSize: 18,
        fontWeight: '600',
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
    },
    scrollContent: {
        padding: 20,
        paddingBottom: 40,
    },
    stepContainer: {
        marginBottom: 32,
    },
    stepHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 24,
    },
    stepIndicator: {
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: '#007AFF',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    stepIndicatorText: {
        fontSize: 16,
        fontWeight: '600',
        color: '#FFFFFF',
    },
    stepTitle: {
        fontSize: 20,
        fontWeight: '600',
        color: '#1C1C1E',
    },
    recordingStatus: {
        marginBottom: 32,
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
    infoCard: {
        backgroundColor: '#F2F2F7',
        borderRadius: 12,
        padding: 16,
        marginBottom: 20,
    },
    infoRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 8,
    },
    infoLabel: {
        fontSize: 14,
        color: '#8E8E93',
        fontWeight: '500',
    },
    infoValue: {
        fontSize: 14,
        color: '#1D1D1F',
        fontWeight: '600',
        flex: 1,
        textAlign: 'right',
        marginLeft: 10,
    },
    section: {
        marginBottom: 20,
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: '#1D1D1F',
        marginBottom: 8,
    },
    originalText: {
        fontSize: 14,
        color: '#8E8E93',
        lineHeight: 20,
        backgroundColor: '#F2F2F7',
        padding: 12,
        borderRadius: 8,
    },
    textInput: {
        borderWidth: 1,
        borderColor: '#E1E4E8',
        borderRadius: 8,
        padding: 16,
        fontSize: 16,
        minHeight: 100,
        textAlignVertical: 'top',
        backgroundColor: '#FAFBFC',
        color: '#1D1D1F',
    },
    buttonContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: 20,
    },
    cancelButton: {
        flex: 1,
        backgroundColor: '#F2F2F7',
        borderWidth: 1,
        borderColor: '#E1E4E8',
        borderRadius: 12,
        paddingVertical: 16,
        alignItems: 'center',
        marginRight: 12,
    },
    cancelButtonText: {
        fontSize: 16,
        color: '#8E8E93',
        fontWeight: '600',
    },
    executeButton: {
        flex: 2,
        backgroundColor: '#007AFF',
        borderRadius: 12,
        paddingVertical: 16,
        alignItems: 'center',
    },
    executeButtonDisabled: {
        backgroundColor: '#C7C7CC',
    },
    executeButtonText: {
        fontSize: 16,
        color: '#FFFFFF',
        fontWeight: '600',
    },
    spinner: {
        marginVertical: 20,
    },
    processingText: {
        fontSize: 16,
        color: '#8E8E93',
        textAlign: 'center',
        lineHeight: 22,
    },
    resetButton: {
        backgroundColor: '#F2F2F7',
        borderRadius: 12,
        paddingVertical: 16,
        alignItems: 'center',
        marginTop: 20,
    },
    resetButtonText: {
        fontSize: 16,
        color: '#007AFF',
        fontWeight: '600',
    },
});

export default VoiceAssistScreen;
