import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export default function LiveTranscript({ text, timer }) {
  return (
    <View style={styles.box}>
      <Text style={styles.timer}>{timer}</Text>
      <Text style={styles.text}>{text || 'Listening for your voice...'}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    backgroundColor: '#FFF',
    padding: 20,
    margin: 20,
    borderRadius: 20,
    elevation: 3,
  },
  timer: {
    fontSize: 36,
    textAlign: 'center',
    fontWeight: '300',
  },
  text: {
    fontSize: 17,
    textAlign: 'center',
    marginTop: 10,
  },
});
