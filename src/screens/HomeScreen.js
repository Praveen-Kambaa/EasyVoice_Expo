import { ScrollView, StatusBar, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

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

const MenuButton = ({ item, onPress }) => (
  <TouchableOpacity 
    style={[styles.card, { borderLeftColor: item.color }]} 
    onPress={onPress}
    activeOpacity={0.7}
  >
    <View style={styles.cardContent}>
      <View style={[styles.iconContainer, { backgroundColor: item.color + '20' }]}>
        <Text style={styles.icon}>{item.icon}</Text>
      </View>
      <View style={styles.textContainer}>
        <Text style={styles.title}>{item.title}</Text>
        <Text style={styles.subtitle}>{item.subtitle}</Text>
      </View>
      <Text style={styles.arrow}>›</Text>
    </View>
  </TouchableOpacity>
);

export default function HomeScreen({ navigation }) {
  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#F8F9FA" />
      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Text style={styles.mainTitle}>EasyVoice</Text>
          <Text style={styles.subtitleText}>Your Voice Assistant Hub</Text>
        </View>

        <View style={styles.menuContainer}>
          {menuItems.map((item) => (
            <MenuButton
              key={item.id}
              item={item}
              onPress={() => navigation.navigate(item.screen)}
            />
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingTop: 60,
  },
  header: {
    marginBottom: 40,
    alignItems: 'center',
  },
  mainTitle: {
    fontSize: 36,
    fontWeight: '700',
    color: '#1C1C1E',
    marginBottom: 8,
  },
  subtitleText: {
    fontSize: 16,
    color: '#8E8E93',
    fontWeight: '500',
  },
  menuContainer: {
    gap: 16,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    marginBottom: 4,
    borderLeftWidth: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  cardContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
  },
  iconContainer: {
    width: 56,
    height: 56,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  icon: {
    fontSize: 24,
  },
  textContainer: {
    flex: 1,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1C1C1E',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: '#8E8E93',
    fontWeight: '500',
  },
  arrow: {
    fontSize: 24,
    color: '#C7C7CC',
    fontWeight: '300',
  },
});
