import React, { useState } from 'react';
import { StyleSheet, ScrollView, TextInput, TouchableOpacity, Image, Switch, View, KeyboardAvoidingView, Platform, Alert, ActivityIndicator } from 'react-native';
import MyText from '../../components/Mytext';
import { COLORS } from '../../Constant/Colors';
import adjust from '../../hooks/adjust';
import { IMAGES_PATH } from '../../Constant/ImagesPath';
import { useNavigation } from '@react-navigation/native';
import { SCREEN_NAMES } from '../../Constant/Screennames';
import CustomLoader from '../../components/CustomLoader';
import { showToast } from '../../utils/show-toast';
import { useAuth } from "../../context/AuthContext";

const SignupScreen = () => {
    const [username, setUsername] = useState('');
    const [displayname, setDisplayName] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [isManager, setIsManager] = useState(false);

    const { signup, loading } = useAuth();

    const handleSignup = async () => {

        if (!displayname && !username && !password && !confirmPassword) {
            return showToast("All fields are required.");
        }

        if (!displayname) {
            return showToast("Display name is required.");
        }

        if (!username) {
            return showToast("Username is required.");
        }

        if (!password) {
            return showToast("Password is required.");
        }

        if (!confirmPassword) {
            return showToast("Confirm password is required.");
        }

        if (password !== confirmPassword) {
            return showToast("Passwords do not match.");
        }

        await signup(username, password, displayname, isManager);
    };



    return (
        <KeyboardAvoidingView
            style={{ flex: 1 }}
            behavior={Platform.OS === "ios" ? "padding" : undefined}
        >

            <CustomLoader visible={loading} />
            <ScrollView
                style={styles.container}
                contentContainerStyle={styles.contentContainer}
                showsVerticalScrollIndicator={false}
            >
                {/* Logo */}
                <View style={styles.logoContainer}>
                    <Image source={IMAGES_PATH.brandlogo} style={styles.logo} resizeMode="contain" />
                    <MyText h5 color={COLORS.textcolor} style={styles.footerText}>
                        Smart Inventory in Seconds
                    </MyText>
                    <MyText h6 bold color={COLORS.textcolor} style={styles.subtext}>
                        SignUp Create Your Account
                    </MyText>
                </View>

                {/* Display Name */}
                <MyText h6 style={styles.label}>Display Name</MyText>
                <TextInput
                    style={styles.input}
                    placeholder="John Smith"
                    placeholderTextColor="#999"
                    value={displayname}
                    onChangeText={setDisplayName}
                />

                {/* Username (email) */}
                <MyText h6 style={styles.label}>Username (E-mail)</MyText>
                <TextInput
                    style={styles.input}
                    placeholder="john.smith@eventify.com"
                    placeholderTextColor="#999"
                    value={username}
                    onChangeText={setUsername}
                    autoCapitalize="none"
                />

                {/* Password */}
                <MyText h6 style={styles.label}>Password</MyText>
                <TextInput
                    style={styles.input}
                    placeholder="********"
                    placeholderTextColor="#999"
                    secureTextEntry
                    value={password}
                    onChangeText={setPassword}
                />

                {/* Confirm Password */}
                <MyText h6 style={styles.label}>Confirm Password</MyText>
                <TextInput
                    style={styles.input}
                    placeholder="********"
                    placeholderTextColor="#999"
                    secureTextEntry
                    value={confirmPassword}
                    onChangeText={setConfirmPassword}
                />

                {/* Manager Switch */}
                <View style={styles.switchContainer}>
                    <MyText h6 style={{ flex: 1 }}>Are you a Manager?</MyText>
                    <Switch
                        value={isManager}
                        onValueChange={setIsManager}
                        trackColor={{ false: "#ccc", true: COLORS.mainButtonscolor }}
                        thumbColor={isManager ? COLORS.white : "#f4f3f4"}
                    />
                </View>

                {/* Signup Button */}
                <TouchableOpacity style={styles.button} onPress={handleSignup} disabled={loading}>
                    {loading ? (
                        <ActivityIndicator color="#fff" />
                    ) : (
                        <MyText h6 bold color={COLORS.white}>Sign Up</MyText>
                    )}
                </TouchableOpacity>
            </ScrollView>
        </KeyboardAvoidingView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.screenbackgroundcolor,
    },
    contentContainer: {
        paddingHorizontal: adjust(12),
        paddingBottom: adjust(30),
    },
    logoContainer: {
        alignItems: 'center',
        marginVertical: adjust(50),
    },
    logo: {
        width: adjust(220),
        height: adjust(50),
    },
    footerText: {
        marginTop: adjust(10),
    },
    subtext: {
        marginTop: adjust(20),
        textAlign: "center",
    },
    label: {
        color: COLORS.textcolor,
        marginBottom: adjust(6),
    },
    input: {
        borderWidth: 1,
        borderColor: COLORS.mainButtonscolor,
        borderRadius: adjust(8),
        padding: adjust(12),
        marginBottom: adjust(16),
        backgroundColor: '#fff',
        color: COLORS.textcolor
    },
    switchContainer: {
        flexDirection: "row",
        alignItems: "center",
        marginBottom: adjust(16),
    },
    button: {
        backgroundColor: COLORS.mainButtonscolor,
        width: "100%",
        height: adjust(40),
        borderRadius: adjust(8),
        marginTop: adjust(20),
        alignItems: 'center',
        justifyContent: "center"
    },
});

export default SignupScreen;
