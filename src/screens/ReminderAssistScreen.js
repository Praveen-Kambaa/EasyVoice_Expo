import {
    Dimensions,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';

const { width, height } = Dimensions.get('window');

const ReminderAssistScreen = ({ navigation }) => {
    const reminderOptions = [
        {
            id: 1,
            title: 'View All Reminders',
            subtitle: 'See your upcoming reminders',
            icon: '📋',
            action: 'view',
            color: '#007AFF',
        },
        {
            id: 2,
            title: 'Quick Reminders',
            subtitle: 'Set quick time-based reminders',
            icon: '⚡',
            action: 'quick',
            color: '#34C759',
        },
        {
            id: 3,
            title: 'Reminder Settings',
            subtitle: 'Configure reminder preferences',
            icon: '⚙️',
            action: 'settings',
            color: '#8E8E93',
        },
    ];

    const handleOptionPress = (option) => {
        if (option.screen) {
            navigation.navigate(option.screen);
        } else {
            // Handle other actions
            console.log(`${option.action} selected`);
        }
    };

    const renderOption = (item) => (
        <TouchableOpacity
            key={item.id}
            style={[styles.optionCard, { borderLeftColor: item.color }]}
            onPress={() => handleOptionPress(item)}
        >
            <View style={styles.optionContent}>
                <View style={[styles.iconContainer, { backgroundColor: item.color }]}>
                    <Text style={styles.icon}>{item.icon}</Text>
                </View>
                <View style={styles.optionText}>
                    <Text style={styles.optionTitle}>{item.title}</Text>
                    <Text style={styles.optionSubtitle}>{item.subtitle}</Text>
                </View>
            </View>
            <View style={styles.arrowContainer}>
                <Text style={styles.arrow}>›</Text>
            </View>
        </TouchableOpacity>
    );

    return (
        <View style={styles.container}>
            <StatusBar barStyle="dark-content" backgroundColor="#F8F9FA" />
            
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity
                    style={styles.backButton}
                    onPress={() => navigation.goBack()}
                    activeOpacity={0.6}
                >
                    <Text style={styles.backButtonText}>←</Text>
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Reminder Assistant</Text>
                <View style={styles.placeholder} />
            </View>

            <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
                {/* Welcome Section */}
                <View style={styles.welcomeSection}>
                    <Text style={styles.welcomeTitle}>Reminder Assistant</Text>
                    <Text style={styles.welcomeSubtitle}>
                        Set and manage your voice reminders
                    </Text>
                </View>

                {/* Options */}
                <View style={styles.optionsContainer}>
                    {reminderOptions.map(renderOption)}
                </View>

                {/* Quick Tips */}
                <View style={styles.tipsSection}>
                    <Text style={styles.tipsTitle}>Reminder Tips</Text>
                    <View style={styles.tipItem}>
                        <Text style={styles.tipText}>⏰ Record voice reminders for important tasks</Text>
                    </View>
                    <View style={styles.tipItem}>
                        <Text style={styles.tipText}>📋 View all your upcoming reminders</Text>
                    </View>
                    <View style={styles.tipItem}>
                        <Text style={styles.tipText}>⚡ Set quick reminders for common timeframes</Text>
                    </View>
                </View>
            </ScrollView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F8F9FA',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingVertical: 12,
        backgroundColor: '#FFFFFF',
        borderBottomWidth: 1,
        borderBottomColor: '#E5E5E7',
    },
    backButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: '#F0F0F0',
        justifyContent: 'center',
        alignItems: 'center',
    },
    backButtonText: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#007AFF',
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#000000',
    },
    placeholder: {
        width: 40,
    },
    content: {
        flex: 1,
        paddingHorizontal: 16,
    },
    welcomeSection: {
        backgroundColor: '#FFFFFF',
        borderRadius: 12,
        padding: 20,
        marginTop: 16,
        marginBottom: 16,
        alignItems: 'center',
    },
    welcomeTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#000000',
        marginBottom: 8,
    },
    welcomeSubtitle: {
        fontSize: 16,
        color: '#8E8E93',
        textAlign: 'center',
        lineHeight: 22,
    },
    optionsContainer: {
        marginBottom: 16,
    },
    optionCard: {
        backgroundColor: '#FFFFFF',
        borderRadius: 12,
        marginBottom: 12,
        borderLeftWidth: 4,
        shadowColor: '#000',
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: 0.1,
        shadowRadius: 3.84,
        elevation: 5,
    },
    optionContent: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
    },
    iconContainer: {
        width: 50,
        height: 50,
        borderRadius: 25,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 16,
    },
    icon: {
        fontSize: 24,
    },
    optionText: {
        flex: 1,
    },
    optionTitle: {
        fontSize: 18,
        fontWeight: '600',
        color: '#000000',
        marginBottom: 4,
    },
    optionSubtitle: {
        fontSize: 14,
        color: '#8E8E93',
    },
    arrowContainer: {
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 8,
    },
    arrow: {
        fontSize: 24,
        color: '#C7C7CC',
        fontWeight: 'bold',
    },
    tipsSection: {
        backgroundColor: '#FFFFFF',
        borderRadius: 12,
        padding: 20,
        marginBottom: 16,
    },
    tipsTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#000000',
        marginBottom: 16,
    },
    tipItem: {
        marginBottom: 12,
    },
    tipText: {
        fontSize: 14,
        color: '#8E8E93',
        lineHeight: 20,
    },
});

export default ReminderAssistScreen;
