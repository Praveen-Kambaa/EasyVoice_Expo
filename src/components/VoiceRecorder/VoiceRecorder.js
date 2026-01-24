import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';

const VoiceRecorder = ({ text, isRecording, isProcessing, onStart, onStop }) => {
  return (
    <View style={styles.container}>
      <View style={styles.textContainer}>
        {text ? (
          <Text style={styles.preview}>{text}</Text>
        ) : (
          <Text style={styles.placeholder}>
            {isRecording
              ? 'Recording... (Silences allowed)'
              : isProcessing
                ? 'Converting to text...'
                : 'Tap microphone to start'}
          </Text>
        )}
      </View>

      <TouchableOpacity
        onPress={isProcessing ? null : (isRecording ? onStop : onStart)}
        style={[
          styles.recordButton,
          isRecording && styles.recording,
          isProcessing && styles.processing
        ]}
        activeOpacity={0.7}
        disabled={isProcessing}
      >
        <View style={[styles.innerDot, isProcessing && styles.innerSquare]} />
      </TouchableOpacity>

      <Text style={styles.statusText}>
        {isRecording
          ? 'Tap to Transcribe'
          : isProcessing
            ? 'Processing...'
            : 'Tap to Record'}
      </Text>
    </View>
  );
};

export default VoiceRecorder;

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#FFF',
    margin: 20,
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  textContainer: {
    minHeight: 120,
    width: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 30,
  },
  preview: {
    fontSize: 24,
    fontWeight: '500',
    color: '#000',
    textAlign: 'center',
    lineHeight: 32,
  },
  placeholder: {
    fontSize: 18,
    color: '#8E8E93',
    fontWeight: '500',
  },
  recordButton: {
    width: 72,
    height: 72,
    borderRadius: 36,
    borderWidth: 4,
    borderColor: '#E5E5EA',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  recording: {
    borderColor: '#FF3B30',
  },
  processing: {
    borderColor: '#007AFF',
    opacity: 0.5
  },
  innerDot: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#FF3B30',
  },
  innerSquare: {
    borderRadius: 5,
    backgroundColor: '#007AFF'
  },
  statusText: {
    fontSize: 14,
    color: '#8E8E93',
    fontWeight: '600',
    marginTop: 8,
  },
});
