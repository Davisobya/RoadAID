import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import DriverDashboardScreen from '../screens/driver/DriverDashboardScreen';
import RequestHelpScreen from '../screens/driver/RequestHelpScreen';
import ProviderSelectionScreen from '../screens/driver/ProviderSelectionScreen';
import ServiceTrackingScreen from '../screens/driver/ServiceTrackingScreen';

const Stack = createStackNavigator();

const DriverNavigator = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="DriverDashboard" component={DriverDashboardScreen} />
    <Stack.Screen name="RequestHelp" component={RequestHelpScreen} />
    <Stack.Screen name="ProviderSelection" component={ProviderSelectionScreen} />
    <Stack.Screen name="ServiceTracking" component={ServiceTrackingScreen} />
  </Stack.Navigator>
);

export default DriverNavigator; 