import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import HomeScreen from '../screens/HomeScreen';
import KeyboardAssistScreen from '../screens/KeyboardAssistScreen';
import LoginScreen from '../screens/LoginScreen';
import RecordingsScreen from '../screens/RecordingsScreen';
import ReminderAssistScreen from '../screens/ReminderAssistScreen';
import VoiceAssistScreen from '../screens/VoiceAssistScreen';

const Stack = createNativeStackNavigator();

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }} initialRouteName="Login">
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="Home" component={HomeScreen} />
        <Stack.Screen name="VoiceAssist" component={VoiceAssistScreen} />
        <Stack.Screen name="ReminderAssist" component={ReminderAssistScreen} />
        <Stack.Screen name="KeyboardAssist" component={KeyboardAssistScreen} />
        <Stack.Screen name="Recordings" component={RecordingsScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
