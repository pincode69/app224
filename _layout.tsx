import * as React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import BottomFloatingMenu from './src/components/BottomFloatingMenu';
import FlightsScreen from './src/srceens/Flights';
import StatusScreen from './src/srceens/Status';
import SettingsScreen from './src/srceens/Settings';
import GameScreen from './src/srceens/Game';
import RulesScreen from './src/srceens/Rules';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

function RootTabs() {

  function renderCustomTabBar(props: any) {
    return <BottomFloatingMenu {...props} />;
  }

  return (
    <Tab.Navigator
      screenOptions={{
        tabBarStyle: { display: 'none' },
        headerShown: false
      }}
      tabBar={renderCustomTabBar}
    >
      <Tab.Screen name="flights" component={FlightsScreen} />
      <Tab.Screen name="status" component={StatusScreen} />
      <Tab.Screen name="settings" component={SettingsScreen} />
    </Tab.Navigator>
  );
}

function MainStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false
      }}
    >
      <Stack.Screen name="main" component={RootTabs} />
      <Stack.Screen name="game" component={GameScreen} />
      <Tab.Screen name="rules" component={RulesScreen} />
    </Stack.Navigator>
  );
}

function RootNavigator() {
  return (
    <NavigationContainer>
      <MainStack />
    </NavigationContainer>
  );
}

export default RootNavigator;
