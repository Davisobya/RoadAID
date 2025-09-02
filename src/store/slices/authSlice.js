import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
// import { auth } from '../../services/firebase/config';
// import { 
//   signInWithPhoneNumber, 
//   RecaptchaVerifier,
//   signOut as firebaseSignOut 
// } from 'firebase/auth';

// Mock user database for testing
const mockUsers = [
  {
    id: '1',
    username: 'driver1',
    email: 'driver1@example.com',
    password: 'password123',
    userType: 'driver',
    nationalId: null,
    name: 'John Driver',
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: '2',
    username: 'mechanic1',
    email: 'mechanic1@example.com',
    password: 'password123',
    userType: 'mechanic',
    nationalId: '1234567890123456',
    name: 'Mike Mechanic',
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: '3',
    username: 'helper1',
    email: 'helper1@example.com',
    password: 'password123',
    userType: 'helper',
    nationalId: '9876543210987654',
    name: 'Sarah Helper',
    createdAt: new Date(),
    updatedAt: new Date(),
  },
];

// Async thunks
export const signInWithCredentials = createAsyncThunk(
  'auth/signInWithCredentials',
  async ({ username, password }, { rejectWithValue }) => {
    try {
      // Mock authentication - replace with real Firebase auth later
      const user = mockUsers.find(u => 
        u.username === username && u.password === password
      );
      
      if (!user) {
        return rejectWithValue('Invalid username or password');
      }
      
      // Return user data without password
      const { password: _, ...userWithoutPassword } = user;
      return userWithoutPassword;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const signUpWithCredentials = createAsyncThunk(
  'auth/signUpWithCredentials',
  async ({ username, email, password, userType, nationalId }, { rejectWithValue }) => {
    try {
      // Mock signup - replace with real Firebase auth later
      const existingUser = mockUsers.find(u => 
        u.username === username || u.email === email
      );
      
      if (existingUser) {
        return rejectWithValue('Username or email already exists');
      }
      
      // Create new user (in real app, this would be saved to Firebase)
      const newUser = {
        id: Date.now().toString(),
        username,
        email,
        password,
        userType, // Now set during signup
        nationalId: nationalId || null, // National ID for mechanics/helpers
        name: username,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      
      // Add to mock database
      mockUsers.push(newUser);
      
      // Return user data without password
      const { password: _, ...userWithoutPassword } = newUser;
      return userWithoutPassword;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

export const signOut = createAsyncThunk(
  'auth/signOut',
  async (_, { rejectWithValue }) => {
    try {
      // Mock sign out
      console.log('Mock: Sign out requested');
      return null;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

const initialState = {
  user: null,
  isAuthenticated: false,
  isLoading: false,
  error: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setUser: (state, action) => {
      state.user = action.payload;
      state.isAuthenticated = !!action.payload;
    },
    clearError: (state) => {
      state.error = null;
    },
    setLoading: (state, action) => {
      state.isLoading = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      // Sign in with credentials
      .addCase(signInWithCredentials.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(signInWithCredentials.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload;
        state.isAuthenticated = true;
      })
      .addCase(signInWithCredentials.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      
      // Sign up with credentials
      .addCase(signUpWithCredentials.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(signUpWithCredentials.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload;
        state.isAuthenticated = true;
      })
      .addCase(signUpWithCredentials.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      
      // Sign out
      .addCase(signOut.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(signOut.fulfilled, (state) => {
        state.isLoading = false;
        state.user = null;
        state.isAuthenticated = false;
      })
      .addCase(signOut.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      });
  },
});

export const { 
  setUser, 
  clearError, 
  setLoading 
} = authSlice.actions;

export default authSlice.reducer; 