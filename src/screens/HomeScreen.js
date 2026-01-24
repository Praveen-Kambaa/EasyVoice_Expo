import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

const menuItems = [
  {
    id: 1,
    title: 'Voice Commands',
    subtitle: 'Get help with voice commands',
    icon: '🤖',
    screen: 'VoiceAssist',
    color: '#FF9500',
  },
  {
    id: 2,
    title: 'Recordings',
    subtitle: 'View and manage your recordings',
    icon: '📁',
    screen: 'Recordings',
    color: '#34C759',
  },
  {
    id: 3,
    title: 'Reminder Assistant',
    subtitle: 'Set and manage reminders',
    icon: '⏰',
    screen: 'ReminderAssist',
    color: '#AF52DE',
  },
  {
    id: 4,
    title: 'Keyboard Assistant',
    subtitle: 'Text input assistance',
    icon: '⌨️',
    screen: 'KeyboardAssist',
    color: '#007AFF',
  },
];

const MenuButton = ({ title, onPress }) => (
  <TouchableOpacity style={styles.card} onPress={onPress}>
    <Text style={styles.text}>{title}</Text>
  </TouchableOpacity>
);

export default function HomeScreen({ navigation }) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Assist Hub</Text>

      {menuItems.map((item) => (
        <MenuButton
          key={item.id}
          title={item.icon + ' ' + item.title}
          onPress={() => navigation.navigate(item.screen)}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', padding: 20 },
  title: { fontSize: 32, fontWeight: 'bold', marginBottom: 30 },
  card: {
    padding: 20,
    backgroundColor: '#FFF',
    borderRadius: 16,
    marginBottom: 15,
    elevation: 3,
  },
  text: { fontSize: 18, fontWeight: '600' },
});
