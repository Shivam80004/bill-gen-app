// Main App entry point with navigation setup
import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { AppProvider } from './src/context/AppContext';
import BillingScreen from './src/screens/BillingScreen';
import BillPreviewScreen from './src/screens/BillPreviewScreen';
import SettingsScreen from './src/screens/SettingsScreen';
import BillHistoryScreen from './src/screens/BillHistoryScreen';

const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1, marginTop: 30 }}>
      <SafeAreaProvider>
        <AppProvider>
          <NavigationContainer>
            <Stack.Navigator
              initialRouteName="Billing"
              screenOptions={{
                headerShown: false,
                contentStyle: { backgroundColor: '#FFFFFF' },
                animation: 'slide_from_right',
              }}
            >
              <Stack.Screen
                name="Billing"
                component={BillingScreen}
              />
              <Stack.Screen
                name="BillPreview"
                component={BillPreviewScreen}
                options={{
                  gestureEnabled: false,
                }}
              />
              <Stack.Screen
                name="Settings"
                component={SettingsScreen}
              />
              <Stack.Screen
                name="BillHistory"
                component={BillHistoryScreen}
              />
            </Stack.Navigator>
          </NavigationContainer>
          <StatusBar style="auto" />
        </AppProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
