import { useEffect, useState } from 'react';
import {
    Alert,
    DeviceEventEmitter,
    Dimensions,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';
import { permissionBridge } from '../services/PermissionBridge';
const { width, height } = Dimensions.get('window');

const KeyboardAssistScreen = ({ navigation }) => {
    const [text, setText] = useState('');
    const [isListening, setIsListening] = useState(false);
    const [globalAssistantEnabled, setGlobalAssistantEnabled] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [overlayGranted, setOverlayGranted] = useState(false);
    const [overlayLoading, setOverlayLoading] = useState(true);

    /**
     * Check overlay permission on mount
     */
    useEffect(() => {
        const checkPermissions = async () => {
            try {
                setOverlayLoading(true);
                const result = await permissionBridge.checkOverlayPermission();
                setOverlayGranted(result.granted);
            } catch (error) {
                console.error('Failed to check overlay permission:', error);
                setOverlayGranted(false);
            } finally {
                setOverlayLoading(false);
            }
        };

        checkPermissions();
    }, []);

    /**
     * Request overlay permission
     */
    const requestPermission = async () => {
        try {
            const result = await permissionBridge.requestOverlayPermission();
            if (result.granted) {
                setOverlayGranted(true);
            }
            return result;
        } catch (error) {
            console.error('Failed to request overlay permission:', error);
            Alert.alert('Error', 'Failed to request overlay permission.');
            return { granted: false };
        }
    };

    /**
     * Check permission (for compatibility with existing code)
     */
    const checkPermission = async (force = false) => {
        try {
            const result = await permissionBridge.checkOverlayPermission();
            setOverlayGranted(result.granted);
            return result;
        } catch (error) {
            console.error('Failed to check overlay permission:', error);
            return { granted: false };
        }
    };

    /**
     * Initial permission check on mount
     */
    useEffect(() => {
        const sub = DeviceEventEmitter.addListener(
            'OverlayPermissionChanged',
            (event) => {
                console.log('🔔 Overlay permission changed:', event.granted);
            }
        );

        return () => sub.remove();
    }, []);

    const requestOverlay = async () => {
        await requestPermission();
    };
    /**
     * Enable / Disable Global Assistant
     */
    const toggleGlobalAssistant = async (enable) => {
        setIsLoading(true);

        try {
            if (enable) {
                // Always force a fresh OS-level check
                const result = await checkPermission(true);

                if (result.granted) {
                    setGlobalAssistantEnabled(true);
                } else {
                    await requestPermission();
                    Alert.alert(
                        'Overlay Permission Required',
                        'Please enable overlay permission and return to the app.'
                    );
                }
            } else {
                setGlobalAssistantEnabled(false);
            }
        } catch (err) {
            console.error(err);
            Alert.alert('Error', 'Failed to update assistant state');
        } finally {
            setIsLoading(false);
        }
    };

    /**
     * Start Voice Listening
     */
    const startListening = async () => {
        if (!overlayGranted) {
            Alert.alert(
                'Permission Required',
                'Overlay permission is required to start listening.'
            );
            return;
        }

        setIsListening(true);
        console.log('🎤 Listening started');
        // TODO: Start speech recognition / overlay service
    };

    /**
     * Stop Voice Listening
     */
    const stopListening = () => {
        setIsListening(false);
        console.log('🛑 Listening stopped');
        // TODO: Stop speech recognition / overlay service
    };

    return (
        <View style={styles.container}>
            <StatusBar barStyle="dark-content" backgroundColor="#ffffff" />

            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()}>
                    <Text style={styles.backArrow}>←</Text>
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Keyboard Assist</Text>
                <View style={{ width: 40 }} />
            </View>

            <ScrollView style={styles.content}>
                {/* Permission Status */}
                <View style={styles.statusContainer}>
                    <View style={styles.statusRow}>
                        <View
                            style={[
                                styles.statusDot,
                                { backgroundColor: overlayGranted ? '#34C759' : '#FF3B30' },
                            ]}
                        />
                        <Text style={styles.statusText}>
                            Overlay Permission:{' '}
                            {overlayGranted ? 'Granted' : 'Not Granted'}
                        </Text>
                    </View>

                    <Text style={styles.statusText}>
                        Global Assistant:{' '}
                        {globalAssistantEnabled ? 'Enabled' : 'Disabled'}
                    </Text>
                </View>

                {/* Text Input */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Voice Input</Text>
                    <TextInput
                        style={styles.textInput}
                        value={text}
                        onChangeText={setText}
                        placeholder="Type or dictate text..."
                        multiline
                        editable={!isListening}
                    />
                </View>

                {/* Controls */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Controls</Text>

                    <View style={styles.buttonRow}>
                        <TouchableOpacity
                            style={[
                                styles.button,
                                { backgroundColor: isListening ? '#FF3B30' : '#34C759' },
                            ]}
                            onPress={isListening ? stopListening : startListening}
                            disabled={!overlayGranted}
                        >
                            <Text style={styles.buttonText}>
                                {isListening ? 'Stop' : 'Start'} Listening
                            </Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={[
                                styles.button,
                                {
                                    backgroundColor: globalAssistantEnabled
                                        ? '#FF3B30'
                                        : '#007AFF',
                                },
                            ]}
                            onPress={() =>
                                toggleGlobalAssistant(!globalAssistantEnabled)
                            }
                            disabled={isLoading || overlayLoading}
                        >
                            <Text style={styles.buttonText}>
                                {globalAssistantEnabled ? 'Disable' : 'Enable'} Assistant
                            </Text>
                        </TouchableOpacity>
                    </View>
                </View>

                {/* Instructions */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Instructions</Text>
                    <Text style={styles.instructions}>
                        1. Enable overlay permission{'\n'}
                        2. Enable accessibility service (if required){'\n'}
                        3. Start listening to dictate text anywhere{'\n\n'}
                        Overlay permission is mandatory for floating UI.
                    </Text>
                </View>
            </ScrollView>
        </View>
    );
};

export default KeyboardAssistScreen;

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f5f5f5' },

    header: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
        backgroundColor: '#ffffff',
        borderBottomWidth: 1,
        borderBottomColor: '#e0e0e0',
    },

    backArrow: { fontSize: 24, color: '#007AFF' },

    headerTitle: {
        flex: 1,
        textAlign: 'center',
        fontSize: 20,
        fontWeight: 'bold',
        color: '#333',
    },

    content: { padding: 16 },

    statusContainer: {
        backgroundColor: '#ffffff',
        padding: 16,
        borderRadius: 10,
        marginBottom: 16,
    },

    statusRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 8,
    },

    statusDot: {
        width: 12,
        height: 12,
        borderRadius: 6,
        marginRight: 8,
    },

    statusText: { fontSize: 14, color: '#555' },

    section: {
        backgroundColor: '#ffffff',
        padding: 16,
        borderRadius: 10,
        marginBottom: 16,
    },

    sectionTitle: {
        fontSize: 18,
        fontWeight: '600',
        marginBottom: 12,
        color: '#333',
    },

    textInput: {
        borderWidth: 1,
        borderColor: '#ddd',
        borderRadius: 8,
        padding: 12,
        minHeight: 100,
        textAlignVertical: 'top',
        backgroundColor: '#fafafa',
    },

    buttonRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },

    button: {
        flex: 1,
        padding: 14,
        borderRadius: 8,
        alignItems: 'center',
        marginHorizontal: 4,
    },

    buttonText: {
        color: '#ffffff',
        fontSize: 15,
        fontWeight: '600',
    },

    instructions: {
        fontSize: 14,
        color: '#666',
        lineHeight: 20,
    },
});
