import React, { useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, Switch, TouchableOpacity } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import Button from '../../components/common/Button';
import { signOut } from '../../store/slices/authSlice';
import { colors } from '../../utils/constants/colors';
import { sizes } from '../../utils/constants/sizes';

const ProviderDashboardScreen = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { profile } = useSelector((state) => state.user);
  
  const [isAvailable, setIsAvailable] = useState(true);

  const handleLogout = () => {
    dispatch(signOut());
  };

  const toggleAvailability = (value) => {
    setIsAvailable(value);
    // TODO: Update provider availability in Firestore
  };

  const getUserTypeDisplay = () => {
    return user?.userType === 'mechanic' ? 'Mechanic' : 'Road Helper';
  };

  const getWelcomeMessage = () => {
    const name = profile?.personalInfo?.name || 'Provider';
    return `Welcome, ${name}!`;
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>{getWelcomeMessage()}</Text>
        <Text style={styles.subtitle}>
          You are registered as a {getUserTypeDisplay()}
        </Text>

        <View style={styles.statusContainer}>
          <Text style={styles.statusLabel}>Availability Status</Text>
          <View style={styles.statusRow}>
            <Text style={styles.statusText}>
              {isAvailable ? 'Available' : 'Busy'}
            </Text>
            <Switch
              value={isAvailable}
              onValueChange={toggleAvailability}
              trackColor={{ false: colors.gray[300], true: colors.primary }}
              thumbColor={colors.white}
            />
          </View>
        </View>

        <View style={styles.infoContainer}>
          <Text style={styles.infoTitle}>Provider Information</Text>
          <Text style={styles.infoText}>
            Phone: {profile?.personalInfo?.phone || 'N/A'}
          </Text>
          {profile?.personalInfo?.email && (
            <Text style={styles.infoText}>
              Email: {profile.personalInfo.email}
            </Text>
          )}
          {profile?.businessInfo?.businessName && (
            <Text style={styles.infoText}>
              Workshop: {profile.businessInfo.businessName}
            </Text>
          )}
        </View>

        <View style={styles.actionsContainer}>
          <Text style={styles.actionsTitle}>Quick Actions</Text>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => navigation.navigate('JobRequests')}
          >
            <Text style={styles.actionButtonText}>📋 View Job Requests</Text>
          </TouchableOpacity>
          <Text style={styles.actionsText}>
            • Manage your schedule
          </Text>
          <Text style={styles.actionsText}>
            • Update your profile
          </Text>
          <Text style={styles.actionsText}>
            • View earnings
          </Text>
        </View>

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
    padding: sizes.lg,
  },
  title: {
    fontSize: sizes.fontSize.xxxl,
    fontWeight: 'bold',
    color: colors.primary,
    marginBottom: sizes.sm,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: sizes.fontSize.md,
    color: colors.text.secondary,
    textAlign: 'center',
    marginBottom: sizes.xl,
  },
  statusContainer: {
    backgroundColor: colors.surface,
    borderRadius: sizes.card.borderRadius,
    padding: sizes.card.padding,
    marginBottom: sizes.lg,
    ...sizes.shadow.sm,
  },
  statusLabel: {
    fontSize: sizes.fontSize.lg,
    fontWeight: '600',
    color: colors.text.primary,
    marginBottom: sizes.md,
  },
  statusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  statusText: {
    fontSize: sizes.fontSize.md,
    color: colors.text.secondary,
  },
  infoContainer: {
    backgroundColor: colors.surface,
    borderRadius: sizes.card.borderRadius,
    padding: sizes.card.padding,
    marginBottom: sizes.lg,
    ...sizes.shadow.sm,
  },
  infoTitle: {
    fontSize: sizes.fontSize.lg,
    fontWeight: '600',
    color: colors.text.primary,
    marginBottom: sizes.md,
  },
  infoText: {
    fontSize: sizes.fontSize.sm,
    color: colors.text.secondary,
    marginBottom: sizes.xs,
  },
  actionsContainer: {
    backgroundColor: colors.surface,
    borderRadius: sizes.card.borderRadius,
    padding: sizes.card.padding,
    marginBottom: sizes.xl,
    ...sizes.shadow.sm,
  },
  actionsTitle: {
    fontSize: sizes.fontSize.lg,
    fontWeight: '600',
    color: colors.text.primary,
    marginBottom: sizes.md,
  },
  actionsText: {
    fontSize: sizes.fontSize.sm,
    color: colors.text.secondary,
    marginBottom: sizes.xs,
  },
  actionButton: {
    backgroundColor: colors.primary,
    padding: sizes.sm,
    borderRadius: sizes.borderRadius.sm,
    marginBottom: sizes.sm,
  },
  actionButtonText: {
    fontSize: sizes.fontSize.sm,
    color: colors.white,
    fontWeight: '600',
  },
  logoutButton: {
    marginTop: sizes.lg,
    width: 160,
    alignSelf: 'center',
  },
});

export default ProviderDashboardScreen; 