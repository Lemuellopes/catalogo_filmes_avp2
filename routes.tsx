// ==========================================================
// routes.tsx
// Configuração da navegação do aplicativo.
// Requisito da AVP: navegação completa entre telas.
// ==========================================================

import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';

import HomeScreen from './HomeScreen';
import AddMovieScreen from './AddMovieScreen';
import FavoritesScreen from './FavoritesScreen';
import DetailsScreen from './DetailsScreen';
import { RootStackParamList, TabParamList } from './types';
import { colors } from './theme';

// Navegação Stack tipada
const Stack = createStackNavigator<RootStackParamList>();

// Navegação por abas tipada
const Tab = createBottomTabNavigator<TabParamList>();

// ==========================================================
// Bottom Tabs
// Abas principais: Catálogo e Favoritos
// ==========================================================

function TabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
          height: 60,
          paddingBottom: 8,
        },
        tabBarIcon: ({ color, size }) => {
          let iconName: keyof typeof Ionicons.glyphMap = 'home-outline';

          if (route.name === 'Home') {
            iconName = 'home-outline';
          }

          if (route.name === 'Favorites') {
            iconName = 'star-outline';
          }

          return <Ionicons name={iconName} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{ tabBarLabel: 'Catálogo' }}
      />

      <Tab.Screen
        name="Favorites"
        component={FavoritesScreen}
        options={{ tabBarLabel: 'Favoritos' }}
      />
    </Tab.Navigator>
  );
}

// ==========================================================
// Stack Navigator
// Controla a navegação entre:
// - MainTabs
// - AddMovie
// - Details
// ==========================================================

export default function Routes() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerStyle: {
            backgroundColor: colors.background,
            elevation: 0,
            shadowOpacity: 0,
          },
          headerTintColor: colors.textPrimary,
          headerTitleStyle: {
            fontWeight: 'bold',
          },
        }}
      >
        {/* Tela principal com abas */}
        <Stack.Screen
          name="MainTabs"
          component={TabNavigator}
          options={{ headerShown: false }}
        />

        {/* Tela de cadastro - POST */}
        <Stack.Screen
          name="AddMovie"
          component={AddMovieScreen}
          options={{ title: 'Novo Filme' }}
        />

        {/* Tela de detalhes - GET por ID, PATCH e DELETE */}
        <Stack.Screen
          name="Details"
          component={DetailsScreen}
          options={{ headerShown: false }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}