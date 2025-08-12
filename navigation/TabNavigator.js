import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import { Ionicons } from '@expo/vector-icons';

import TodayScreen from '../screens/TodayScreen';
import ProgressScreen from '../screens/ProgressScreen';
import SettingsScreen from '../screens/SettingsScreen';
import AddHabitScreen from '../screens/AddHabitScreen';
import VisionScreen from '../screens/VisionScreen';
import ReviewHabitsScreen from '../screens/ReviewHabitsScreen';
import ChatScreen from '../screens/ChatScreen';
import NutritionScreen from '../screens/NutritionScreen';
import FoodLogScreen from '../screens/FoodLogScreen';
import DiagnosticReportScreen from '../screens/DiagnosticReportScreen';
import DiagnosticReportGroupedScreen from '../screens/DiagnosticReportGroupedScreen';
import BiomarkerGroupDetailScreen from '../screens/BiomarkerGroupDetailScreen';

const Tab = createBottomTabNavigator();
const Stack = createStackNavigator();

// Stack navigator for Today tab to include AddHabitScreen and Vision screens
function TodayStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen 
        name="TodayMain" 
        component={TodayScreen} 
        options={{ headerShown: false }}
      />
      <Stack.Screen 
        name="AddHabit" 
        component={AddHabitScreen}
        options={{
          presentation: 'modal',
          headerShown: false,
        }}
      />
      <Stack.Screen 
        name="Vision" 
        component={VisionScreen}
        options={{
          presentation: 'modal',
          headerShown: false,
        }}
      />
      <Stack.Screen 
        name="ReviewHabits" 
        component={ReviewHabitsScreen}
        options={{
          presentation: 'modal',
          headerShown: false,
        }}
      />
    </Stack.Navigator>
  );
}

// Stack navigator for Progress tab to include DiagnosticReportScreen
function ProgressStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen 
        name="ProgressMain" 
        component={ProgressScreen} 
        options={{ headerShown: false }}
      />
      <Stack.Screen 
        name="DiagnosticReport" 
        component={DiagnosticReportScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen 
        name="DiagnosticReportGrouped" 
        component={DiagnosticReportGroupedScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen 
        name="BiomarkerGroupDetail" 
        component={BiomarkerGroupDetailScreen}
        options={{ headerShown: false }}
      />
    </Stack.Navigator>
  );
}

// Stack navigator for Nutrition tab to include FoodLogScreen
function NutritionStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen 
        name="NutritionMain" 
        component={NutritionScreen} 
        options={{ headerShown: false }}
      />
      <Stack.Screen 
        name="FoodLog" 
        component={FoodLogScreen}
        options={{ headerShown: false }}
      />
    </Stack.Navigator>
  );
}

export default function TabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;

          if (route.name === 'Today') {
            iconName = focused ? 'today' : 'today-outline';
          } else if (route.name === 'Progress') {
            iconName = focused ? 'stats-chart' : 'stats-chart-outline';
          } else if (route.name === 'Nutrition') {
            iconName = focused ? 'restaurant' : 'restaurant-outline';
          } else if (route.name === 'Chat') {
            iconName = focused ? 'chatbubbles' : 'chatbubbles-outline';
          } else if (route.name === 'Settings') {
            iconName = focused ? 'settings' : 'settings-outline';
          }

          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: '#111111',
        tabBarInactiveTintColor: 'gray',
        tabBarLabelStyle: {
          fontFamily: 'Inter-Medium',
          fontSize: 12,
        },
        headerTitleStyle: {
          fontFamily: 'Inter-SemiBold',
          fontSize: 18,
        },
      })}
    >
      <Tab.Screen name="Today" component={TodayStack} />
      <Tab.Screen name="Progress" component={ProgressStack} />
      <Tab.Screen name="Nutrition" component={NutritionStack} />
      <Tab.Screen name="Chat" component={ChatScreen} />
      <Tab.Screen name="Settings" component={SettingsScreen} />
    </Tab.Navigator>
  );
}
