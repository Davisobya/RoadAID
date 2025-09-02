import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  Alert,
  TouchableOpacity,
  Image,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import * as ImagePicker from 'expo-image-picker';
import { createServiceRequest } from '../../store/slices/requestSlice';
import { getCurrentLocation } from '../../store/slices/locationSlice';
import { colors } from '../../utils/constants/colors';
import { sizes } from '../../utils/constants/sizes';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';

const problemCategories = [
  'Engine',
  'Tire',
  'Battery',
  'Fuel',
  'Overheating',
  'Electrical',
  'Gearbox',
  'Other',
];
const urgencyLevels = ['Normal', 'Urgent', 'Emergency'];

const RequestHelpScreen = ({ navigation }) => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { isLoading } = useSelector((state) => state.request);
  const { currentLocation } = useSelector((state) => state.location);

  const [category, setCategory] = useState(problemCategories[0]);
  const [description, setDescription] = useState('');
  const [photo, setPhoto] = useState(null);
  const [urgency, setUrgency] = useState(urgencyLevels[0]);
  const [error, setError] = useState(null);

  React.useEffect(() => {
    if (!currentLocation) {
      dispatch(getCurrentLocation());
    }
  }, [dispatch, currentLocation]);

  const handlePickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Denied', 'Camera roll permissions are required.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.7,
    });
    if (!result.canceled && result.assets && result.assets.length > 0) {
      setPhoto(result.assets[0].uri);
    }
  };

  const validate = () => {
    if (!category) return 'Problem category is required.';
    if (!description.trim()) return 'Description is required.';
    if (!currentLocation) return 'Location is required.';
    if (!urgency) return 'Urgency is required.';
    return null;
  };

  const handleSubmit = async () => {
    setError(null);
    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    try {
      const requestData = {
        driverId: user.id,
        status: 'pending',
        serviceType: 'mechanic', // Default to mechanic, can be changed later
        problem: {
          category: category.toLowerCase(),
          description: description,
          severity: urgency === 'Emergency' ? 'critical' : urgency === 'Urgent' ? 'high' : 'medium',
          media: photo ? [{ photoId: '1', url: photo, uploadedAt: new Date() }] : [],
        },
        location: {
          latitude: currentLocation?.latitude || 0,
          longitude: currentLocation?.longitude || 0,
          address: 'Location will be updated',
        },
        urgencyLevel: urgency.toLowerCase(),
        requestedAt: new Date(),
        updatedAt: new Date(),
      };

      const createdRequest = await dispatch(createServiceRequest(requestData)).unwrap();
      
      // Navigate to provider selection with created request
      navigation.navigate('ProviderSelection', { request: createdRequest });
    } catch (err) {
      setError(err || 'Failed to submit request. Please try again.');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={styles.title}>Request Help</Text>

        <Text style={styles.label}>Problem Category</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoryScroll}>
          {problemCategories.map((cat) => (
            <TouchableOpacity
              key={cat}
              style={[
                styles.categoryOption,
                category === cat && styles.categoryOptionSelected,
              ]}
              onPress={() => setCategory(cat)}
            >
              <Text
                style={[
                  styles.categoryOptionText,
                  category === cat && styles.categoryOptionTextSelected,
                ]}
              >
                {cat}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <Input
          label="Description"
          placeholder="Describe the problem in detail"
          value={description}
          onChangeText={setDescription}
          multiline
          numberOfLines={3}
        />

        <Text style={styles.label}>Photo (optional)</Text>
        <TouchableOpacity style={styles.photoPicker} onPress={handlePickImage}>
          {photo ? (
            <Image source={{ uri: photo }} style={styles.photo} />
          ) : (
            <View style={styles.photoPlaceholder}>
              <Text style={styles.photoPlaceholderText}>Add Photo</Text>
            </View>
          )}
        </TouchableOpacity>

        <Text style={styles.label}>Location</Text>
        <View style={styles.locationBox}>
          {currentLocation ? (
            <Text style={styles.locationText}>
              Lat: {currentLocation.latitude.toFixed(5)}, Lng: {currentLocation.longitude.toFixed(5)}
            </Text>
          ) : (
            <Text style={styles.locationText}>Fetching location...</Text>
          )}
        </View>

        <Text style={styles.label}>Urgency</Text>
        <View style={styles.urgencyContainer}>
          {urgencyLevels.map((level) => (
            <TouchableOpacity
              key={level}
              style={[
                styles.urgencyOption,
                urgency === level && styles.urgencyOptionSelected,
              ]}
              onPress={() => setUrgency(level)}
            >
              <Text
                style={[
                  styles.urgencyOptionText,
                  urgency === level && styles.urgencyOptionTextSelected,
                ]}
              >
                {level}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {error && <Text style={styles.errorText}>{error}</Text>}

        <Button
          title="Submit Request"
          onPress={handleSubmit}
          loading={isLoading}
          style={styles.button}
        />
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
  title: {
    fontSize: sizes.fontSize.xxl,
    fontWeight: 'bold',
    color: colors.primary,
    marginBottom: sizes.lg,
    textAlign: 'center',
  },
  label: {
    fontSize: sizes.fontSize.sm,
    color: colors.text.primary,
    fontWeight: '500',
    marginBottom: sizes.xs,
    marginTop: sizes.md,
  },
  categoryScroll: {
    flexDirection: 'row',
    marginBottom: sizes.md,
  },
  categoryOption: {
    paddingVertical: sizes.xs,
    paddingHorizontal: sizes.md,
    borderRadius: sizes.borderRadius.md,
    backgroundColor: colors.gray[100],
    marginRight: sizes.sm,
    borderWidth: 1,
    borderColor: colors.gray[300],
  },
  categoryOptionSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  categoryOptionText: {
    color: colors.text.primary,
    fontSize: sizes.fontSize.sm,
  },
  categoryOptionTextSelected: {
    color: colors.white,
    fontWeight: 'bold',
  },
  photoPicker: {
    alignSelf: 'flex-start',
    marginBottom: sizes.md,
  },
  photo: {
    width: 120,
    height: 90,
    borderRadius: sizes.borderRadius.md,
    borderWidth: 2,
    borderColor: colors.primary,
  },
  photoPlaceholder: {
    width: 120,
    height: 90,
    borderRadius: sizes.borderRadius.md,
    backgroundColor: colors.gray[200],
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.gray[400],
  },
  photoPlaceholderText: {
    color: colors.gray[500],
    fontSize: sizes.fontSize.md,
  },
  locationBox: {
    backgroundColor: colors.gray[100],
    borderRadius: sizes.borderRadius.sm,
    padding: sizes.sm,
    marginBottom: sizes.md,
  },
  locationText: {
    color: colors.text.primary,
    fontSize: sizes.fontSize.sm,
  },
  urgencyContainer: {
    flexDirection: 'row',
    marginBottom: sizes.lg,
  },
  urgencyOption: {
    paddingVertical: sizes.xs,
    paddingHorizontal: sizes.md,
    borderRadius: sizes.borderRadius.md,
    backgroundColor: colors.gray[100],
    marginRight: sizes.sm,
    borderWidth: 1,
    borderColor: colors.gray[300],
  },
  urgencyOptionSelected: {
    backgroundColor: colors.accent,
    borderColor: colors.accent,
  },
  urgencyOptionText: {
    color: colors.text.primary,
    fontSize: sizes.fontSize.sm,
  },
  urgencyOptionTextSelected: {
    color: colors.white,
    fontWeight: 'bold',
  },
  errorText: {
    color: colors.error,
    textAlign: 'center',
    marginVertical: sizes.md,
    fontSize: sizes.fontSize.sm,
  },
  button: {
    marginTop: sizes.lg,
  },
});

export default RequestHelpScreen; 