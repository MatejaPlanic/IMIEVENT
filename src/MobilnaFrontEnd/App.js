import React, { useEffect, useRef } from 'react';
import { StatusBar, BackHandler, Platform } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import PocetnaStrana from './stranice/PocetnaStrana';
import StranicaDogadjaj from './stranice/StranicaDogadjaj';
import RegisterStrana from './stranice/RegisterStrana';
import LoginStrana from './stranice/LoginStrana';
import ProfilMobilni from './stranice/ProfilMobilni';
import KalendarMobilni from './stranice/KalendarMobilni';
import Novcanik from './stranice/Novcanik';
import PocetniEkran from './stranice/PocetniEkran';
import Pretraga from './stranice/Pretraga';
import KarteMobilna from './stranice/KarteMobilna';
import OmiljeniDogadjaji from './stranice/OmiljeniDogadjaji';
import Interesovanja from './stranice/Interesovanja';
import Notifikacije from './stranice/Notifikacije';
import ProfilJavni from './stranice/ProfilJavni';
import SviDogadjaji from './stranice/SviDogadjaji';
import Pracenja from './stranice/Pracenja';
import MojiResursi from './stranice/MojiResursi';

import { SafeAreaProvider } from "react-native-safe-area-context";
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LogBox } from 'react-native';
LogBox.ignoreLogs(['Warning: useInsertionEffect must not schedule updates.']);

const Stack = createNativeStackNavigator();

const App = () => {
  const [isLoggedIn, setIsLoggedIn] = React.useState(false);
  const navigationRef = useRef(null);

  // Restore login state on app mount (nije obavezno ako radiš redirect u PocetniEkran, ali korisno je i ovde)
  useEffect(() => {
    (async () => {
      try {
        const t = await AsyncStorage.getItem('jwt_token');
        if (t) setIsLoggedIn(true);
      } catch {}
    })();
  }, []);

  // Android back: ako smo na root "Pocetna" → izađi iz app
  useEffect(() => {
    if (Platform.OS !== 'android') return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (!navigationRef.current) return false;
      const state = navigationRef.current.getRootState?.();
      if (!state) return false;

      // Ako je jedina ruta "Pocetna" (posle reset-a logina)
      const routes = state.routes || [];
      const isAtRootPocetna =
        routes.length === 1 && routes[0]?.name === 'Pocetna';

      if (isAtRootPocetna) {
        BackHandler.exitApp();
        return true;
      }
      return false;
    });
    return () => sub.remove();
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <NavigationContainer ref={navigationRef}>
          <StatusBar barStyle="dark-content" />
          <Stack.Navigator initialRouteName="PocetniEkran" screenOptions={{ headerShown: false }}>
            <Stack.Screen name="PocetniEkran" component={PocetniEkran} />
            <Stack.Screen name="Pocetna">
              {props => <PocetnaStrana {...props} isLoggedIn={isLoggedIn} setIsLoggedIn={setIsLoggedIn} />}
            </Stack.Screen>
            <Stack.Screen name="StranicaDogadjaj" component={StranicaDogadjaj} />
            <Stack.Screen name="Registracija">
              {props => <RegisterStrana {...props} setIsLoggedIn={setIsLoggedIn} />}
            </Stack.Screen>
            <Stack.Screen name="Login">
              {props => <LoginStrana {...props} setIsLoggedIn={setIsLoggedIn} />}
            </Stack.Screen>
            <Stack.Screen name="Profil" component={ProfilMobilni} />
            <Stack.Screen name="Kalendar" component={KalendarMobilni} />
            <Stack.Screen name="Novcanik" component={Novcanik} />
            <Stack.Screen name="Pretraga" component={Pretraga} />
            <Stack.Screen name="OmiljeniDogadjaji" component={OmiljeniDogadjaji} />
            <Stack.Screen name="KarteMobilna" component={KarteMobilna} />
            <Stack.Screen name="Interesovanja" component={Interesovanja} />
            <Stack.Screen name="Notifikacije" component={Notifikacije} />
            <Stack.Screen name="ProfilJavni" component={ProfilJavni} />
            <Stack.Screen name="SviDogadjaji" component={SviDogadjaji} />
            <Stack.Screen name="Pracenja" component={Pracenja} />
            <Stack.Screen name="MojiResursi" component={MojiResursi} />
          </Stack.Navigator>
        </NavigationContainer>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
};

export default App;
