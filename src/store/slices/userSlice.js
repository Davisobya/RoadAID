import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
// import { db } from '../../services/firebase/config';
// import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';

// Mock user profiles for testing
const mockUserProfiles = new Map();

// Async thunks
export const fetchUserProfile = createAsyncThunk(
  'user/fetchUserProfile',
  async (userId, { rejectWithValue }) => {
    try {
      // Mock fetch - replace with real Firestore later
      const profile = mockUserProfiles.get(userId);
      if (profile) {
        return profile;
      } else {
        return rejectWithValue('User not found');
      }
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const createUserProfile = createAsyncThunk(
  'user/createUserProfile',
  async ({ userId, userData }, { rejectWithValue }) => {
    try {
      // Mock create - replace with real Firestore later
      const profile = {
        ...userData,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      
      mockUserProfiles.set(userId, profile);
      return profile;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const updateUserProfile = createAsyncThunk(
  'user/updateUserProfile',
  async ({ userId, updates }, { rejectWithValue }) => {
    try {
      // Mock update - replace with real Firestore later
      const existingProfile = mockUserProfiles.get(userId);
      if (!existingProfile) {
        return rejectWithValue('User profile not found');
      }
      
      const updatedProfile = {
        ...existingProfile,
        ...updates,
        updatedAt: new Date(),
      };
      
      mockUserProfiles.set(userId, updatedProfile);
      return updates;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

const initialState = {
  profile: null,
  isLoading: false,
  error: null,
};

const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    setProfile: (state, action) => {
      state.profile = action.payload;
    },
    clearProfile: (state) => {
      state.profile = null;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch user profile
      .addCase(fetchUserProfile.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchUserProfile.fulfilled, (state, action) => {
        state.isLoading = false;
        state.profile = action.payload;
      })
      .addCase(fetchUserProfile.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      
      // Create user profile
      .addCase(createUserProfile.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(createUserProfile.fulfilled, (state, action) => {
        state.isLoading = false;
        state.profile = action.payload;
      })
      .addCase(createUserProfile.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      
      // Update user profile
      .addCase(updateUserProfile.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(updateUserProfile.fulfilled, (state, action) => {
        state.isLoading = false;
        state.profile = { ...state.profile, ...action.payload };
      })
      .addCase(updateUserProfile.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      });
  },
});

export const { setProfile, clearProfile, clearError } = userSlice.actions;

export default userSlice.reducer; 