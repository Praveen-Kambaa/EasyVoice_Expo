import React from 'react';
import { TouchableOpacity, View, StyleSheet } from 'react-native';

export default function RecordButton({ isRecording, onPress }) {
  return (
    <View style={styles.container}>
      <TouchableOpacity
        onPress={onPress}
        style={[styles.outer, isRecording && styles.outerActive]}
      >
        <View style={[styles.inner, isRecording && styles.innerActive]} />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: 'center', marginVertical: 20 },
  outer: {
    width: 75,
    height: 75,
    borderRadius: 40,
    borderWidth: 4,
    borderColor: '#C6C6C8',
    justifyContent: 'center',
    alignItems: 'center',
  },
  outerActive: { borderColor: '#FF3B3044' },
  inner: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#FF3B30',
  },
  innerActive: {
    width: 30,
    height: 30,
    borderRadius: 5,
  },
});
