import React from 'react';
import { View, Text, StyleSheet, SafeAreaView } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import Button from '../../components/common/Button';
import { signOut } from '../../store/slices/authSlice';
import { colors } from '../../utils/constants/colors';
import { sizes } from '../../utils/constants/sizes';

const DriverDashboardScreen = ({ navigation }) => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);

  const handleLogout = () => {
    dispatch(signOut());
  };

  const handleRequestHelp = () => {
    navigation.navigate('RequestHelp');
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Welcome, Driver!</Text>
        <Text style={styles.subtitle}>
          This is your dashboard. Here you will see your requests, status, and more.
        </Text>
        <Button
          title="Request Help"
          onPress={handleRequestHelp}
          style={styles.requestHelpButton}
        />
        <Button
          title="Logout"
          onPress={handleLogout}
          variant="outline"
          style={styles.logoutButton}
        />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: sizes.lg,
  },
  title: {
    fontSize: sizes.fontSize.xxl,
    fontWeight: 'bold',
    color: colors.primary,
    marginBottom: sizes.md,
  },
  subtitle: {
    fontSize: sizes.fontSize.md,
    color: colors.text.secondary,
    textAlign: 'center',
    marginBottom: sizes.xl,
  },
  requestHelpButton: {
    marginTop: sizes.lg,
    width: 200,
  },
  logoutButton: {
    marginTop: sizes.lg,
    width: 160,
  },
});

export default DriverDashboardScreen; 