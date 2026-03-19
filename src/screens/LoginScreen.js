// import {
//     GoogleSignin,
//     statusCodes
// } from '@react-native-google-signin/google-signin';
import React, { useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Dimensions,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';

// GoogleSignin.configure({
//   webClientId: '301000096515-7gli60f244sseuhpcnlg70c0kc9nokhl.apps.googleusercontent.com', 
// // client ID of type WEB for your server. Required to get the `idToken` on the user object, and for offline access.
// });

const { width, height } = Dimensions.get('window');

const LoginScreen = ({ navigation }) => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const passwordInputRef = React.useRef(null);


    // const handleGoogleSignIn = async () =>{
    //     try {
    //         await GoogleSignin.hasPlayServices();
    //         const { user } = await GoogleSignin.signIn();
    //         console.log(user);
    //     } catch (error) {
    //         console.log(error);
    //         if (isErrorWithCode(error)) {
    //   switch (error.code) {
    //     case statusCodes.IN_PROGRESS:
    //       // operation (eg. sign in) already in progress
    //       break;
    //     case statusCodes.PLAY_SERVICES_NOT_AVAILABLE:
    //       // Android only, play services not available or outdated
    //       break;
    //     default:
    //     // some other error happened
    //   }
    // }
    //     }
    // }
        const handleLogin = () => {
        if (!email || !password) {
            Alert.alert('Error', 'Please fill in all fields');
            return;
        }

        // Simple demo authentication - no API call
        if (email === 'test@example.com' && password === 'password') {
            Alert.alert('Success', 'Login successful!');
            navigation.replace('Home'); // Navigate to main app home screen
        } else {
            Alert.alert('Error', 'Invalid credentials. Use test@example.com / password');
        }
    };

    const handleForgotPassword = () => {
        Alert.alert('Forgot Password', 'Password reset link would be sent to your email.');
    };

    const handleSignUp = () => {
        Alert.alert('Sign Up', 'Sign up functionality would be implemented here.');
    };

    return (
        <View style={styles.container}>
            <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
            <KeyboardAvoidingView 
                style={styles.keyboardContainer}
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
            >
                <ScrollView 
                    style={styles.scrollView}
                    contentContainerStyle={styles.scrollContent}
                    showsVerticalScrollIndicator={false}
                    keyboardShouldPersistTaps="handled"
                >
                    <View style={styles.content}>
                        {/* Logo/Icon Section */}
                        <View style={styles.logoSection}>
                            <View style={styles.logoContainer}>
                                <Text style={styles.logoIcon}>🎙️</Text>
                            </View>
                            <Text style={styles.appTitle}>EasyVoice</Text>
                            <Text style={styles.appSubtitle}>Your Voice Assistant Hub</Text>
                        </View>

                        {/* Login Form */}
                        <View style={styles.formSection}>
                            <View style={styles.inputContainer}>
                                <Text style={styles.inputLabel}>Email Address</Text>
                                <TextInput
                                    style={styles.input}
                                    placeholder="Enter your email"
                                    placeholderTextColor="#8E8E93"
                                    value={email}
                                    onChangeText={setEmail}
                                    keyboardType="email-address"
                                    autoCapitalize="none"
                                    autoCorrect={false}
                                    returnKeyType="next"
                                    blurOnSubmit={false}
                                    onSubmitEditing={() => {
                                        // Focus password field when email is submitted
                                        passwordInputRef.current?.focus();
                                    }}
                                />
                            </View>

                            <View style={styles.inputContainer}>
                                <Text style={styles.inputLabel}>Password</Text>
                                <TextInput
                                    ref={passwordInputRef}
                                    style={styles.input}
                                    placeholder="Enter your password"
                                    placeholderTextColor="#8E8E93"
                                    value={password}
                                    onChangeText={setPassword}
                                    secureTextEntry
                                    returnKeyType="done"
                                    onSubmitEditing={handleLogin}
                                />
                            </View>

                            <TouchableOpacity 
                                style={styles.forgotPasswordButton}
                                onPress={handleForgotPassword}
                            >
                                <Text style={styles.forgotPasswordText}>Forgot Password?</Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={[styles.loginButton, isLoading && styles.loginButtonDisabled]}
                                onPress={handleLogin}
                            disabled={isLoading}
                            activeOpacity={0.8}
                        >
                            {isLoading ? (
                                <ActivityIndicator color="#FFFFFF" size="small" />
                            ) : (
                                <Text style={styles.loginButtonText}>Sign In</Text>
                            )}
                        </TouchableOpacity>

                        <TouchableOpacity 
                            style={styles.signUpButton}
                            onPress={handleSignUp}
                            activeOpacity={0.6}
                        >
                            <Text style={styles.signUpText}>
                                Don't have an account? <Text style={styles.signUpLink}>Sign Up</Text>
                            </Text>
                        </TouchableOpacity>
                    </View>

                    {/* Demo Credentials */}
                    <View style={styles.demoSection}>
                        <Text style={styles.demoTitle}>🔑 Demo Credentials</Text>
                        <Text style={styles.demoText}>Email: test@example.com</Text>
                        <Text style={styles.demoText}>Password: password</Text>
                    </View>
                </View>
            </ScrollView>
        </KeyboardAvoidingView>
    </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F8F9FA',
    },
    keyboardContainer: {
        flex: 1,
    },
    scrollView: {
        flex: 1,
    },
    scrollContent: {
        flexGrow: 1,
        paddingVertical: 40,
    },
    content: {
        flex: 1,
        paddingHorizontal: 24,
        justifyContent: 'center',
        minHeight: height - 80,
    },
    logoSection: {
        alignItems: 'center',
        marginBottom: 50,
    },
    logoContainer: {
        width: 90,
        height: 90,
        borderRadius: 24,
        backgroundColor: '#FFFFFF',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 24,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 12,
        elevation: 8,
    },
    logoIcon: {
        fontSize: 42,
    },
    appTitle: {
        fontSize: 34,
        fontWeight: '700',
        color: '#1C1C1E',
        marginBottom: 8,
        letterSpacing: -0.5,
    },
    appSubtitle: {
        fontSize: 17,
        color: '#8E8E93',
        fontWeight: '500',
        textAlign: 'center',
    },
    formSection: {
        marginBottom: 40,
    },
    inputContainer: {
        marginBottom: 20,
    },
    inputLabel: {
        fontSize: 16,
        fontWeight: '600',
        color: '#1C1C1E',
        marginBottom: 8,
    },
    input: {
        borderWidth: 1.5,
        borderColor: '#E5E5EA',
        borderRadius: 12,
        paddingHorizontal: 16,
        paddingVertical: 14,
        fontSize: 16,
        color: '#1C1C1E',
        backgroundColor: '#FFFFFF',
        fontWeight: '500',
    },
    forgotPasswordButton: {
        alignSelf: 'flex-end',
        marginBottom: 28,
    },
    forgotPasswordText: {
        fontSize: 15,
        color: '#007AFF',
        fontWeight: '600',
    },
    loginButton: {
        backgroundColor: '#007AFF',
        borderRadius: 12,
        paddingVertical: 16,
        alignItems: 'center',
        marginBottom: 20,
        shadowColor: '#007AFF',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 4,
    },
    loginButtonDisabled: {
        backgroundColor: '#C6C6C8',
        shadowOpacity: 0,
        elevation: 0,
    },
    loginButtonText: {
        fontSize: 17,
        fontWeight: '600',
        color: '#FFFFFF',
    },
    signUpButton: {
        alignItems: 'center',
    },
    signUpText: {
        fontSize: 15,
        color: '#8E8E93',
        fontWeight: '500',
    },
    signUpLink: {
        color: '#007AFF',
        fontWeight: '600',
    },
    demoSection: {
        backgroundColor: '#FFFFFF',
        borderRadius: 16,
        padding: 20,
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
    },
    demoTitle: {
        fontSize: 15,
        fontWeight: '600',
        color: '#8E8E93',
        marginBottom: 12,
    },
    demoText: {
        fontSize: 14,
        color: '#8E8E93',
        fontWeight: '500',
        marginBottom: 4,
    },
});

export default LoginScreen;
