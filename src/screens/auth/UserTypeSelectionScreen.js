import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigation } from '@react-navigation/native';
import { createUserProfile } from '../../store/slices/userSlice';
import { colors } from '../../utils/constants/colors';
import { sizes } from '../../utils/constants/sizes';
import Button from '../../components/common/Button';

const UserTypeSelectionScreen = () => {
  const dispatch = useDispatch();
  const navigation = useNavigation();
  const { user } = useSelector((state) => state.auth);
  const { isLoading } = useSelector((state) => state.user);
  
  const [selectedType, setSelectedType] = useState(null);

  // Check if user already has a userType (from signup)
  useEffect(() => {
    if (user?.userType) {
      // User already selected role during signup, proceed to registration
      handleContinueWithExistingType(user.userType);
    }
  }, [user]);

  const userTypes = [
    {
      id: 'driver',
      title: 'Driver',
      subtitle: 'I need roadside assistance',
      description: 'Request help when your vehicle breaks down',
      icon: '🚗',
      color: colors.primary, // Orange for drivers
    },
    {
      id: 'mechanic',
      title: 'Mechanic',
      subtitle: 'I provide professional repairs',
      description: 'Offer your mechanical services to drivers',
      icon: '🔧',
      color: colors.secondary, // Green for mechanics
    },
    {
      id: 'helper',
      title: 'Road Helper',
      subtitle: 'I provide basic assistance',
      description: 'Help with fuel delivery, tire changes, and more',
      icon: '🛠️',
      color: colors.accent, // Orange accent for helpers
    },
  ];

  const handleUserTypeSelection = (userType) => {
    setSelectedType(userType);
  };

  const handleContinueWithExistingType = (userType) => {
    // Navigate directly to registration for existing userType
    if (userType === 'driver') {
      navigation.navigate('DriverRegistration');
    } else if (userType === 'mechanic') {
      navigation.navigate('MechanicRegistration');
    } else if (userType === 'helper') {
      navigation.navigate('HelperRegistration');
    }
  };

  const handleContinue = async () => {
    if (!selectedType) {
      Alert.alert('Error', 'Please select a user type');
      return;
    }

    try {
      const userData = {
        userId: user.id, // Changed from user.uid to user.id
        userType: selectedType,
        personalInfo: {
          phone: user.phoneNumber || '',
          email: user.email || '',
        },
        appStatus: {
          isActive: true,
          isOnline: true,
        },
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      await dispatch(createUserProfile({
        userId: user.id, // Changed from user.uid to user.id
        userData,
      })).unwrap();

      // Navigate to appropriate registration flow
      if (selectedType === 'driver') {
        navigation.navigate('DriverRegistration');
      } else if (selectedType === 'mechanic') {
        navigation.navigate('MechanicRegistration');
      } else if (selectedType === 'helper') {
        navigation.navigate('HelperRegistration');
      }
    } catch (error) {
      Alert.alert('Error', error || 'Failed to create user profile');
    }
  };

  // If user already has a userType, show loading or redirect
  if (user?.userType) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Setting up your account...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <Text style={styles.title}>Choose Your Role</Text>
          <Text style={styles.subtitle}>
            Select how you'll use Road Aid
          </Text>
        </View>

        <View style={styles.optionsContainer}>
          {userTypes.map((type) => (
            <TouchableOpacity
              key={type.id}
              style={[
                styles.optionCard,
                selectedType === type.id && styles.selectedCard,
              ]}
              onPress={() => handleUserTypeSelection(type.id)}
              activeOpacity={0.8}
            >
              <View style={styles.optionHeader}>
                <Text style={styles.optionIcon}>{type.icon}</Text>
                <View style={styles.optionText}>
                  <Text style={styles.optionTitle}>{type.title}</Text>
                  <Text style={styles.optionSubtitle}>{type.subtitle}</Text>
                </View>
              </View>
              <Text style={styles.optionDescription}>
                {type.description}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.footer}>
          <Button
            title="Continue"
            onPress={handleContinue}
            disabled={!selectedType}
            loading={isLoading}
            style={styles.continueButton}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  
  scrollContent: {
    flexGrow: 1,
    padding: sizes.lg,
  },
  
  header: {
    alignItems: 'center',
    marginTop: sizes.xl,
    marginBottom: sizes.xl,
  },
  
  title: {
    fontSize: sizes.fontSize.xxxl,
    fontWeight: 'bold',
    color: colors.text.primary,
    marginBottom: sizes.sm,
  },
  
  subtitle: {
    fontSize: sizes.fontSize.md,
    color: colors.text.secondary,
    textAlign: 'center',
  },
  
  optionsContainer: {
    flex: 1,
    marginBottom: sizes.xl,
  },
  
  optionCard: {
    backgroundColor: colors.surface,
    borderRadius: sizes.card.borderRadius,
    padding: sizes.card.padding,
    marginBottom: sizes.md,
    borderWidth: 2,
    borderColor: colors.border,
    ...sizes.shadow.sm,
  },
  
  selectedCard: {
    borderColor: colors.primary, // Orange border for selected cards
    backgroundColor: colors.primaryLight + '15', // Light orange background with transparency
  },
  
  optionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: sizes.sm,
  },
  
  optionIcon: {
    fontSize: sizes.fontSize.xxxl,
    marginRight: sizes.md,
  },
  
  optionText: {
    flex: 1,
  },
  
  optionTitle: {
    fontSize: sizes.fontSize.lg,
    fontWeight: '600',
    color: colors.text.primary,
    marginBottom: sizes.xs,
  },
  
  optionSubtitle: {
    fontSize: sizes.fontSize.sm,
    color: colors.text.secondary,
  },
  
  optionDescription: {
    fontSize: sizes.fontSize.sm,
    color: colors.text.secondary,
    lineHeight: 20,
  },
  
  footer: {
    marginTop: sizes.lg,
  },
  
  continueButton: {
    marginBottom: sizes.md,
  },
  
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  
  loadingText: {
    fontSize: sizes.fontSize.lg,
    color: colors.text.secondary,
  },
});

export default UserTypeSelectionScreen; 