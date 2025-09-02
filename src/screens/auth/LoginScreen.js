import React, { useState } from 'react';
import {
	View,
	Text,
	StyleSheet,
	SafeAreaView,
	ScrollView,
	Alert,
	KeyboardAvoidingView,
	Platform,
	TouchableOpacity,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { signInWithCredentials } from '../../store/slices/authSlice';
import { colors } from '../../utils/constants/colors';
import { sizes } from '../../utils/constants/sizes';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';

const LoginScreen = ({ navigation }) => {
	const dispatch = useDispatch();
	const { isLoading, error } = useSelector((state) => state.auth);
	
	const [isSignUpFlow, setIsSignUpFlow] = useState(false);
	const [username, setUsername] = useState('');
	const [password, setPassword] = useState('');
	const [selectedRole, setSelectedRole] = useState(null);

	const userRoles = [
		{ id: 'driver', title: 'Driver', subtitle: 'I need roadside assistance', icon: '🚗' },
		{ id: 'mechanic', title: 'Mechanic', subtitle: 'I provide professional repairs', icon: '🔧' },
		{ id: 'helper', title: 'Road Helper', subtitle: 'I provide basic assistance', icon: '🛠️' },
	];

	const handleSignIn = async () => {
		if (!username || !password) {
			Alert.alert('Error', 'Please enter username and password');
			return;
		}
		try {
			await dispatch(signInWithCredentials({ username, password })).unwrap();
			navigation.navigate('UserTypeSelection');
		} catch (e) {
			Alert.alert('Error', e || 'Invalid credentials');
		}
	};

	const handleContinueSignUp = () => {
		if (!selectedRole) {
			Alert.alert('Select Role', 'Please choose account type to continue');
			return;
		}
		if (selectedRole === 'driver') navigation.navigate('DriverRegistration');
		if (selectedRole === 'mechanic') navigation.navigate('MechanicRegistration');
		if (selectedRole === 'helper') navigation.navigate('HelperRegistration');
	};

	return (
		<SafeAreaView style={styles.container}>
			<KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.keyboardView}>
				<ScrollView contentContainerStyle={styles.scrollContent}>
					<View style={styles.header}>
						<Text style={styles.title}>Road Aid</Text>
						<Text style={styles.subtitle}>
							{isSignUpFlow ? 'Create your account' : 'Sign in to your account'}
						</Text>
					</View>

					{!isSignUpFlow ? (
						<View style={styles.form}>
							<Input
								label="Username"
								placeholder="Enter your username"
								value={username}
								onChangeText={setUsername}
								autoCapitalize="none"
								autoCorrect={false}
							/>
							<Input
								label="Password"
								placeholder="Enter your password"
								value={password}
								onChangeText={setPassword}
								secureTextEntry
								autoCapitalize="none"
								autoCorrect={false}
							/>
							<Button title="Sign In" onPress={handleSignIn} loading={isLoading} style={styles.button} />
							{error && <Text style={styles.errorText}>{error}</Text>}
							<View style={styles.footer}>
								<Text style={styles.footerText}>
									Don't have an account? <Text style={styles.linkText} onPress={() => setIsSignUpFlow(true)}>Sign Up</Text>
								</Text>
							</View>
						</View>
					) : (
						<View style={styles.form}>
							<Text style={styles.roleLabel}>Choose account type</Text>
							<View style={styles.roleOptions}>
								{userRoles.map((role) => (
									<TouchableOpacity
										key={role.id}
										style={[styles.roleCard, selectedRole === role.id && styles.selectedRoleCard]}
										onPress={() => setSelectedRole(role.id)}
										activeOpacity={0.8}
									>
										<Text style={styles.roleIcon}>{role.icon}</Text>
										<View style={styles.roleText}>
											<Text style={styles.roleTitle}>{role.title}</Text>
											<Text style={styles.roleSubtitle}>{role.subtitle}</Text>
										</View>
									</TouchableOpacity>
								))}
							</View>
							<Button title="Continue" onPress={handleContinueSignUp} style={styles.button} />
							<View style={styles.footer}>
								<Text style={styles.footerText}>
									Already have an account? <Text style={styles.linkText} onPress={() => setIsSignUpFlow(false)}>Sign In</Text>
								</Text>
							</View>
						</View>
					)}
				</ScrollView>
			</KeyboardAvoidingView>
		</SafeAreaView>
	);
};

const styles = StyleSheet.create({
	container: { flex: 1, backgroundColor: colors.background },
	keyboardView: { flex: 1 },
	scrollContent: { flexGrow: 1, padding: sizes.lg },
	header: { alignItems: 'center', marginTop: sizes.xxl, marginBottom: sizes.xl },
	title: { fontSize: sizes.fontSize.xxxl, fontWeight: 'bold', color: colors.primary, marginBottom: sizes.sm },
	subtitle: { fontSize: sizes.fontSize.md, color: colors.text.secondary, textAlign: 'center', lineHeight: 24 },
	form: { flex: 1, justifyContent: 'center' },
	button: { marginTop: sizes.lg },
	errorText: { color: colors.form.error, textAlign: 'center', marginTop: sizes.md, fontSize: sizes.fontSize.sm },
	footer: { marginTop: sizes.xl, alignItems: 'center' },
	footerText: { fontSize: sizes.fontSize.md, color: colors.text.secondary, textAlign: 'center', lineHeight: 24, marginBottom: sizes.md },
	linkText: { color: colors.primary, fontWeight: '600' },
	roleLabel: { fontSize: sizes.fontSize.sm, fontWeight: '500', color: colors.text.primary, marginBottom: sizes.sm, textAlign: 'center' },
	roleOptions: { gap: sizes.sm },
	roleCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.surface, borderRadius: sizes.card.borderRadius, padding: sizes.md, borderWidth: 2, borderColor: colors.border, ...sizes.shadow.sm },
	selectedRoleCard: { borderColor: colors.primary, backgroundColor: colors.primaryLight + '15' },
	roleIcon: { fontSize: sizes.fontSize.xl, marginRight: sizes.md },
	roleText: { flex: 1 },
	roleTitle: { fontSize: sizes.fontSize.md, fontWeight: '600', color: colors.text.primary, marginBottom: sizes.xs },
	roleSubtitle: { fontSize: sizes.fontSize.sm, color: colors.text.secondary },
});

export default LoginScreen; 