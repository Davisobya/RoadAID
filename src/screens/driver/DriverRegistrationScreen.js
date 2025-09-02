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
import { createUserProfile } from '../../store/slices/userSlice';
import { colors } from '../../utils/constants/colors';
import { sizes } from '../../utils/constants/sizes';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import { signUpWithCredentials, setUser } from '../../store/slices/authSlice';

const vehicleTypes = ['Salon', 'Minibus', 'Bus', 'Lorry'];

const DriverRegistrationScreen = ({ navigation }) => {
  const dispatch = useDispatch();
  const { isLoading } = useSelector((state) => state.user);

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [vehicleType, setVehicleType] = useState(vehicleTypes[0]);
  const [error, setError] = useState(null);

  const validate = () => {
    if (!fullName.trim()) return 'Full name is required.';
    if (!phone.trim()) return 'Phone number is required.';
    if (!username.trim()) return 'Username is required.';
    if (!password) return 'Password is required.';
    if (password.length < 6) return 'Password must be at least 6 characters.';
    if (password !== confirmPassword) return 'Passwords do not match.';
    if (!vehicleType) return 'Vehicle type is required.';
    return null;
  };

  const handleRegister = async () => {
    setError(null);
    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    try {
      // 1) Create account
      const newUser = await dispatch(
        signUpWithCredentials({
          username,
          email,
          password,
          userType: 'driver',
          nationalId: null,
        })
      ).unwrap();

      // 2) Put user in auth store
      dispatch(setUser(newUser));

      // 3) Create profile
      const userData = {
        userId: newUser.id,
        userType: 'driver',
        personalInfo: {
          name: fullName,
          phone,
          email: email || '',
        },
        vehicleInfo: {
          type: vehicleType,
        },
        appStatus: {
          isActive: true,
          isOnline: true,
        },
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      await dispatch(createUserProfile({ userId: newUser.id, userData })).unwrap();

      // 4) Go to driver app
      navigation.reset({ index: 0, routes: [{ name: 'DriverApp' }] });
    } catch (err) {
      setError(err || 'Failed to register.');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <Text style={styles.title}>Driver Sign Up</Text>

          <Input
            label="Full Name"
            placeholder="Enter your full name"
            value={fullName}
            onChangeText={setFullName}
          />
          <Input
            label="Email (optional)"
            placeholder="Enter your email"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
          />
          <Input
            label="Phone Number"
            placeholder="Enter your phone number"
            value={phone}
            onChangeText={setPhone}
            keyboardType="phone-pad"
          />

          <Input
            label="Username"
            placeholder="Choose a username"
            value={username}
            onChangeText={setUsername}
            autoCapitalize="none"
          />
          <Input
            label="Password"
            placeholder="Create a password"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            autoCapitalize="none"
          />
          <Input
            label="Confirm Password"
            placeholder="Confirm your password"
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            secureTextEntry
            autoCapitalize="none"
          />

          <View style={styles.pickerContainer}>
            <Text style={styles.pickerLabel}>Vehicle Type</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.typeScroll}>
              {vehicleTypes.map((type) => (
                <TouchableOpacity
                  key={type}
                  style={[styles.typeOption, vehicleType === type && styles.typeOptionSelected]}
                  onPress={() => setVehicleType(type)}
                >
                  <Text style={[styles.typeOptionText, vehicleType === type && styles.typeOptionTextSelected]}>
                    {type}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          {error && <Text style={styles.errorText}>{error}</Text>}

          <Button title="Create Account" onPress={handleRegister} loading={isLoading} style={styles.button} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  keyboardView: { flex: 1 },
  scrollContent: { flexGrow: 1, padding: sizes.lg },
  title: { fontSize: sizes.fontSize.xxl, fontWeight: 'bold', color: colors.primary, marginBottom: sizes.lg, textAlign: 'center' },
  pickerContainer: { marginVertical: sizes.md },
  pickerLabel: { fontSize: sizes.fontSize.sm, color: colors.text.primary, marginBottom: sizes.xs, fontWeight: '500' },
  typeScroll: { flexDirection: 'row' },
  typeOption: { paddingVertical: sizes.xs, paddingHorizontal: sizes.md, borderRadius: sizes.borderRadius.md, backgroundColor: colors.gray[100], marginRight: sizes.sm, borderWidth: 1, borderColor: colors.gray[300] },
  typeOptionSelected: { backgroundColor: colors.primary, borderColor: colors.primary },
  typeOptionText: { color: colors.text.primary, fontSize: sizes.fontSize.sm },
  typeOptionTextSelected: { color: colors.white, fontWeight: 'bold' },
  errorText: { color: colors.form.error, textAlign: 'center', marginVertical: sizes.md, fontSize: sizes.fontSize.sm },
  button: { marginTop: sizes.lg },
});

export default DriverRegistrationScreen; 