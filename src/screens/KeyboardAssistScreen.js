import { useEffect, useState } from 'react';
import {
    Alert,
    Dimensions,
    ScrollView,
    StyleSheet,
    Switch,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import AccessibilityService from '../services/AccessibilityService';
import OverlayService from '../services/OverlayService';
import SpeechRecognitionService from '../services/SpeechRecognitionService';

const { width, height } = Dimensions.get('window');

const KeyboardAssistScreen = ({ navigation }) => {
    const [text, setText] = useState('');
    const [isListening, setIsListening] = useState(false);
    const [globalAssistantEnabled, setGlobalAssistantEnabled] = useState(false);
    const [permissionStatus, setPermissionStatus] = useState({
        accessibility: false,
        overlay: false,
        audio: false,
    });
    const [isLoading, setIsLoading] = useState(false);
    const [isInitialized, setIsInitialized] = useState(false);
    
    // Safe area insets for proper layout
    const insets = useSafeAreaInsets();

    // Initialize services and check permissions
    useEffect(() => {
        if (!isInitialized) {
            initializeServices();
            setIsInitialized(true);
            
            // Initialize AppState monitoring for permission sync
            AccessibilityService.initializeAppStateMonitoring();
        }
        
        // Set up service listeners
        const accessibilityListener = (event, data) => {
            handleAccessibilityEvent(event, data);
        };
        
        const overlayListener = (event, data) => {
            handleOverlayEvent(event, data);
        };
        
        const speechListener = (event, data) => {
            handleSpeechEvent(event, data);
        };
        
        AccessibilityService.addListener(accessibilityListener);
        OverlayService.addListener(overlayListener);
        SpeechRecognitionService.addListener(speechListener);
        
        return () => {
            AccessibilityService.removeListener(accessibilityListener);
            OverlayService.removeListener(overlayListener);
            SpeechRecognitionService.removeListener(speechListener);
            AccessibilityService.cleanup();
        };
    }, [isInitialized]);

    const initializeServices = async () => {
        try {
            setIsLoading(true);
            console.log('🚀 Initializing Global Assistant services...');
            
            // Initialize speech recognition
            await SpeechRecognitionService.initialize();
            console.log('🎤 Speech recognition initialized');
            
            // Check current permission status with debouncing
            const accessibilityEnabled = await AccessibilityService.isAccessibilityServiceEnabled();
            console.log('♿ Accessibility enabled:', accessibilityEnabled);
            
            // Use debounced overlay permission check
            const overlayEnabled = await AccessibilityService.checkOverlayPermission();
            console.log('🪟 Overlay permission:', overlayEnabled);
            
            const overlayState = OverlayService.getState();
            console.log('🎯 Overlay service state:', overlayState);
            
            // Update permission status
            const newPermissionStatus = {
                accessibility: accessibilityEnabled,
                overlay: overlayEnabled || overlayState.isActive,
                audio: true, // Assuming audio permission is granted after initialization
            };
            setPermissionStatus(newPermissionStatus);
            
            // Determine if global assistant should be enabled
            const shouldBeEnabled = accessibilityEnabled && (overlayEnabled || overlayState.isActive);
            console.log('🔧 Global assistant should be enabled:', shouldBeEnabled);
            
            setGlobalAssistantEnabled(shouldBeEnabled);
            
            console.log('✅ Services initialization completed');
            
        } catch (error) {
            console.error('❌ Error initializing services:', error);
            Alert.alert('Error', 'Failed to initialize global assistant services');
        } finally {
            setIsLoading(false);
        }
    };

    const handleAccessibilityEvent = (event, data) => {
        console.log('Accessibility event:', event, data);
        
        if (event === 'stateChanged') {
            setPermissionStatus(prev => ({
                ...prev,
                accessibility: data.enabled
            }));
        } else if (event === 'permissionChanged') {
            // Handle permission changes from AppState monitoring
            console.log('🔄 Permission status changed:', data);
            setPermissionStatus(prev => ({
                ...prev,
                overlay: data.overlay,
                accessibility: data.accessibility,
            }));
            
            // Update global assistant enabled state based on new permissions
            const shouldBeEnabled = data.accessibility && data.overlay;
            setGlobalAssistantEnabled(shouldBeEnabled);
            
            console.log('🔄 Global assistant state updated:', shouldBeEnabled);
        }
    };

    // Manual permission refresh for debugging
    const handleManualPermissionRefresh = async () => {
        try {
            setIsLoading(true);
            console.log('🔄 Manual permission refresh triggered...');
            
            // Force debounced permission refresh
            const refreshedOverlayPermission = await AccessibilityService.debouncedPermissionCheck();
            
            console.log('🔄 Manual refresh result:', refreshedOverlayPermission);
            
            Alert.alert(
                'Permission Refresh',
                `Overlay permission: ${refreshedOverlayPermission ? 'Granted' : 'Not Granted'}\n\nMethod: Native PermissionModule`,
                [{ text: 'OK' }]
            );
            
        } catch (error) {
            console.error('❌ Error during manual permission refresh:', error);
            Alert.alert('Error', 'Failed to refresh permissions');
        } finally {
            setIsLoading(false);
        }
    };

    const handleOverlayEvent = (event, data) => {
        console.log('Overlay event:', event, data);
        if (event === 'fabClick') {
            // Start voice recognition when FAB is clicked
            startVoiceRecognition();
        }
    };

    const handleSpeechEvent = (event, data) => {
        console.log('Speech event:', event, data);
        
        if (event === 'startListening') {
            setIsListening(true);
        } else if (event === 'stopListening') {
            setIsListening(false);
        } else if (event === 'speechResult') {
            // Use global text injection workflow
            handleGlobalTextInjection(data.text);
            setIsListening(false);
        }
    };

    const handleGlobalTextInjection = async (transcribedText) => {
        try {
            console.log('🎯 Handling global text injection:', transcribedText);
            
            // Only perform global injection if assistant is enabled
            if (!globalAssistantEnabled) {
                console.log('⚠️ Global assistant not enabled, using local injection');
                // Fallback to local text input
                setText(prevText => prevText + ' ' + transcribedText);
                return;
            }
            
            // Perform global text injection
            const injectionSuccess = await AccessibilityService.performGlobalTextInjection(transcribedText);
            
            if (injectionSuccess) {
                console.log('✅ Global text injection successful');
                Alert.alert(
                    'Text Injected',
                    `"${transcribedText}" has been inserted into the active field.`,
                    [{ text: 'OK' }]
                );
            } else {
                console.warn('⚠️ Global injection failed, falling back to local');
                // Fallback to local text input
                setText(prevText => prevText + ' ' + transcribedText);
            }
            
        } catch (error) {
            console.error('❌ Error in global text injection:', error);
            // Fallback to local text input
            setText(prevText => prevText + ' ' + transcribedText);
        }
    };

    const startVoiceRecognition = async () => {
        try {
            await SpeechRecognitionService.startListening();
        } catch (error) {
            console.error('Error starting voice recognition:', error);
            Alert.alert('Error', 'Failed to start voice recognition');
        }
    };

    const injectTextIntoActiveField = async (text) => {
        try {
            console.log('🎯 Starting text injection process:', text);
            
            // Check if accessibility service is enabled
            if (!permissionStatus.accessibility) {
                console.error('❌ Accessibility service not enabled');
                Alert.alert('Error', 'Accessibility service is not enabled. Please enable it in settings.');
                return;
            }
            
            // Find focused input field
            const focusedField = await AccessibilityService.findFocusedInputField();
            console.log('🔍 Focused field found:', focusedField);
            
            if (!focusedField) {
                console.warn('⚠️ No focused input field found');
                Alert.alert('Warning', 'No active input field detected. Please tap on a text field first.');
                return;
            }
            
            // Inject text using ACTION_SET_TEXT
            const success = await AccessibilityService.injectText(text);
            
            if (success) {
                console.log('✅ Text injected successfully:', text);
                
                // Show success feedback
                Alert.alert(
                    'Text Injected',
                    `"${text}" has been inserted into the active field.`,
                    [{ text: 'OK' }]
                );
            } else {
                console.error('❌ Text injection failed');
                Alert.alert('Error', 'Failed to inject text. Please try again.');
            }
            
        } catch (error) {
            console.error('❌ Error injecting text:', error);
            console.error('🐛 Stack trace:', error.stack);
            Alert.alert('Error', 'Failed to inject text: ' + error.message);
        }
    };

    const toggleGlobalAssistant = async (enabled) => {
        if (enabled) {
            // Request permissions when enabling
            const success = await requestPermissions();
            if (success) {
                await enableGlobalAssistant();
            } else {
                setGlobalAssistantEnabled(false);
            }
        } else {
            await disableGlobalAssistant();
        }
    };

    const requestPermissions = async () => {
        try {
            // Request overlay permission
            const overlayGranted = await AccessibilityService.requestOverlayPermission();
            if (!overlayGranted) {
                return false;
            }

            // Request accessibility permission
            const accessibilityGranted = await AccessibilityService.requestAccessibilityPermission();
            if (!accessibilityGranted) {
                return false;
            }

            return true;
        } catch (error) {
            console.error('Error requesting permissions:', error);
            return false;
        }
    };

    const enableGlobalAssistant = async () => {
        try {
            setIsLoading(true);
            console.log('🔧 Enabling Global Assistant...');
            
            // Initialize overlay service
            await OverlayService.initialize();
            console.log('🪟 Overlay service initialized');
            
            // Enable accessibility service with persistent state
            await AccessibilityService.setEnabled(true);
            console.log('♿ Accessibility service enabled');
            
            setGlobalAssistantEnabled(true);
            
            Alert.alert(
                'Global Assistant Enabled',
                'The floating voice assistant will appear when you open your keyboard in any app.',
                [{ text: 'OK' }]
            );
            
            console.log('✅ Global Assistant enabled successfully');
            
        } catch (error) {
            console.error('❌ Error enabling global assistant:', error);
            Alert.alert('Error', 'Failed to enable global assistant');
            setGlobalAssistantEnabled(false);
        } finally {
            setIsLoading(false);
        }
    };

    const disableGlobalAssistant = async () => {
        try {
            setIsLoading(true);
            console.log('🔧 Disabling Global Assistant...');
            
            // Destroy overlay
            await OverlayService.destroy();
            console.log('🪟 Overlay service destroyed');
            
            // Disable accessibility service with persistent state
            await AccessibilityService.setEnabled(false);
            console.log('♿ Accessibility service disabled');
            
            setGlobalAssistantEnabled(false);
            
            console.log('✅ Global Assistant disabled successfully');
            
        } catch (error) {
            console.error('❌ Error disabling global assistant:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const keyboardOptions = [
        {
            id: 1,
            title: 'Global Voice Assistant',
            subtitle: 'System-wide voice typing in any app',
            icon: '🌐',
            action: 'global',
            color: globalAssistantEnabled ? '#34C759' : '#8E8E93',
            enabled: globalAssistantEnabled,
        },
        {
            id: 2,
            title: 'Voice Typing',
            subtitle: 'Convert speech to text',
            icon: '🎙',
            action: 'voice',
            color: '#007AFF',
        },
        {
            id: 3,
            title: 'Text Templates',
            subtitle: 'Use predefined text templates',
            icon: '📝',
            action: 'templates',
            color: '#34C759',
        },
        {
            id: 4,
            title: 'Keyboard Settings',
            subtitle: 'Customize typing preferences',
            icon: '⚙️',
            action: 'settings',
            color: '#8E8E93',
        },
    ];

    const handleOptionPress = (option) => {
        if (option.action === 'voice') {
            setIsListening(!isListening);
            if (!isListening) {
                startVoiceRecognition();
            } else {
                SpeechRecognitionService.stopListening();
            }
        } else if (option.action === 'global') {
            // Toggle is handled by the switch
            console.log('Global assistant option pressed');
        } else {
            console.log(`${option.action} selected`);
        }
    };

    const renderOption = (item) => (
        <TouchableOpacity
            key={item.id}
            style={[styles.optionCard, { borderLeftColor: item.color, opacity: item.enabled === false ? 0.6 : 1 }]}
            onPress={() => handleOptionPress(item)}
            disabled={item.enabled === false}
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
            {item.action === 'global' ? (
                <View style={styles.switchContainer}>
                    <Switch
                        value={globalAssistantEnabled}
                        onValueChange={toggleGlobalAssistant}
                        disabled={isLoading}
                    />
                </View>
            ) : (
                <View style={styles.arrowContainer}>
                    <Text style={styles.arrow}>›</Text>
                </View>
            )}
        </TouchableOpacity>
    );

    return (
        <SafeAreaView style={[styles.container, { paddingTop: insets.top }]}>
            {/* Header with safe area */}
            <View style={[styles.header, { paddingHorizontal: 16 + insets.left }]}>
                <TouchableOpacity
                    style={styles.backButton}
                    onPress={() => navigation.goBack()}
                >
                    <Text style={styles.backButtonText}>←</Text>
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Keyboard Assistant</Text>
                <View style={styles.placeholder} />
            </View>

            <ScrollView 
                style={styles.content} 
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{ paddingBottom: insets.bottom + 20 }}
            >
                {/* Global Assistant Toggle */}
                <View style={styles.globalAssistantSection}>
                    <Text style={styles.sectionTitle}>Global Keyboard Assistant</Text>
                    <View style={styles.toggleContainer}>
                        <View style={styles.toggleText}>
                            <Text style={styles.toggleTitle}>Enable System-Wide Assistant</Text>
                            <Text style={styles.toggleSubtitle}>
                                Use voice typing in any app with floating assistant
                            </Text>
                        </View>
                        <Switch
                            value={globalAssistantEnabled}
                            onValueChange={toggleGlobalAssistant}
                            disabled={isLoading}
                        />
                    </View>
                    
                    {/* Permission Status */}
                    <View style={styles.permissionStatus}>
                        <View style={styles.permissionHeader}>
                            <Text style={styles.permissionTitle}>Permission Status:</Text>
                            <TouchableOpacity
                                style={styles.refreshButton}
                                onPress={handleManualPermissionRefresh}
                                disabled={isLoading}
                            >
                                <Text style={styles.refreshButtonText}>🔄</Text>
                            </TouchableOpacity>
                        </View>
                        <View style={styles.permissionItem}>
                            <Text style={styles.permissionLabel}>Accessibility:</Text>
                            <Text style={[
                                styles.permissionValue,
                                { color: permissionStatus.accessibility ? '#34C759' : '#FF3B30' }
                            ]}>
                                {permissionStatus.accessibility ? 'Granted' : 'Required'}
                            </Text>
                        </View>
                        <View style={styles.permissionItem}>
                            <Text style={styles.permissionLabel}>Overlay:</Text>
                            <Text style={[
                                styles.permissionValue,
                                { color: permissionStatus.overlay ? '#34C759' : '#FF3B30' }
                            ]}>
                                {permissionStatus.overlay ? 'Granted' : 'Required'}
                            </Text>
                        </View>
                    </View>
                </View>

                {/* Text Input Section */}
                <View style={styles.textInputSection}>
                    <Text style={styles.textInputTitle}>Try Voice Typing</Text>
                    <TextInput
                        style={styles.textInput}
                        placeholder="Start typing or use voice input..."
                        placeholderTextColor="#8E8E93"
                        value={text}
                        onChangeText={setText}
                        multiline
                        textAlignVertical="top"
                    />
                    <TouchableOpacity
                        style={[
                            styles.voiceButton,
                            isListening && styles.voiceButtonActive
                        ]}
                        onPress={() => {
                            setIsListening(!isListening);
                            if (!isListening) {
                                startVoiceRecognition();
                            } else {
                                SpeechRecognitionService.stopListening();
                            }
                        }}
                    >
                        <Text style={styles.voiceButtonText}>
                            {isListening ? '🔴' : '🎙'}
                        </Text>
                    </TouchableOpacity>
                    {isListening && (
                        <Text style={styles.listeningText}>Listening...</Text>
                    )}
                </View>

                {/* Options */}
                <View style={styles.optionsContainer}>
                    <Text style={styles.optionsTitle}>Keyboard Features</Text>
                    {keyboardOptions.map(renderOption)}
                </View>

                {/* Quick Tips */}
                <View style={styles.tipsSection}>
                    <Text style={styles.tipsTitle}>Global Assistant Tips</Text>
                    <View style={styles.tipItem}>
                        <Text style={styles.tipText}>🌐 Enable global assistant to use voice typing in any app</Text>
                    </View>
                    <View style={styles.tipItem}>
                        <Text style={styles.tipText}>🎙 Floating button appears when keyboard is visible</Text>
                    </View>
                    <View style={styles.tipItem}>
                        <Text style={styles.tipText}>⚙️ Grant accessibility and overlay permissions for full functionality</Text>
                    </View>
                </View>
            </ScrollView>
        </SafeAreaView>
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
    globalAssistantSection: {
        backgroundColor: '#FFFFFF',
        borderRadius: 12,
        padding: 20,
        marginTop: 16,
        marginBottom: 16,
    },
    sectionTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#000000',
        marginBottom: 16,
    },
    toggleContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 16,
        paddingBottom: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#E5E5E7',
    },
    toggleText: {
        flex: 1,
        marginRight: 16,
    },
    toggleTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: '#000000',
        marginBottom: 4,
    },
    toggleSubtitle: {
        fontSize: 14,
        color: '#8E8E93',
        lineHeight: 20,
    },
    permissionStatus: {
        paddingTop: 8,
    },
    permissionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
    },
    refreshButton: {
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: '#F0F0F0',
        justifyContent: 'center',
        alignItems: 'center',
    },
    refreshButtonText: {
        fontSize: 16,
    },
    permissionTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: '#000000',
        marginBottom: 12,
    },
    permissionItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 8,
    },
    permissionLabel: {
        fontSize: 14,
        color: '#8E8E93',
    },
    permissionValue: {
        fontSize: 14,
        fontWeight: '600',
    },
    textInputSection: {
        backgroundColor: '#FFFFFF',
        borderRadius: 12,
        padding: 20,
        marginTop: 16,
        marginBottom: 16,
    },
    textInputTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#000000',
        marginBottom: 12,
    },
    textInput: {
        borderWidth: 1,
        borderColor: '#E5E5E7',
        borderRadius: 8,
        paddingHorizontal: 12,
        paddingVertical: 12,
        fontSize: 16,
        minHeight: 100,
        maxHeight: 150,
        marginBottom: 12,
        backgroundColor: '#F9F9F9',
    },
    voiceButton: {
        width: 50,
        height: 50,
        borderRadius: 25,
        backgroundColor: '#007AFF',
        justifyContent: 'center',
        alignItems: 'center',
        alignSelf: 'center',
        marginBottom: 8,
    },
    voiceButtonActive: {
        backgroundColor: '#FF3B30',
    },
    voiceButtonText: {
        fontSize: 20,
    },
    listeningText: {
        fontSize: 14,
        color: '#FF3B30',
        textAlign: 'center',
        fontStyle: 'italic',
    },
    optionsContainer: {
        marginBottom: 16,
    },
    optionsTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#000000',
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
    switchContainer: {
        paddingHorizontal: 8,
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

export default KeyboardAssistScreen;
