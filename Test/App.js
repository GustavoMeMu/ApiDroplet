import React, { useContext } from 'react';
import { View, ActivityIndicator } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { FontAwesome } from '@expo/vector-icons';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import HomeScreen from './HomeScreen';
import LoginScreen from './LoginScreen';
import RegistroScreen from './RegistroScreen';
import Pilotos from './Pilotos';
import PistasScreen from './PistasScreen';
import MaximosGanadoresScreen from './MaximosGanadoresScreen';
import CerrarSesionScreen from './CerrarSesionScreen';
import UsuariosScreen from './UsuariosScreen';

import { SessionProvider, SessionContext } from './SessionContext';

const Tab = createBottomTabNavigator();

const CerrarSesionWrapper = () => {
  const { cerrarSesion } = useContext(SessionContext);
  return <CerrarSesionScreen cerrarSesion={cerrarSesion} />;
};

const AppNavigator = () => {
  
  const { token, loadingSession, user } = useContext(SessionContext);

  if (loadingSession) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#2a003f' }}>
        <ActivityIndicator size="large" color="#d0aaff" />
      </View>
    );
  }

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ color, size }) => {
          let iconName;
          if (route.name === 'Home') iconName = 'home';
          else if (route.name === 'Login') iconName = 'sign-in';
          else if (route.name === 'Registro') iconName = 'user-plus';
          else if (route.name === 'Pilotos') iconName = 'user';
          else if (route.name === 'Usuarios') iconName = 'users'; 
          else if (route.name === 'Pistas') iconName = 'map';
          else if (route.name === 'Ganadores') iconName = 'trophy';
          else if (route.name === 'CerrarSesion') iconName = 'sign-out';
          return <FontAwesome name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: '#d0aaff',
        tabBarInactiveTintColor: '#ccc',
        headerShown: false,
        tabBarStyle: { backgroundColor: '#2a003f', borderTopColor: 'transparent' }
      })}
    >
      
      <Tab.Screen name="Home" component={HomeScreen} />

      {token === null ? (
        <>
          <Tab.Screen name="Login" component={LoginScreen} />
          <Tab.Screen name="Registro" component={RegistroScreen} />
        </>
      ) : (
        <>
          <Tab.Screen name="Pilotos" component={Pilotos} />
          <Tab.Screen name="Pistas" component={PistasScreen} />
          <Tab.Screen name="Ganadores" component={MaximosGanadoresScreen} />
          {user && user.estado === 0 && (
            <Tab.Screen 
              name="Usuarios" 
              component={UsuariosScreen} 
              options={{ title: 'Admin Usuarios' }} 
            />
          )}

          <Tab.Screen name="CerrarSesion" component={CerrarSesionWrapper} />
        </>
      )}

    </Tab.Navigator>
  );
};

export default function App() {
  return (
    <SessionProvider>
      <SafeAreaProvider>
        <NavigationContainer>
          <AppNavigator />
        </NavigationContainer>
      </SafeAreaProvider>
    </SessionProvider>
  );
}