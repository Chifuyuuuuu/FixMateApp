// App.js
import React, { useState, useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LogBox } from 'react-native';
import ErrorBoundary from './src/components/ErrorBoundary';
import { initializeAdminData } from './src/utils/userStorage';


// Import Screens
import OnboardingScreen from './src/screens/OnboardingScreen';
import WelcomeScreen from './src/screens/WelcomeScreen';
import LoginScreen from './src/screens/LoginScreen';
import SignupScreen from './src/screens/SignupScreen';
import CustomerHome from './src/screens/customer/CustomerHome';
import BookService from './src/screens/customer/BookService';
import MyBookings from './src/screens/customer/MyBookings';
import Settings from './src/screens/customer/Settings';
import RepairerHome from './src/screens/repairer/RepairerHome';
import JobRequests from './src/screens/repairer/JobRequests';
import ServiceDetailsScreen from './src/screens/customer/ServiceDetailsScreen';
import MessagesScreen from './src/screens/customer/MessagesScreen';
import ChatScreen from './src/screens/customer/ChatScreen';
import PaymentsWallet from './src/screens/customer/PaymentsWallet';
import JobRequestDetails from './src/screens/repairer/JobRequestDetails';
import MyServices from './src/screens/repairer/MyServices';
import MyBookingRP from './src/screens/repairer/MyBookingsRP';
import EarningsScreen from './src/screens/repairer/EarningsScreen';
import AdminLoginScreen from './src/screens/AdminLoginScreen';
import AdminDashboard from './src/screens/AdminDashboard';


const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

LogBox.ignoreLogs([
  'AsyncStorage has been extracted',
]);
// Customer Bottom Tab Navigator
function CustomerTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerStyle: {
            backgroundColor: '#77A7D6', // Change this color
          },
          headerTintColor: '#fff', // Color of the text (Home, etc.)
          headerTitleStyle: {
            fontWeight: 'bold',
          },
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;
          if (route.name === 'Home') iconName = focused ? 'home' : 'home-outline';
          else if (route.name === 'Book Service') iconName = focused ? 'construct' : 'construct-outline';
          else if (route.name === 'My Bookings') iconName = focused ? 'calendar' : 'calendar-outline';
          else if (route.name === 'Messages') iconName = focused ? 'chatbubble' : 'chatbubble-outline';
          else if (route.name === 'Payments/Wallet') iconName = focused ? 'wallet' : 'wallet-outline';
          else if (route.name === 'Settings') iconName = focused ? 'settings' : 'settings-outline';
          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: '#007AFF',
        tabBarInactiveTintColor: 'gray',
      })}
    >
      <Tab.Screen name="Home" component={CustomerHome} />
      <Tab.Screen name="Book Service" component={BookService} />
      <Tab.Screen 
        name="My Bookings" 
        component={MyBookings}
        initialParams={{ newBooking: null }}
      />
      <Tab.Screen name="Messages" component={MessagesScreen} />
      <Tab.Screen name="Payments/Wallet" component={PaymentsWallet} />
      <Tab.Screen name="Settings" component={Settings} />
    </Tab.Navigator>
  );
}

// Repairer Bottom Tab Navigator
function RepairerTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
         headerStyle: {
            backgroundColor: '#77A7D6', // Change this color
          },
          headerTintColor: '#fff', // Color of the text (Home, etc.)
          headerTitleStyle: {
            fontWeight: 'bold',
          },
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;
          if (route.name === 'Home') iconName = focused ? 'home' : 'home-outline';
          else if (route.name === 'Job Requests') iconName = focused ? 'list' : 'list-outline';
          else if (route.name === 'My Services') iconName = focused ? 'construct' : 'construct-outline';
          else if (route.name === 'My Bookings') iconName = focused ? 'calendar' : 'calendar-outline';
          else if (route.name === 'Earnings') iconName = focused ? 'cash' : 'cash-outline';
          else if (route.name === 'Settings') iconName = focused ? 'settings' : 'settings-outline';
          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: '#007AFF',
        tabBarInactiveTintColor: 'gray',
      })}
    >
      <Tab.Screen name="Home" component={RepairerHome} />
      <Tab.Screen name="Job Requests" component={JobRequests} />
      <Tab.Screen name="My Services" component={MyServices} />
      <Tab.Screen name="My Bookings" component={MyBookingRP} />
      <Tab.Screen name="Earnings" component={EarningsScreen} />
      <Tab.Screen name="Settings" component={Settings} />
    </Tab.Navigator>
  );
}

export default function App() {
  const [isFirstLaunch, setIsFirstLaunch] = useState(null);
  React.useEffect(() => {
  initializeAdminData();
  }, []);
  useEffect(() => {
    checkFirstLaunch();
  }, []);
   <ErrorBoundary>
      <NavigationContainer>
        <StatusBar style="light" />
      </NavigationContainer>
    </ErrorBoundary>

  const checkFirstLaunch = async () => {
    
    try {
      const hasLaunched = await AsyncStorage.getItem('hasLaunched');
      if (hasLaunched === null) {
        setIsFirstLaunch(true);
        await AsyncStorage.setItem('hasLaunched', 'true');
      } else {
        setIsFirstLaunch(false);
      }
    } catch (error) {
      console.error('Error checking first launch:', error);
      setIsFirstLaunch(true);
    }
  };

  if (isFirstLaunch === null) {
    return null; // Show nothing while checking
  }

  return (
    <NavigationContainer>
      <StatusBar style="light" />
      <Stack.Navigator 
        initialRouteName={isFirstLaunch ? "Onboarding" : "Welcome"} 
        screenOptions={{ headerShown: false }}
      >
        <Stack.Screen name="Onboarding" component={OnboardingScreen} />
        <Stack.Screen name="Welcome" component={WelcomeScreen} />
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="Signup" component={SignupScreen} />
        <Stack.Screen name="CustomerApp" component={CustomerTabs} />
        <Stack.Screen name="RepairerApp" component={RepairerTabs} />
        <Stack.Screen name="ServiceDetails" component={ServiceDetailsScreen} />
        <Stack.Screen name="Chat" component={ChatScreen} />
        <Stack.Screen name="JobRequestDetails" component={JobRequestDetails} />
        <Stack.Screen name="JobRequests" component={JobRequests} />
        <Stack.Screen name="AdminLogin" component={AdminLoginScreen} />
        <Stack.Screen name="AdminDashboard" component={AdminDashboard} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}