// src/navigation/AppNavigator.js
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

// Ensure these paths match your folder structure exactly
import HomeScreen from '../screens/HomeScreen';
import KeyboardAssistScreen from '../screens/KeyboardAssistScreen';
import LoginScreen from '../screens/LoginScreen';
import RecordingsScreen from '../screens/RecordingsScreen';
import ReminderAssistScreen from '../screens/ReminderAssistScreen';
import VoiceAssistScreen from '../screens/VoiceAssistScreen';
import VoiceOverlayScreen from '../screens/VoiceOverlayScreen';

const Stack = createNativeStackNavigator();

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator 
        initialRouteName="Login"
        screenOptions={{ headerShown: false }}
      >
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="Home" component={HomeScreen} />
        <Stack.Screen name="VoiceOverlay" component={VoiceOverlayScreen} />
        <Stack.Screen name="VoiceAssist" component={VoiceAssistScreen} />
        <Stack.Screen name="ReminderAssist" component={ReminderAssistScreen} />
        <Stack.Screen name="KeyboardAssist" component={KeyboardAssistScreen} />
        <Stack.Screen name="Recordings" component={RecordingsScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}