import React, { useEffect } from "react";
import { View, Text, Image, TouchableOpacity, StyleSheet, Platform } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { CommonActions } from "@react-navigation/native";
import SafeAreaWrapper from '../komponente/SafeAreaWrapper';

const TOKEN_KEY = 'jwt_token';

const PocetniEkran = ({ navigation }) => {
  useEffect(() => {
    (async () => {
      try {
        const t = await AsyncStorage.getItem(TOKEN_KEY);
        if (t) {
          navigation.dispatch(
            CommonActions.reset({
              index: 0,
              routes: [{ name: 'Pocetna' }],
            })
          );
        }
      } catch {}
    })();
  }, [navigation]);

  return (
    <SafeAreaWrapper style={styles.safe}>
      <View style={styles.container}>
        <Image
          source={require("../assets/logo.png")}
          style={styles.logo}
          resizeMode="contain"
        />
        <Text style={styles.title}>IMI Event</Text>
        <View style={{ height: 14 }} />
        <Text style={styles.desc}>Dobrodošli!</Text>
        <View style={{ height: 44 }} />
        <TouchableOpacity
          style={styles.buttonPrimary}
          onPress={() => navigation.navigate("Login")}
          activeOpacity={0.86}
        >
          <Text style={styles.buttonPrimaryText}>Prijava</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.buttonOutline}
          onPress={() => navigation.navigate("Registracija")}
          activeOpacity={0.86}
        >
          <Text style={styles.buttonOutlineText}>Registracija</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaWrapper>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#F8FAFF" },
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 24,
    backgroundColor: "#F8FAFF",
  },

  // ⬇️ NEMA senke ni elevation-a (Android), nema ni borderRadius (da ne pravi halo)
  logo: {
    width: 250,
    height: 250,
    marginBottom: 12,
    marginTop: -60,
    // Ako IKADA poželiš senku samo na iOS-u, otkomentariši ispod:
    // ...(Platform.OS === 'ios' ? {
    //   shadowColor: "#1C2B46",
    //   shadowOffset: { width: 0, height: 7 },
    //   shadowOpacity: 0.16,
    //   shadowRadius: 15,
    // } : {}),
  },

  title: { fontSize: 32, fontWeight: "bold", color: "#4A628A", letterSpacing: 1, marginBottom: 2 },
  desc: { color: "#7BA7D7", fontSize: 18, fontWeight: "500", letterSpacing: 0.2, textAlign: "center" },

  buttonPrimary: {
    backgroundColor: "#4A628A",
    width: "93%",
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 16,
    marginBottom: 17,
    shadowColor: "#4A628A",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: Platform.OS === 'ios' ? 0.10 : 0, // senka samo na iOS
    shadowRadius: 6,
    elevation: 0, // bez Android senke
  },
  buttonPrimaryText: { color: "#fff", fontWeight: "700", fontSize: 20, letterSpacing: 0.5 },
  buttonOutline: {
    backgroundColor: "#F8FAFF",
    width: "93%",
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 16,
    borderWidth: 2,
    borderColor: "#4A628A",
  },
  buttonOutlineText: { color: "#4A628A", fontWeight: "700", fontSize: 20, letterSpacing: 0.5 },
});

export default PocetniEkran;
