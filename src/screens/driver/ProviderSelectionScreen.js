import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useSelector, useDispatch } from 'react-redux';
import { findNearbyProviders } from '../../services/api/matching';
import { updateServiceRequest } from '../../store/slices/requestSlice';
import { colors } from '../../utils/constants/colors';
import { sizes } from '../../utils/constants/sizes';
import Button from '../../components/common/Button';

const ProviderSelectionScreen = ({ navigation, route }) => {
  const { request } = route.params;
  const dispatch = useDispatch();
  const { currentLocation } = useSelector((state) => state.location);
  
  const [providers, setProviders] = useState([]);
  const [selectedProvider, setSelectedProvider] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    findProviders();
  }, []);

  const findProviders = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const matchingData = {
        location: {
          latitude: currentLocation?.latitude || request.location.latitude,
          longitude: currentLocation?.longitude || request.location.longitude,
        },
        serviceType: request.serviceType || 'mechanic',
        problemCategory: request.problem.category,
        urgencyLevel: request.urgencyLevel,
        maxDistance: 50,
        limit: 10,
      };
      const nearbyProviders = await findNearbyProviders(matchingData);
      setProviders(nearbyProviders);
    } catch (err) {
      setError('Failed to find nearby providers. Please try again.');
      console.error('Error finding providers:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleProviderSelect = (provider) => {
    setSelectedProvider(provider);
  };

  const confirmAssignAndNavigate = async () => {
    try {
      await dispatch(
        updateServiceRequest({
          requestId: request.id,
          updates: { serviceProviderId: selectedProvider.id, assignedAt: new Date(), status: 'accepted' },
        })
      ).unwrap();
      navigation.navigate('ServiceTracking', { requestId: request.id, provider: selectedProvider });
    } catch (err) {
      Alert.alert('Assignment Failed', err || 'Could not assign provider.');
    }
  };

  const handleConfirmSelection = () => {
    if (!selectedProvider) {
      Alert.alert('Error', 'Please select a provider');
      return;
    }
    confirmAssignAndNavigate();
  };

  const handleAutoAssign = () => {
    if (providers.length === 0) {
      Alert.alert('No Providers Available', 'No providers are currently available in your area. Please try again later.');
      return;
    }
    const bestProvider = providers[0];
    setSelectedProvider(bestProvider);
    confirmAssignAndNavigate();
  };

  const formatDistance = (distance) => {
    if (distance < 1) {
      return `${Math.round(distance * 1000)}m`;
    }
    return `${distance.toFixed(1)}km`;
  };

  const formatRating = (rating) => {
    return rating ? `${rating.toFixed(1)} ⭐` : 'New';
  };

  const getEstimatedArrival = (distance) => {
    const estimatedMinutes = Math.round(distance * 2 + 5);
    return `${estimatedMinutes} min`;
  };

  const getProviderSpecializations = (provider) => {
    if (provider.userType === 'mechanic' && provider.businessInfo?.specializations) {
      return provider.businessInfo.specializations
        .slice(0, 3)
        .map(spec => spec.category)
        .join(', ');
    } else if (provider.userType === 'helper' && provider.helperInfo?.services) {
      return provider.helperInfo.services
        .slice(0, 3)
        .map(service => service.name)
        .join(', ');
    }
    return 'General services';
  };

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.loadingText}>Finding nearby providers...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Select a Provider</Text>
        <Text style={styles.subtitle}>
          {providers.length} providers found nearby
        </Text>
      </View>

      {error && (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{error}</Text>
          <Button
            title="Try Again"
            onPress={findProviders}
            variant="outline"
            size="small"
          />
        </View>
      )}

      <ScrollView style={styles.providersList}>
        {providers.map((provider) => (
          <TouchableOpacity
            key={provider.id}
            style={[
              styles.providerCard,
              selectedProvider?.id === provider.id && styles.selectedCard,
            ]}
            onPress={() => handleProviderSelect(provider)}
            activeOpacity={0.8}
          >
            <View style={styles.providerHeader}>
              <View style={styles.providerInfo}>
                <Text style={styles.providerName}>
                  {provider.personalInfo?.name || 'Provider'}
                </Text>
                <Text style={styles.providerType}>
                  {provider.userType === 'mechanic' ? '🔧 Mechanic' : '🛠️ Road Helper'}
                </Text>
              </View>
              <View style={styles.providerStats}>
                <Text style={styles.rating}>{formatRating(provider.performance?.rating)}</Text>
                <Text style={styles.distance}>{formatDistance(provider.distance)}</Text>
              </View>
            </View>

            <View style={styles.providerDetails}>
              <Text style={styles.specializations}>
                {getProviderSpecializations(provider)}
              </Text>
              <Text style={styles.arrivalTime}>
                Estimated arrival: {getEstimatedArrival(provider.distance)}
              </Text>
            </View>

            {provider.businessInfo?.businessName && (
              <Text style={styles.workshopName}>
                {provider.businessInfo.businessName}
              </Text>
            )}
          </TouchableOpacity>
        ))}
      </ScrollView>

      <View style={styles.footer}>
        {providers.length > 0 ? (
          <>
            <Button
              title="Auto-Assign Best Provider"
              onPress={handleAutoAssign}
              variant="secondary"
              style={styles.autoAssignButton}
            />
            <Button
              title="Confirm Selection"
              onPress={handleConfirmSelection}
              disabled={!selectedProvider}
              style={styles.confirmButton}
            />
          </>
        ) : (
          <View style={styles.noProvidersContainer}>
            <Text style={styles.noProvidersText}>
              No providers available in your area
            </Text>
            <Button
              title="Try Again"
              onPress={findProviders}
              variant="outline"
            />
          </View>
        )}
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: sizes.md,
    fontSize: sizes.fontSize.md,
    color: colors.text.secondary,
  },
  header: {
    padding: sizes.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  title: {
    fontSize: sizes.fontSize.xxl,
    fontWeight: 'bold',
    color: colors.text.primary,
    marginBottom: sizes.xs,
  },
  subtitle: {
    fontSize: sizes.fontSize.md,
    color: colors.text.secondary,
  },
  errorContainer: {
    margin: sizes.lg,
    padding: sizes.md,
    backgroundColor: colors.error + '10',
    borderRadius: sizes.borderRadius.md,
    alignItems: 'center',
  },
  errorText: {
    color: colors.error,
    fontSize: sizes.fontSize.sm,
    marginBottom: sizes.sm,
    textAlign: 'center',
  },
  providersList: {
    flex: 1,
    padding: sizes.lg,
  },
  providerCard: {
    backgroundColor: colors.surface,
    borderRadius: sizes.card.borderRadius,
    padding: sizes.card.padding,
    marginBottom: sizes.md,
    borderWidth: 2,
    borderColor: colors.border,
    ...sizes.shadow.sm,
  },
  selectedCard: {
    borderColor: colors.primary,
    backgroundColor: colors.primaryLight + '10',
  },
  providerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: sizes.sm,
  },
  providerInfo: {
    flex: 1,
  },
  providerName: {
    fontSize: sizes.fontSize.lg,
    fontWeight: '600',
    color: colors.text.primary,
    marginBottom: sizes.xs,
  },
  providerType: {
    fontSize: sizes.fontSize.sm,
    color: colors.text.secondary,
  },
  providerStats: {
    alignItems: 'flex-end',
  },
  rating: {
    fontSize: sizes.fontSize.sm,
    fontWeight: '600',
    color: colors.primary,
    marginBottom: sizes.xs,
  },
  distance: {
    fontSize: sizes.fontSize.sm,
    color: colors.text.secondary,
  },
  providerDetails: {
    marginBottom: sizes.sm,
  },
  specializations: {
    fontSize: sizes.fontSize.sm,
    color: colors.text.primary,
    marginBottom: sizes.xs,
  },
  arrivalTime: {
    fontSize: sizes.fontSize.sm,
    color: colors.text.secondary,
  },
  workshopName: {
    fontSize: sizes.fontSize.sm,
    color: colors.accent,
    fontStyle: 'italic',
  },
  footer: {
    padding: sizes.lg,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  autoAssignButton: {
    marginBottom: sizes.md,
  },
  confirmButton: {
    marginBottom: sizes.sm,
  },
  noProvidersContainer: {
    alignItems: 'center',
    paddingVertical: sizes.xl,
  },
  noProvidersText: {
    fontSize: sizes.fontSize.md,
    color: colors.text.secondary,
    marginBottom: sizes.lg,
    textAlign: 'center',
  },
});

export default ProviderSelectionScreen; 