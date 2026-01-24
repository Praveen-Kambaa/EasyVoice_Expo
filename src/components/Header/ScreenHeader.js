import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Dimensions } from 'react-native';

const { width } = Dimensions.get('window');

const ScreenHeader = ({ title, onBack, rightLabel, onRightPress, rightButton }) => {
  return (
    <View style={styles.container}>
      {onBack ? (
        <TouchableOpacity 
          onPress={onBack}
          style={styles.backButton}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Text style={styles.back}>‹</Text>
        </TouchableOpacity>
      ) : (
        <View style={{ width: width > 600 ? 50 : 40 }} />
      )}

      <Text style={styles.title}>{title}</Text>

      {rightButton ? (
        <TouchableOpacity 
          onPress={rightButton.onPress}
          style={styles.rightButton}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Text style={styles.right}>{rightButton.text}</Text>
        </TouchableOpacity>
      ) : rightLabel ? (
        <TouchableOpacity 
          onPress={onRightPress}
          style={styles.rightButton}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Text style={styles.right}>{rightLabel}</Text>
        </TouchableOpacity>
      ) : (
        <View style={{ width: width > 600 ? 50 : 40 }} />
      )}
    </View>
  );
};

export default ScreenHeader;

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: width > 600 ? 18 : 14,
    paddingHorizontal: width > 600 ? 24 : 16,
    borderBottomWidth: 1,
    borderColor: '#eee',
    backgroundColor: '#fff',
  },
  backButton: {
    width: width > 600 ? 50 : 40,
    height: width > 600 ? 50 : 40,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: width > 600 ? 25 : 20,
    backgroundColor: '#F2F2F7',
  },
  back: {
    fontSize: width > 600 ? 32 : 28,
    fontWeight: '600',
    color: '#007AFF',
  },
  title: {
    flex: 1,
    textAlign: 'center',
    fontSize: width > 600 ? 20 : 18,
    fontWeight: '700',
  },
  rightButton: {
    width: width > 600 ? 50 : 40,
    height: width > 600 ? 50 : 40,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: width > 600 ? 25 : 20,
  },
  right: {
    fontSize: width > 600 ? 16 : 14,
    color: '#007AFF',
    fontWeight: '600',
  },
});
