import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { NavigationContainer } from '@react-navigation/native';
import HabitTrackerScreen from '../screens/HabitTrackerScreen';
import SolarScope from '../screens/SolarScope'; // Adjust path if needed

const Tab = createBottomTabNavigator();

export default function MainTabs() {
  return (
    <NavigationContainer>
      <Tab.Navigator>
        <Tab.Screen name="HabitTracker" component={HabitTrackerScreen} />
        <Tab.Screen name="SolarScope" component={SolarScope} />
      </Tab.Navigator>
    </NavigationContainer>
  );
}