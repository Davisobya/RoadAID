import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

// In-memory mock store for requests during development
const mockRequestsDb = [];

// Async thunks
export const createServiceRequest = createAsyncThunk(
  'request/createServiceRequest',
  async (requestData, { rejectWithValue }) => {
    try {
      const newRequest = {
        id: Date.now().toString(),
        ...requestData,
        status: requestData.status || 'pending',
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      mockRequestsDb.unshift(newRequest);
      return newRequest;
    } catch (error) {
      return rejectWithValue(error.message || 'Failed to create request');
    }
  }
);

export const updateServiceRequest = createAsyncThunk(
  'request/updateServiceRequest',
  async ({ requestId, updates }, { rejectWithValue }) => {
    try {
      const index = mockRequestsDb.findIndex(r => r.id === requestId);
      if (index === -1) return rejectWithValue('Request not found');
      mockRequestsDb[index] = { ...mockRequestsDb[index], ...updates, updatedAt: new Date() };
      return { id: requestId, ...updates };
    } catch (error) {
      return rejectWithValue(error.message || 'Failed to update request');
    }
  }
);

export const fetchUserRequests = createAsyncThunk(
  'request/fetchUserRequests',
  async ({ userId, userType }, { rejectWithValue }) => {
    try {
      const field = userType === 'driver' ? 'driverId' : 'serviceProviderId';
      const requests = mockRequestsDb
        .filter(r => r[field] === userId)
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, 20);
      return requests;
    } catch (error) {
      return rejectWithValue(error.message || 'Failed to fetch requests');
    }
  }
);

const initialState = {
  currentRequest: null,
  userRequests: [],
  isLoading: false,
  error: null,
};

const requestSlice = createSlice({
  name: 'request',
  initialState,
  reducers: {
    setCurrentRequest: (state, action) => {
      state.currentRequest = action.payload;
    },
    clearCurrentRequest: (state) => {
      state.currentRequest = null;
    },
    addRequest: (state, action) => {
      state.userRequests.unshift(action.payload);
    },
    updateRequest: (state, action) => {
      const index = state.userRequests.findIndex(
        req => req.id === action.payload.id
      );
      if (index !== -1) {
        state.userRequests[index] = { ...state.userRequests[index], ...action.payload };
      }
      if (state.currentRequest?.id === action.payload.id) {
        state.currentRequest = { ...state.currentRequest, ...action.payload };
      }
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Create service request
      .addCase(createServiceRequest.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(createServiceRequest.fulfilled, (state, action) => {
        state.isLoading = false;
        state.currentRequest = action.payload;
        state.userRequests.unshift(action.payload);
      })
      .addCase(createServiceRequest.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // Update service request
      .addCase(updateServiceRequest.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(updateServiceRequest.fulfilled, (state, action) => {
        state.isLoading = false;
        const index = state.userRequests.findIndex(
          req => req.id === action.payload.id
        );
        if (index !== -1) {
          state.userRequests[index] = { ...state.userRequests[index], ...action.payload };
        }
        if (state.currentRequest?.id === action.payload.id) {
          state.currentRequest = { ...state.currentRequest, ...action.payload };
        }
      })
      .addCase(updateServiceRequest.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      })
      // Fetch user requests
      .addCase(fetchUserRequests.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchUserRequests.fulfilled, (state, action) => {
        state.isLoading = false;
        state.userRequests = action.payload;
      })
      .addCase(fetchUserRequests.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload;
      });
  },
});

export const { 
  setCurrentRequest, 
  clearCurrentRequest, 
  addRequest, 
  updateRequest, 
  clearError 
} = requestSlice.actions;

export default requestSlice.reducer; 