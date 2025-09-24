import React from 'react';
import { View, StyleSheet } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialIcons';

// Import screens
import ScannerScreen from './screens/ScannerScreen';
import WatchlistScreen from './screens/WatchlistScreen';
import ChartsScreen from './screens/ChartsScreen';
import NewsScreen from './screens/NewsScreen';

const Tab = createBottomTabNavigator();

export default function App() {
  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <View style={styles.container}>
          <Tab.Navigator
            screenOptions={({ route }) => ({
              tabBarIcon: ({ focused, color, size }) => {
                let iconName: string;

                if (route.name === 'Scanner') {
                  iconName = 'search';
                } else if (route.name === 'Watchlist') {
                  iconName = 'favorite';
                } else if (route.name === 'Charts') {
                  iconName = 'show-chart';
                } else if (route.name === 'News') {
                  iconName = 'article';
                } else {
                  iconName = 'circle';
                }

                return <Icon name={iconName} size={size} color={color} />;
              },
              tabBarActiveTintColor: '#00D4FF',
              tabBarInactiveTintColor: '#8E8E93',
              tabBarStyle: {
                backgroundColor: '#000000',
                borderTopColor: '#1C1C1E',
                borderTopWidth: 1,
                paddingBottom: 5,
                paddingTop: 5,
                height: 80,
              },
              headerStyle: {
                backgroundColor: '#000000',
              },
              headerTintColor: '#FFFFFF',
              headerTitleStyle: {
                fontWeight: '600',
                fontSize: 18,
              },
            })}
          >
            <Tab.Screen 
              name="Scanner" 
              component={ScannerScreen}
              options={{ title: 'BetItUp Scanner' }}
            />
            <Tab.Screen 
              name="Watchlist" 
              component={WatchlistScreen}
              options={{ title: 'My Watchlist' }}
            />
            <Tab.Screen 
              name="Charts" 
              component={ChartsScreen}
              options={{ title: 'Charts' }}
            />
            <Tab.Screen 
              name="News" 
              component={NewsScreen}
              options={{ title: 'Market News' }}
            />
          </Tab.Navigator>
        </View>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
});