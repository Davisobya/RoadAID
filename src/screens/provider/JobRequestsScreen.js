import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  Alert,
  RefreshControl,
} from 'react-native';
import { useSelector } from 'react-redux';
import { colors } from '../../utils/constants/colors';
import { sizes } from '../../utils/constants/sizes';
import Button from '../../components/common/Button';

// Mock data for demonstration - in real app, this would come from Firestore
const mockRequests = [
  {
    id: '1',
    driverName: 'John Doe',
    problem: {
      category: 'engine',
      description: 'Car won\'t start, making strange noises',
    },
    location: {
      address: 'Kampala Road, Central Business District',
      distance: 2.5,
    },
    urgencyLevel: 'urgent',
    estimatedEarnings: 25000,
    requestedAt: new Date(Date.now() - 10 * 60 * 1000), // 10 minutes ago
  },
  {
    id: '2',
    driverName: 'Sarah Smith',
    problem: {
      category: 'tire',
      description: 'Flat tire, need replacement',
    },
    location: {
      address: 'Entebbe Road, near Airport',
      distance: 8.2,
    },
    urgencyLevel: 'normal',
    estimatedEarnings: 15000,
    requestedAt: new Date(Date.now() - 25 * 60 * 1000), // 25 minutes ago
  },
  {
    id: '3',
    driverName: 'Mike Johnson',
    problem: {
      category: 'battery',
      description: 'Battery dead, need jump start',
    },
    location: {
      address: 'Kololo Airstrip Road',
      distance: 1.8,
    },
    urgencyLevel: 'emergency',
    estimatedEarnings: 30000,
    requestedAt: new Date(Date.now() - 5 * 60 * 1000), // 5 minutes ago
  },
];

const JobRequestsScreen = ({ navigation }) => {
  const { user } = useSelector((state) => state.auth);
  const [requests, setRequests] = useState(mockRequests);
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = async () => {
    setRefreshing(true);
    // TODO: Fetch real requests from Firestore
    setTimeout(() => {
      setRefreshing(false);
    }, 1000);
  };

  const handleAcceptRequest = (requestId) => {
    Alert.alert(
      'Accept Request',
      'Are you sure you want to accept this request?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Accept',
          onPress: () => {
            // TODO: Update request status in Firestore
            setRequests(prev => prev.filter(req => req.id !== requestId));
            Alert.alert('Request Accepted', 'You have been assigned to this request.');
            // Navigate to job details or tracking screen
          },
        },
      ]
    );
  };

  const handleDeclineRequest = (requestId) => {
    Alert.alert(
      'Decline Request',
      'Are you sure you want to decline this request?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Decline',
          style: 'destructive',
          onPress: () => {
            // TODO: Update request status in Firestore
            setRequests(prev => prev.filter(req => req.id !== requestId));
          },
        },
      ]
    );
  };

  const getUrgencyColor = (urgency) => {
    switch (urgency) {
      case 'emergency':
        return colors.error;
      case 'urgent':
        return colors.warning;
      default:
        return colors.success;
    }
  };

  const getUrgencyIcon = (urgency) => {
    switch (urgency) {
      case 'emergency':
        return '🚨';
      case 'urgent':
        return '⚠️';
      default:
        return '📋';
    }
  };

  const formatTimeAgo = (date) => {
    const now = new Date();
    const diffInMinutes = Math.floor((now - date) / (1000 * 60));
    
    if (diffInMinutes < 1) return 'Just now';
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
    
    const diffInHours = Math.floor(diffInMinutes / 60);
    if (diffInHours < 24) return `${diffInHours}h ago`;
    
    const diffInDays = Math.floor(diffInHours / 24);
    return `${diffInDays}d ago`;
  };

  const formatEarnings = (amount) => {
    return `UGX ${amount.toLocaleString()}`;
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Job Requests</Text>
        <Text style={styles.subtitle}>
          {requests.length} active requests
        </Text>
      </View>

      <ScrollView
        style={styles.requestsList}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {requests.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyStateText}>No active requests</Text>
            <Text style={styles.emptyStateSubtext}>
              New requests will appear here when available
            </Text>
          </View>
        ) : (
          requests.map((request) => (
            <View key={request.id} style={styles.requestCard}>
              <View style={styles.requestHeader}>
                <View style={styles.requestInfo}>
                  <Text style={styles.driverName}>{request.driverName}</Text>
                  <Text style={styles.timeAgo}>{formatTimeAgo(request.requestedAt)}</Text>
                </View>
                <View style={styles.urgencyBadge}>
                  <Text style={styles.urgencyIcon}>
                    {getUrgencyIcon(request.urgencyLevel)}
                  </Text>
                  <Text
                    style={[
                      styles.urgencyText,
                      { color: getUrgencyColor(request.urgencyLevel) },
                    ]}
                  >
                    {request.urgencyLevel.toUpperCase()}
                  </Text>
                </View>
              </View>

              <View style={styles.problemSection}>
                <Text style={styles.problemCategory}>
                  {request.problem.category.toUpperCase()}
                </Text>
                <Text style={styles.problemDescription}>
                  {request.problem.description}
                </Text>
              </View>

              <View style={styles.locationSection}>
                <Text style={styles.locationLabel}>📍 Location</Text>
                <Text style={styles.locationText}>{request.location.address}</Text>
                <Text style={styles.distanceText}>
                  {request.location.distance.toFixed(1)}km away
                </Text>
              </View>

              <View style={styles.earningsSection}>
                <Text style={styles.earningsLabel}>Estimated Earnings</Text>
                <Text style={styles.earningsAmount}>
                  {formatEarnings(request.estimatedEarnings)}
                </Text>
              </View>

              <View style={styles.actionButtons}>
                <Button
                  title="Decline"
                  onPress={() => handleDeclineRequest(request.id)}
                  variant="outline"
                  style={styles.declineButton}
                />
                <Button
                  title="Accept"
                  onPress={() => handleAcceptRequest(request.id)}
                  style={styles.acceptButton}
                />
              </View>
            </View>
          ))
        )}
      </ScrollView>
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
    fontSize: sizes.fontSize.md,
    color: colors.text.secondary,
  },
  requestsList: {
    flex: 1,
    padding: sizes.lg,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: sizes.xl,
  },
  emptyStateText: {
    fontSize: sizes.fontSize.lg,
    color: colors.text.secondary,
    marginBottom: sizes.sm,
  },
  emptyStateSubtext: {
    fontSize: sizes.fontSize.sm,
    color: colors.text.secondary,
    textAlign: 'center',
  },
  requestCard: {
    backgroundColor: colors.surface,
    borderRadius: sizes.card.borderRadius,
    padding: sizes.card.padding,
    marginBottom: sizes.md,
    ...sizes.shadow.sm,
  },
  requestHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: sizes.md,
  },
  requestInfo: {
    flex: 1,
  },
  driverName: {
    fontSize: sizes.fontSize.lg,
    fontWeight: '600',
    color: colors.text.primary,
    marginBottom: sizes.xs,
  },
  timeAgo: {
    fontSize: sizes.fontSize.sm,
    color: colors.text.secondary,
  },
  urgencyBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.gray[100],
    paddingHorizontal: sizes.sm,
    paddingVertical: sizes.xs,
    borderRadius: sizes.borderRadius.sm,
  },
  urgencyIcon: {
    fontSize: sizes.fontSize.sm,
    marginRight: sizes.xs,
  },
  urgencyText: {
    fontSize: sizes.fontSize.xs,
    fontWeight: '600',
  },
  problemSection: {
    marginBottom: sizes.md,
  },
  problemCategory: {
    fontSize: sizes.fontSize.sm,
    fontWeight: '600',
    color: colors.primary,
    marginBottom: sizes.xs,
  },
  problemDescription: {
    fontSize: sizes.fontSize.sm,
    color: colors.text.primary,
    lineHeight: 20,
  },
  locationSection: {
    marginBottom: sizes.md,
  },
  locationLabel: {
    fontSize: sizes.fontSize.sm,
    fontWeight: '600',
    color: colors.text.primary,
    marginBottom: sizes.xs,
  },
  locationText: {
    fontSize: sizes.fontSize.sm,
    color: colors.text.primary,
    marginBottom: sizes.xs,
  },
  distanceText: {
    fontSize: sizes.fontSize.sm,
    color: colors.text.secondary,
  },
  earningsSection: {
    marginBottom: sizes.md,
    padding: sizes.sm,
    backgroundColor: colors.success + '10',
    borderRadius: sizes.borderRadius.sm,
  },
  earningsLabel: {
    fontSize: sizes.fontSize.sm,
    color: colors.text.secondary,
    marginBottom: sizes.xs,
  },
  earningsAmount: {
    fontSize: sizes.fontSize.lg,
    fontWeight: 'bold',
    color: colors.success,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: sizes.sm,
  },
  declineButton: {
    flex: 1,
  },
  acceptButton: {
    flex: 1,
  },
});

export default JobRequestsScreen; 