import AsyncStorage from '@react-native-async-storage/async-storage';
import { Audio } from 'expo-av';
import { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Dimensions,
    RefreshControl,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';
import { checkAudioFileExists } from '../utils/fileUtils';

const { width, height } = Dimensions.get('window');

const RecordingsScreen = ({ navigation }) => {
    const [recordings, setRecordings] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [playingId, setPlayingId] = useState(null);
    const [sound, setSound] = useState(null);
    const [refreshing, setRefreshing] = useState(false);

    useEffect(() => {
        loadRecordings();
        
        return () => {
            // Cleanup sound on unmount
            if (sound) {
                sound.unloadAsync();
            }
        };
    }, [sound]);

    const loadRecordings = async () => {
        try {
            const storedRecordings = await AsyncStorage.getItem('voiceRecordings');
            const parsedRecordings = storedRecordings ? JSON.parse(storedRecordings) : [];
            
            // Filter out any invalid recordings and check if files exist
            const validRecordings = [];
            for (const recording of parsedRecordings) {
                if (!recording || !recording.id || !recording.uri) {
                    console.log('⚠️ Skipping invalid recording:', recording);
                    continue;
                }
                
                // Check if the audio file still exists
                const fileExists = await checkAudioFileExists(recording.uri);
                if (!fileExists) {
                    console.log('⚠️ Skipping recording with missing file:', recording.uri);
                    continue;
                }
                
                validRecordings.push({
                    ...recording,
                    id: recording.id || Date.now().toString(),
                    date: recording.date || new Date().toISOString(),
                    transcription: recording.transcription || '',
                    duration: recording.duration || 0,
                    size: recording.size || 0,
                    uploadStatus: recording.uploadStatus || 'pending'
                });
            }
            
            setRecordings(validRecordings.reverse()); // Show newest first
            console.log(`📁 Loaded ${validRecordings.length} valid recordings (skipped ${parsedRecordings.length - validRecordings.length} invalid ones)`);
        } catch (error) {
            console.error('❌ Error loading recordings:', error);
            // Set empty array to prevent crashes
            setRecordings([]);
        } finally {
            setIsLoading(false);
        }
    };

    const saveRecordings = async (updatedRecordings) => {
        try {
            await AsyncStorage.setItem('voiceRecordings', JSON.stringify(updatedRecordings));
            setRecordings(updatedRecordings);
        } catch (error) {
            console.error('Error saving recordings:', error);
        }
    };

    const playRecording = async (recording) => {
        try {
            // Check if the audio file exists before attempting playback
            const fileExists = await checkAudioFileExists(recording.uri);
            if (!fileExists) {
                console.error('❌ Audio file not found:', recording.uri);
                Alert.alert(
                    'File Not Found', 
                    'The audio file for this recording could not be found. It may have been deleted or moved.',
                    [
                        { text: 'OK', style: 'default' },
                        { 
                            text: 'Delete Recording', 
                            style: 'destructive',
                            onPress: () => deleteRecording(recording.id)
                        }
                    ]
                );
                return;
            }

            // Stop any currently playing sound
            if (sound) {
                await sound.unloadAsync();
            }

            // Set audio mode for playback
            await Audio.setAudioModeAsync({
                allowsRecordingIOS: false,
                playsInSilentModeIOS: true,
            });

            console.log('🔊 Playing recording:', recording.uri);
            const { sound: newSound } = await Audio.Sound.createAsync(
                { uri: recording.uri },
                { shouldPlay: true }
            );

            setSound(newSound);
            setPlayingId(recording.id);

            newSound.setOnPlaybackStatusUpdate((status) => {
                if (status.didJustFinish) {
                    setPlayingId(null);
                    // Cleanup after playback
                    newSound.unloadAsync();
                }
            });

        } catch (error) {
            console.error('❌ Error playing recording:', error);
            Alert.alert('Error', `Failed to play recording: ${error.message}`);
            setPlayingId(null);
        }
    };

    const stopRecording = async () => {
        try {
            if (sound) {
                await sound.stopAsync();
                setPlayingId(null);
            }
        } catch (error) {
            console.error('Error stopping recording:', error);
        }
    };

    const deleteRecording = async (recordingId) => {
        if (!recordingId) {
            Alert.alert('Error', 'Cannot delete recording: Invalid ID');
            return;
        }
        
        Alert.alert(
            'Delete Recording',
            'Are you sure you want to delete this recording?',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            const updatedRecordings = recordings.filter(r => r.id !== recordingId);
                            await saveRecordings(updatedRecordings);
                            Alert.alert('Success', 'Recording deleted successfully');
                        } catch (error) {
                            console.error('❌ Error deleting recording:', error);
                            Alert.alert('Error', 'Failed to delete recording');
                        }
                    }
                }
            ]
        );
    };

    const formatDuration = (milliseconds) => {
        const seconds = Math.floor(milliseconds / 1000);
        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = seconds % 60;
        return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
    };

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    };

    const renderRecording = (item, index) => (
        <View key={item.id || `recording-${index}`} style={styles.recordingItem}>
            <View style={styles.recordingInfo}>
                <View style={styles.recordingHeader}>
                    <View style={styles.recordingTitleContainer}>
                        <Text style={styles.recordingIcon}>🎙️</Text>
                        <View>
                            <Text style={styles.recordingTitle}>Voice Recording {index + 1}</Text>
                            <Text style={styles.recordingDate}>{formatDate(item.date || new Date().toISOString())}</Text>
                        </View>
                    </View>
                    <View style={[styles.statusBadge]}>
                        <Text style={styles.statusText}>{item.uploadStatus || 'pending'}</Text>
                    </View>
                </View>
                
                {item.transcription && (
                    <View style={styles.transcriptionContainer}>
                        <Text style={styles.transcriptionLabel}>Transcription:</Text>
                        <Text style={styles.recordingTranscription} numberOfLines={3}>
                            {item.transcription}
                        </Text>
                    </View>
                )}
            </View>
            <View style={styles.recordingActions}>
                <TouchableOpacity
                    style={[
                        styles.actionButton,
                        styles.playButton,
                        playingId === item.id && styles.playingButtonActive
                    ]}
                    onPress={() => playingId === item.id ? stopRecording() : playRecording(item)}
                    activeOpacity={0.8}
                >
                    <Text style={styles.actionButtonText}>
                        {playingId === item.id ? '⏸' : '▶'}
                    </Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={[styles.actionButton, styles.deleteButton]}
                    onPress={() => deleteRecording(item.id)}
                    activeOpacity={0.8}
                >
                    <Text style={styles.actionButtonText}>🗑</Text>
                </TouchableOpacity>
            </View>
        </View>
    );

    const onRefresh = async () => {
        setRefreshing(true);
        await loadRecordings();
        setRefreshing(false);
    };

    if (isLoading) {
        return (
            <View style={styles.container}>
                <StatusBar barStyle="dark-content" backgroundColor="#F8F9FA" />
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color="#007AFF" />
                    <Text style={styles.loadingText}>Loading recordings...</Text>
                </View>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <StatusBar barStyle="dark-content" backgroundColor="#F8F9FA" />
            
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity
                    style={styles.backButton}
                    onPress={() => navigation.goBack()}
                    activeOpacity={0.6}
                >
                    <Text style={styles.backButtonText}>←</Text>
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Recordings</Text>
                <View style={styles.placeholder} />
            </View>

            <ScrollView 
                style={styles.content} 
                showsVerticalScrollIndicator={false}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={onRefresh}
                        colors={['#007AFF']}
                    />
                }
            >
                {recordings.length === 0 ? (
                    <View style={styles.emptyContainer}>
                        <View style={styles.emptyIconContainer}>
                            <Text style={styles.emptyIcon}>🎙️</Text>
                        </View>
                        <Text style={styles.emptyTitle}>No Recordings Yet</Text>
                        <Text style={styles.emptySubtitle}>
                            Start recording to see your voice notes here
                        </Text>
                        <TouchableOpacity
                            style={styles.emptyButton}
                            onPress={() => navigation.navigate('VoiceAssist')}
                            activeOpacity={0.8}
                        >
                            <Text style={styles.emptyButtonText}>Go to Voice Assistant</Text>
                        </TouchableOpacity>
                    </View>
                ) : (
                    <View style={styles.recordingsContainer}>
                        <View style={styles.recordingsHeader}>
                            <Text style={styles.recordingsTitle}>
                                All Recordings ({recordings.length})
                            </Text>
                            <TouchableOpacity
                                style={styles.clearButton}
                                onPress={() => {
                                    Alert.alert(
                                        'Clear All',
                                        'Are you sure you want to delete all recordings?',
                                        [
                                            { text: 'Cancel', style: 'cancel' },
                                            {
                                                text: 'Delete All',
                                                style: 'destructive',
                                                onPress: async () => {
                                                    await saveRecordings([]);
                                                    Alert.alert('Success', 'All recordings deleted');
                                                }
                                            }
                                        ]
                                    );
                                }}
                            >
                                <Text style={styles.clearButtonText}>Clear All</Text>
                            </TouchableOpacity>
                        </View>
                        {recordings.map((item, index) => renderRecording(item, index))}
                    </View>
                )}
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
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    loadingText: {
        marginTop: 16,
        fontSize: 16,
        color: '#8E8E93',
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingVertical: 60,
    },
    emptyIcon: {
        fontSize: 64,
        marginBottom: 16,
    },
    emptyTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#000000',
        marginBottom: 8,
    },
    emptySubtitle: {
        fontSize: 16,
        color: '#8E8E93',
        textAlign: 'center',
        marginBottom: 24,
    },
    emptyButton: {
        backgroundColor: '#007AFF',
        paddingHorizontal: 24,
        paddingVertical: 12,
        borderRadius: 8,
    },
    emptyButtonText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: '600',
    },
    recordingsContainer: {
        marginTop: 16,
    },
    recordingsHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 16,
    },
    recordingsTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#000000',
    },
    clearButton: {
        paddingHorizontal: 12,
        paddingVertical: 6,
        backgroundColor: '#FF3B30',
        borderRadius: 6,
    },
    clearButtonText: {
        color: '#FFFFFF',
        fontSize: 12,
        fontWeight: '600',
    },
    recordingItem: {
        backgroundColor: '#FFFFFF',
        borderRadius: 12,
        padding: 16,
        marginBottom: 12,
        flexDirection: 'row',
        shadowColor: '#000',
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: 0.1,
        shadowRadius: 3.84,
        elevation: 5,
    },
    recordingInfo: {
        flex: 1,
        marginRight: 12,
    },
    recordingHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 8,
    },
    recordingTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: '#000000',
    },
    recordingDate: {
        fontSize: 12,
        color: '#8E8E93',
    },
    recordingTranscription: {
        fontSize: 14,
        color: '#000000',
        marginBottom: 8,
        lineHeight: 20,
    },
    recordingMeta: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    recordingDuration: {
        fontSize: 12,
        color: '#8E8E93',
    },
    recordingSize: {
        fontSize: 12,
        color: '#8E8E93',
    },
    recordingActions: {
        flexDirection: 'column',
        justifyContent: 'center',
        gap: 8,
    },
    actionButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center',
    },
    playButton: {
        backgroundColor: '#007AFF',
    },
    playButtonActive: {
        backgroundColor: '#FF9500',
    },
    deleteButton: {
        backgroundColor: '#FF3B30',
    },
    actionButtonText: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#FFFFFF',
    },
});

export default RecordingsScreen;
