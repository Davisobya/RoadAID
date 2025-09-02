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

const allServices = ['Fuel Delivery', 'Battery Jump', 'Spare Tire Change'];
const vehicleCategories = ['Salon', 'Minibus', 'Bus', 'Lorry'];

const HelperRegistrationScreen = ({ navigation }) => {
  const dispatch = useDispatch();
  const { isLoading } = useSelector((state) => state.user);

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [nationalId, setNationalId] = useState('');
  const [region, setRegion] = useState('');
  const [selectedServices, setSelectedServices] = useState([]);
  const [selectedVehicleCategories, setSelectedVehicleCategories] = useState([]);
  const [workingHours, setWorkingHours] = useState({ start: '08:00', end: '18:00' });
  const [error, setError] = useState(null);

  const toggleService = (service) => {
    setSelectedServices((prev) =>
      prev.includes(service) ? prev.filter((s) => s !== service) : [...prev, service]
    );
  };

  const toggleVehicleCategory = (cat) => {
    setSelectedVehicleCategories((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );
  };

  const validate = () => {
    if (!fullName.trim()) return 'Full name is required.';
    if (!phone.trim()) return 'Phone number is required.';
    if (!username.trim()) return 'Username is required.';
    if (!password) return 'Password is required.';
    if (password.length < 6) return 'Password must be at least 6 characters.';
    if (password !== confirmPassword) return 'Passwords do not match.';
    if (!nationalId.trim()) return 'National ID number is required.';
    if (!region.trim()) return 'Region is required.';
    if (selectedServices.length === 0) return 'Select at least one service you offer.';
    if (selectedVehicleCategories.length === 0) return 'Select vehicle categories you work on.';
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
          userType: 'helper',
          nationalId,
        })
      ).unwrap();

      dispatch(setUser(newUser));

      // 2) Create profile
      const userData = {
        userId: newUser.id,
        userType: 'helper',
        personalInfo: { name: fullName, phone, email: email || '' },
        helperInfo: {
          region,
          services: selectedServices,
          vehicleCategories: selectedVehicleCategories,
          workingHours,
        },
        appStatus: { isActive: true, isOnline: true, isAvailable: true },
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      await dispatch(createUserProfile({ userId: newUser.id, userData })).unwrap();

      navigation.reset({ index: 0, routes: [{ name: 'ProviderApp' }] });
    } catch (err) {
      setError(err || 'Failed to register.');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.keyboardView}>
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <Text style={styles.title}>Road Helper Sign Up</Text>

          <Input label="Full Name" placeholder="Enter your full name" value={fullName} onChangeText={setFullName} />
          <Input label="Email (optional)" placeholder="Enter your email" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" />
          <Input label="Phone Number" placeholder="Enter your phone number" value={phone} onChangeText={setPhone} keyboardType="phone-pad" />

          <Input label="Username" placeholder="Choose a username" value={username} onChangeText={setUsername} autoCapitalize="none" />
          <Input label="Password" placeholder="Create a password" value={password} onChangeText={setPassword} secureTextEntry autoCapitalize="none" />
          <Input label="Confirm Password" placeholder="Confirm your password" value={confirmPassword} onChangeText={setConfirmPassword} secureTextEntry autoCapitalize="none" />

          <Input label="National ID Number" placeholder="Enter your NIN" value={nationalId} onChangeText={setNationalId} keyboardType="numeric" />
          <Input label="Region" placeholder="e.g. Kampala" value={region} onChangeText={setRegion} />

          <Text style={styles.sectionTitle}>Basic Services You Offer</Text>
          <View style={styles.optionsContainer}>
            {allServices.map((service) => (
              <TouchableOpacity key={service} style={[styles.optionChip, selectedServices.includes(service) && styles.optionChipSelected]} onPress={() => toggleService(service)}>
                <Text style={[styles.optionChipText, selectedServices.includes(service) && styles.optionChipTextSelected]}>{service}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.sectionTitle}>Vehicle Categories You Work On</Text>
          <View style={styles.optionsContainer}>
            {vehicleCategories.map((cat) => (
              <TouchableOpacity key={cat} style={[styles.optionChip, selectedVehicleCategories.includes(cat) && styles.optionChipSelected]} onPress={() => toggleVehicleCategory(cat)}>
                <Text style={[styles.optionChipText, selectedVehicleCategories.includes(cat) && styles.optionChipTextSelected]}>{cat}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <View style={styles.workingHoursRow}>
            <Input style={{ flex: 1 }} label="Start Time" placeholder="08:00" value={workingHours.start} onChangeText={(v) => setWorkingHours({ ...workingHours, start: v })} />
            <View style={{ width: sizes.md }} />
            <Input style={{ flex: 1 }} label="End Time" placeholder="18:00" value={workingHours.end} onChangeText={(v) => setWorkingHours({ ...workingHours, end: v })} />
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
  sectionTitle: { fontSize: sizes.fontSize.lg, fontWeight: '600', color: colors.text.primary, marginTop: sizes.lg, marginBottom: sizes.md },
  optionsContainer: { flexDirection: 'row', flexWrap: 'wrap' },
  optionChip: { paddingVertical: sizes.xs, paddingHorizontal: sizes.md, borderRadius: sizes.borderRadius.md, backgroundColor: colors.gray[100], marginRight: sizes.sm, marginBottom: sizes.sm, borderWidth: 1, borderColor: colors.gray[300] },
  optionChipSelected: { backgroundColor: colors.primary, borderColor: colors.primary },
  optionChipText: { color: colors.text.primary, fontSize: sizes.fontSize.sm },
  optionChipTextSelected: { color: colors.white, fontWeight: 'bold' },
  workingHoursRow: { flexDirection: 'row', marginTop: sizes.md },
  errorText: { color: colors.form.error, textAlign: 'center', marginVertical: sizes.md, fontSize: sizes.fontSize.sm },
  button: { marginTop: sizes.lg },
});

export default HelperRegistrationScreen; 