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
        <KeyboardAvoidingView 
            style={styles.container}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
        >
            <ScrollView 
                style={styles.scrollView}
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
                automaticallyAdjustContentInsets={false}
            >
                <View style={styles.content}>
                    {/* Logo/Icon Section */}
                    <View style={styles.logoSection}>
                        <View style={styles.logoContainer}>
                            <Text style={styles.logoIcon}>🎙</Text>
                        </View>
                        <Text style={styles.appTitle}>Voice Notes</Text>
                        <Text style={styles.appSubtitle}>Your personal voice recording app</Text>
                    </View>

                    {/* Login Form */}
                    <View style={styles.formSection}>
                        <View style={styles.inputContainer}>
                            <Text style={styles.inputLabel}>Email</Text>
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
                        >
                            <Text style={styles.signUpText}>
                                Don't have an account? <Text style={styles.signUpLink}>Sign Up</Text>
                            </Text>
                        </TouchableOpacity>
                    </View>

                    {/* Demo Credentials */}
                    <View style={styles.demoSection}>
                        <Text style={styles.demoTitle}>Demo Credentials:</Text>
                        <Text style={styles.demoText}>Email: test@example.com</Text>
                        <Text style={styles.demoText}>Password: password</Text>
                    </View>
                </View>
            </ScrollView>
        </KeyboardAvoidingView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FFFFFF',
    },
    scrollView: {
        flex: 1,
    },
    scrollContent: {
        flexGrow: 1,
    },
    content: {
        flex: 1,
        paddingHorizontal: width < 768 ? 24 : 32,
        paddingVertical: width < 768 ? 40 : 60,
        justifyContent: 'center',
        minHeight: height,
    },
    logoSection: {
        alignItems: 'center',
        marginBottom: width < 768 ? 60 : 80,
    },
    logoContainer: {
        width: width < 768 ? 80 : 96,
        height: width < 768 ? 80 : 96,
        borderRadius: width < 768 ? 40 : 48,
        backgroundColor: '#F2F2F7',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: width < 768 ? 20 : 24,
    },
    logoIcon: {
        fontSize: width < 768 ? 40 : 48,
    },
    appTitle: {
        fontSize: width < 768 ? 32 : 38,
        fontWeight: '700',
        color: '#000000',
        marginBottom: 8,
        letterSpacing: -0.5,
    },
    appSubtitle: {
        fontSize: width < 768 ? 16 : 18,
        color: '#8E8E93',
        fontWeight: '400',
        textAlign: 'center',
    },
    formSection: {
        marginBottom: width < 768 ? 40 : 60,
    },
    inputContainer: {
        marginBottom: width < 768 ? 20 : 24,
    },
    inputLabel: {
        fontSize: width < 768 ? 16 : 17,
        fontWeight: '600',
        color: '#000000',
        marginBottom: 8,
    },
    input: {
        borderWidth: 1,
        borderColor: '#E5E5EA',
        borderRadius: 12,
        paddingHorizontal: width < 768 ? 16 : 20,
        paddingVertical: width < 768 ? 14 : 16,
        fontSize: width < 768 ? 16 : 17,
        color: '#000000',
        backgroundColor: '#FFFFFF',
    },
    forgotPasswordButton: {
        alignSelf: 'flex-end',
        marginBottom: width < 768 ? 24 : 32,
    },
    forgotPasswordText: {
        fontSize: width < 768 ? 14 : 15,
        color: '#007AFF',
        fontWeight: '500',
    },
    loginButton: {
        backgroundColor: '#007AFF',
        borderRadius: 12,
        paddingVertical: width < 768 ? 16 : 18,
        alignItems: 'center',
        marginBottom: width < 768 ? 20 : 24,
    },
    loginButtonDisabled: {
        backgroundColor: '#C6C6C8',
    },
    loginButtonText: {
        fontSize: width < 768 ? 17 : 18,
        fontWeight: '600',
        color: '#FFFFFF',
    },
    signUpButton: {
        alignItems: 'center',
    },
    signUpText: {
        fontSize: width < 768 ? 15 : 16,
        color: '#8E8E93',
        fontWeight: '400',
    },
    signUpLink: {
        color: '#007AFF',
        fontWeight: '600',
    },
    demoSection: {
        backgroundColor: '#F2F2F7',
        borderRadius: 12,
        padding: width < 768 ? 16 : 20,
        alignItems: 'center',
    },
    demoTitle: {
        fontSize: width < 768 ? 14 : 15,
        fontWeight: '600',
        color: '#8E8E93',
        marginBottom: 8,
    },
    demoText: {
        fontSize: width < 768 ? 13 : 14,
        color: '#8E8E93',
        fontWeight: '400',
        marginBottom: 2,
    },
});

export default LoginScreen;
