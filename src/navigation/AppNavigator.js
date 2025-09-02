import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { useSelector } from 'react-redux';
import LoginScreen from '../screens/auth/LoginScreen';
import UserTypeSelectionScreen from '../screens/auth/UserTypeSelectionScreen';
import DriverRegistrationScreen from '../screens/driver/DriverRegistrationScreen';
import MechanicRegistrationScreen from '../screens/provider/MechanicRegistrationScreen';
import HelperRegistrationScreen from '../screens/provider/HelperRegistrationScreen';
import DriverNavigator from './DriverNavigator';
import ProviderNavigator from './ProviderNavigator';

const Stack = createStackNavigator();

const AppNavigator = () => {
  const { isAuthenticated, user } = useSelector((state) => state.auth);

  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
        }}
      >
        {!isAuthenticated ? (
          // Auth Stack
          <>
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="UserTypeSelection" component={UserTypeSelectionScreen} />
            <Stack.Screen name="DriverRegistration" component={DriverRegistrationScreen} />
            <Stack.Screen name="MechanicRegistration" component={MechanicRegistrationScreen} />
            <Stack.Screen name="HelperRegistration" component={HelperRegistrationScreen} />
          </>
        ) : (
          // Main App Stack
          <>
            {user?.userType === 'driver' ? (
              <Stack.Screen name="DriverApp" component={DriverNavigator} />
            ) : (
              <Stack.Screen name="ProviderApp" component={ProviderNavigator} />
            )}
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default AppNavigator; 