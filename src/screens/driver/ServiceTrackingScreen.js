import React from 'react';
import { View, Text, StyleSheet, SafeAreaView, Alert } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { colors } from '../../utils/constants/colors';
import { sizes } from '../../utils/constants/sizes';
import Button from '../../components/common/Button';
import { updateServiceRequest } from '../../store/slices/requestSlice';

const ServiceTrackingScreen = ({ route, navigation }) => {
  const dispatch = useDispatch();
  const { requestId, provider } = route.params || {};
  const { userRequests } = useSelector((state) => state.request);
  const request = userRequests.find(r => r.id === requestId);

  const userCoords = {
    latitude: request?.location?.latitude || 0,
    longitude: request?.location?.longitude || 0,
  };
  const providerCoords = {
    latitude: provider?.location?.current?.coordinates?.latitude || 0,
    longitude: provider?.location?.current?.coordinates?.longitude || 0,
  };

  const calculateDistanceKm = (lat1, lon1, lat2, lon2) => {
    const R = 6371;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = Math.sin(dLat/2) ** 2 + Math.cos(lat1 * Math.PI/180) * Math.cos(lat2 * Math.PI/180) * Math.sin(dLon/2) ** 2;
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  };

  const distanceKm = calculateDistanceKm(
    userCoords.latitude,
    userCoords.longitude,
    providerCoords.latitude,
    providerCoords.longitude
  );

  const etaText = (() => {
    if (!isFinite(distanceKm)) return '—';
    const minutes = Math.round(distanceKm * 2 + 5);
    return `${minutes} min`;
  })();

  const handleCancel = () => {
    Alert.alert('Cancel Request', 'Are you sure you want to cancel this request?', [
      { text: 'No', style: 'cancel' },
      {
        text: 'Yes, Cancel',
        style: 'destructive',
        onPress: async () => {
          try {
            await dispatch(updateServiceRequest({ requestId, updates: { status: 'cancelled' } })).unwrap();
            navigation.navigate('DriverDashboard');
          } catch (e) {
            Alert.alert('Failed', e || 'Could not cancel request');
          }
        },
      },
    ]);
  };

  const handleMarkArrived = async () => {
    try {
      await dispatch(updateServiceRequest({ requestId, updates: { status: 'in_progress' } })).unwrap();
    } catch (e) {
      Alert.alert('Failed', e || 'Could not update status');
    }
  };

  const steps = [
    { key: 'pending', label: 'Requested' },
    { key: 'accepted', label: 'Accepted' },
    { key: 'in_progress', label: 'In Progress' },
    { key: 'completed', label: 'Completed' },
  ];
  const currentStatus = request?.status || 'accepted';
  const currentIndex = Math.max(0, steps.findIndex(s => s.key === currentStatus));

  // Try to load react-native-maps lazily so Expo Go users don't crash
  let MapViewComp = null;
  let MarkerComp = null;
  try {
    // eslint-disable-next-line global-require
    const maps = require('react-native-maps');
    MapViewComp = maps.default || maps.MapView;
    MarkerComp = maps.Marker;
  } catch (e) {
    MapViewComp = null;
    MarkerComp = null;
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Service Tracking</Text>
        <Text style={styles.subtitle}>Request #{requestId}</Text>
      </View>

      {MapViewComp ? (
        <MapViewComp
          style={styles.map}
          initialRegion={{
            latitude: userCoords.latitude || 0,
            longitude: userCoords.longitude || 0,
            latitudeDelta: 0.05,
            longitudeDelta: 0.05,
          }}
        >
          <MarkerComp
            coordinate={userCoords}
            title="You"
            description="Driver location"
            pinColor={colors.primary}
          />
          <MarkerComp
            coordinate={providerCoords}
            title={provider?.personalInfo?.name || 'Provider'}
            description={provider?.userType === 'mechanic' ? 'Mechanic' : 'Road Helper'}
            pinColor={colors.accent}
          />
        </MapViewComp>
      ) : (
        <View style={styles.mapFallback}>
          <Text style={styles.mapFallbackTitle}>Map unavailable in Expo Go</Text>
          <Text style={styles.mapFallbackText}>Build a development client to enable maps, or continue without the map.</Text>
        </View>
      )}

      <View style={styles.timeline}>
        {steps.map((step, idx) => {
          const isDone = idx <= currentIndex;
          return (
            <View key={step.key} style={styles.timelineStep}>
              <View style={[styles.dot, { backgroundColor: isDone ? colors.primary : colors.gray[300] }]} />
              <Text style={[styles.stepLabel, { color: isDone ? colors.text.primary : colors.text.secondary }]}>{step.label}</Text>
              {idx < steps.length - 1 && <View style={[styles.connector, { backgroundColor: isDone ? colors.primary : colors.gray[300] }]} />}
            </View>
          );
        })}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Assigned Provider</Text>
        <Text style={styles.value}>{provider?.personalInfo?.name || 'Provider'} ({provider?.userType})</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Status</Text>
        <Text style={styles.value}>{currentStatus}</Text>
        <Text style={styles.muted}>ETA: {etaText}</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Problem</Text>
        <Text style={styles.value}>{request?.problem?.category?.toUpperCase()}</Text>
        <Text style={styles.muted}>{request?.problem?.description}</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Location</Text>
        <Text style={styles.value}>
          Lat: {request?.location?.latitude?.toFixed?.(5)}, Lng: {request?.location?.longitude?.toFixed?.(5)}
        </Text>
      </View>

      <View style={styles.actions}>
        <Button title="Cancel Request" variant="outline" onPress={handleCancel} style={styles.actionBtn} />
        <Button title="Mark Arrived" onPress={handleMarkArrived} style={styles.actionBtn} />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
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
    fontSize: sizes.fontSize.sm,
    color: colors.text.secondary,
  },
  map: {
    height: 260,
  },
  timeline: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: sizes.lg,
    paddingVertical: sizes.md,
  },
  timelineStep: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  connector: {
    width: sizes.md,
    height: 2,
    marginHorizontal: sizes.xs,
  },
  stepLabel: {
    fontSize: sizes.fontSize.xs,
    marginLeft: sizes.xs,
    marginRight: sizes.sm,
  },
  section: {
    paddingHorizontal: sizes.lg,
    paddingVertical: sizes.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  sectionTitle: {
    fontSize: sizes.fontSize.sm,
    color: colors.text.secondary,
    marginBottom: sizes.xs,
  },
  value: {
    fontSize: sizes.fontSize.md,
    color: colors.text.primary,
  },
  muted: {
    fontSize: sizes.fontSize.sm,
    color: colors.text.secondary,
    marginTop: sizes.xs,
  },
  actions: {
    flexDirection: 'row',
    padding: sizes.lg,
    gap: sizes.sm,
  },
  actionBtn: {
    flex: 1,
  },
  mapFallback: {
    height: 260,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.gray[100],
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  mapFallbackTitle: {
    fontSize: sizes.fontSize.md,
    color: colors.text.primary,
    marginBottom: sizes.xs,
    fontWeight: '600',
  },
  mapFallbackText: {
    fontSize: sizes.fontSize.sm,
    color: colors.text.secondary,
  },
});

export default ServiceTrackingScreen;


