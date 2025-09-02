import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import ProviderDashboardScreen from '../screens/provider/ProviderDashboardScreen';
import JobRequestsScreen from '../screens/provider/JobRequestsScreen';

const Stack = createStackNavigator();

const ProviderNavigator = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="ProviderDashboard" component={ProviderDashboardScreen} />
    <Stack.Screen name="JobRequests" component={JobRequestsScreen} />
    {/* Add more provider screens here as needed */}
  </Stack.Navigator>
);

export default ProviderNavigator; 