import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import * as Location from 'expo-location';

// Async thunks
export const getCurrentLocation = createAsyncThunk(
  'location/getCurrentLocation',
  async (_, { rejectWithValue }) => {
    try {
      // Request permissions
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        return rejectWithValue('Location permission denied');
      }

      // Get current location
      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });

      return {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
        accuracy: location.coords.accuracy,
        timestamp: location.timestamp,
      };
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const getAddressFromCoords = createAsyncThunk(
  'location/getAddressFromCoords',
  async ({ latitude, longitude }, { rejectWithValue }) => {
    try {
      const address = await Location.reverseGeocodeAsync({
        latitude,
        longitude,
      });

      if (address.length > 0) {
        const location = address[0];
        return {
          street: location.street || '',
          city: location.city || '',
          district: location.district || '',
          region: location.region || '',
          country: location.country || '',
          postalCode: location.postalCode || '',
          fullAddress: [
            location.street,
            location.city,
            location.district,
            location.region,
            location.country,
          ].filter(Boolean).join(', '),
        };
      } else {
        return rejectWithValue('No address found');
      }
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

const initialState = {
  currentLocation: null,
  address: null,
  isLoading: false,
  error: null,
  permissionStatus: null,
};

const locationSlice = createSlice({
  name: 'location',
  initialState,
  reducers: {
    setLocation: (state, action) => {
      state.currentLocation = action.payload;
    },
    setAddress: (state, action) => {
      state.address = action.payload;
    },
    setPermissionStatus: (state, action) => {
      state.permissionStatus = action.payload;
    },
    clearLocation: (state) => {
      state.currentLocation = null;
      state.address = null;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Get current location
      .addCase(getCurrentLocation.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(getCurrentLocation.fulfilled, (state, action) => {
        state.isLoading = false;
        state.currentLocation = action.payload;
      })
      .addCase(getCurrentLocation.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      
      // Get address from coordinates
      .addCase(getAddressFromCoords.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(getAddressFromCoords.fulfilled, (state, action) => {
        state.isLoading = false;
        state.address = action.payload;
      })
      .addCase(getAddressFromCoords.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      });
  },
});

export const { 
  setLocation, 
  setAddress, 
  setPermissionStatus, 
  clearLocation, 
  clearError 
} = locationSlice.actions;

export default locationSlice.reducer; 