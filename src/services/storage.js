import AsyncStorage from '@react-native-async-storage/async-storage';

const NOTES_KEY = 'VOICE_NOTES';

export const saveNotes = async notes => {
  try {
    await AsyncStorage.setItem(NOTES_KEY, JSON.stringify(notes));
  } catch (error) {
    console.log('Error saving notes:', error);
  }
};

export const loadNotes = async () => {
  try {
    const stored = await AsyncStorage.getItem(NOTES_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch (error) {
    console.log('Error loading notes:', error);
    return [];
  }
};
