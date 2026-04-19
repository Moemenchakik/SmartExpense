import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar, ActivityIndicator, View } from 'react-native';
import AuthNavigator from './src/navigation/AuthNavigator';
import DashboardScreen from './src/screens/DashboardScreen';
import ManagerScreen from './src/screens/ManagerScreen';
import AddExpenseScreen from './src/screens/AddExpenseScreen';
import { AuthProvider, useAuth } from './src/context/AuthContext';
import { theme } from './src/theme/theme';

const AppStack = createStackNavigator();

const AppNavigator = () => {
  const { user } = useAuth();
  
  return (
    <AppStack.Navigator screenOptions={{ headerShown: false }}>
      {user?.role === 'Manager' ? (
        <AppStack.Screen name="ManagerHome" component={ManagerScreen} />
      ) : (
        <>
          <AppStack.Screen name="Dashboard" component={DashboardScreen} />
          <AppStack.Screen name="AddExpense" component={AddExpenseScreen} />
        </>
      )}
    </AppStack.Navigator>
  );
};

const RootNavigator = () => {
  const { token, loading } = useAuth();

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: theme.colors.background }}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </View>
    );
  }

  return (
    <NavigationContainer>
      {token ? <AppNavigator /> : <AuthNavigator />}
    </NavigationContainer>
  );
};

function App() {
  return (
    <SafeAreaProvider>
      <StatusBar barStyle="dark-content" backgroundColor="#F9FAFB" />
      <AuthProvider>
        <RootNavigator />
      </AuthProvider>
    </SafeAreaProvider>
  );
}

export default App;
