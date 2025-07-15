import { StyleSheet, Text, View } from 'react-native';
import React from 'react';
import { SafeAreaView, StatusBar } from 'react-native';
import PocetnaStrana from './stranice/PocetnaStrana';
import DogadjajStranica from './stranice/StranicaDogadjaj';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import TicketCard from './komponente/KupljenaKarta';
const Stack = createNativeStackNavigator();

const App = () => {
  return (
    <NavigationContainer>
      <StatusBar barStyle="dark-content" />
      <Stack.Navigator initialRouteName="Pocetna">
        <Stack.Screen name="Pocetna" component={PocetnaStrana} options={{ title: 'Početna' }} />
        <Stack.Screen name="Dogadjaj" component={DogadjajStranica} options={{ title: 'Detalji događaja' }} />
        <Stack.Screen name="Karta" component={TicketCard} options={{ title: 'Karta' }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default App;


