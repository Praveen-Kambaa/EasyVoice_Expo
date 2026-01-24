import AsyncStorage from '@react-native-async-storage/async-storage';

const REMINDERS_KEY = 'VOICE_REMINDERS';

export const loadReminders = async () => {
  try {
    const stored = await AsyncStorage.getItem(REMINDERS_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch (e) {
    return [];
  }
};

export const saveReminders = async remindersArray => {
  try {
    await AsyncStorage.setItem(REMINDERS_KEY, JSON.stringify(remindersArray));
  } catch (e) {
    console.error('Failed to save reminders', e);
  }
};
