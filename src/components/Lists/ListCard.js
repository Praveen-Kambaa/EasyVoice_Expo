import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export default function ListCard({ title, subtitle }) {
  return (
    <View style={styles.card}>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.subtitle}>{subtitle}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFF',
    padding: 16,
    borderRadius: 12,
    marginBottom: 10,
  },
  title: { fontSize: 16, fontWeight: '500' },
  subtitle: { fontSize: 13, color: '#8E8E93', marginTop: 4 },
});
