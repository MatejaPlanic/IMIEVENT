// LoginStrana.js
import React, { useEffect, useState, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  Alert,
  ScrollView,
  Image,
  Platform,
  KeyboardAvoidingView,
  TouchableWithoutFeedback,
  Keyboard,
} from 'react-native';
import { CommonActions } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { api, API_URL } from '../config';
import SafeAreaWrapper from '../komponente/SafeAreaWrapper';

const LoginStrana = ({ navigation, setIsLoggedIn }) => {
  const insets = useSafeAreaInsets();
  const isIOS = Platform.OS === 'ios';

  const [email, setEmail] = useState('');
  const [pwd, setPwd] = useState('');
  const [loading, setLoading] = useState(false);
  const passwordRef = useRef(null);

  // Dinamičan bottom padding: SAMO iOS
  const [kbHeight, setKbHeight] = useState(0);
  useEffect(() => {
    const showSub = Keyboard.addListener('keyboardDidShow', e =>
      setKbHeight(e.endCoordinates?.height ?? 0)
    );
    const hideSub = Keyboard.addListener('keyboardDidHide', () => setKbHeight(0));
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  const keyboardOffset = isIOS ? insets.top : 0; // Android koristi adjustResize → offset 0

  const handleLogin = async () => {
    if (!email || !pwd) {
      Alert.alert('Greška', 'Unesite email i šifru!');
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/UlogujKorisnika`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, Sifra: pwd })
      });

      if (res.status === 410) {
        Alert.alert('Nalog nije verifikovan', 'Proverite email i potvrdite verifikacioni link pre prijave.');
        setPwd('');
      } else if (res.status === 409 || !res.ok) {
        Alert.alert('Greška', 'Pogrešan email ili šifra!');
        setEmail('');
        setPwd('');
      } else {
        const data = await res.json();
        if (!data?.token) {
          Alert.alert('Greška', 'Token nije dobijen od servera.');
          setLoading(false);
          return;
        }
        await AsyncStorage.setItem('jwt_token', data.token);
        await AsyncStorage.setItem('ulogovan', 'true');
        setIsLoggedIn && setIsLoggedIn(true);
        navigation.dispatch(
          CommonActions.reset({ index: 0, routes: [{ name: 'Pocetna' }] })
        );
      }
    } catch (err) {
      Alert.alert('Greška', 'Greška pri logovanju!');
      setEmail('');
      setPwd('');
    }
    setLoading(false);
  };

  return (
    <SafeAreaWrapper style={{ flex: 1, backgroundColor: '#F8FAFF' }}>
      <StatusBar barStyle="dark-content" backgroundColor="#F8FAFF" />

      {/* iOS koristi KAV padding, Android koristi samo adjustResize iz app.json */}
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={isIOS ? 'padding' : undefined}
        keyboardVerticalOffset={keyboardOffset}
      >
        <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
          <ScrollView
            contentContainerStyle={[
              styles.scrollWrap,
              { paddingBottom: 30 + (isIOS ? kbHeight : 0) } // <-- bez dupliranja na Androidu
            ]}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            keyboardDismissMode={isIOS ? 'interactive' : 'on-drag'}
          >
            <View style={styles.headerLogoWrap}>
              <Image source={require('../assets/logo.png')} style={styles.logoImg} />
              <Text style={styles.logoText}>IMI EVENT</Text>
            </View>

            <View style={styles.card}>
              <Text style={styles.title}>Prijava</Text>

              <View style={styles.inputHolder}>
                <Text style={styles.inputLabel}>Email</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Unesi email"
                  placeholderTextColor="#B2BDD8"
                  value={email}
                  onChangeText={setEmail}
                  autoCapitalize="none"
                  keyboardType="email-address"
                  returnKeyType="next"
                  onSubmitEditing={() => passwordRef.current?.focus()}
                  blurOnSubmit={false}
                />
              </View>

              <View style={styles.inputHolder}>
                <Text style={styles.inputLabel}>Šifra</Text>
                <TextInput
                  ref={passwordRef}
                  style={styles.input}
                  placeholder="Šifra"
                  placeholderTextColor="#B2BDD8"
                  value={pwd}
                  onChangeText={setPwd}
                  secureTextEntry
                  returnKeyType="done"
                  onSubmitEditing={handleLogin}
                />
              </View>

              <TouchableOpacity
                style={[styles.registerBtn, loading && { opacity: 0.6 }]}
                onPress={handleLogin}
                disabled={loading}
                activeOpacity={0.7}
              >
                <Text style={styles.registerText}>{loading ? 'Prijavljujem...' : 'Uloguj se'}</Text>
              </TouchableOpacity>

              <TouchableOpacity onPress={() => navigation.navigate('Registracija')} style={{ marginTop: 22 }}>
                <Text style={styles.linkText}>
                  Nemate nalog? <Text style={{ color: '#4A628A', fontWeight: '700' }}>Registrujte se</Text>
                </Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </TouchableWithoutFeedback>
      </KeyboardAvoidingView>
    </SafeAreaWrapper>
  );
};

const styles = StyleSheet.create({
  scrollWrap: {
    flexGrow: 1,
    alignItems: 'center',
    backgroundColor: '#F8FAFF',
    paddingTop: Platform.OS === 'ios' ? 50 : 32,
  },
  headerLogoWrap: {
    marginTop: 8,
    marginBottom: 16,
    alignItems: 'center',
    flexDirection: 'column'
  },
  logoImg: {
    width: 70,
    height: 70,
    resizeMode: 'contain',
    marginBottom: 5
  },
  logoText: {
    fontSize: 23,
    fontWeight: 'bold',
    color: '#4A628A',
    letterSpacing: 1.4,
    marginTop: 2,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 20,
    paddingHorizontal: 26,
    paddingVertical: 29,
    elevation: 3,
    shadowColor: "#B0B6C8",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.13,
    shadowRadius: 7,
    width: 340,
    alignItems: 'center'
  },
  title: {
    fontSize: 21,
    color: '#233C5B',
    fontWeight: 'bold',
    marginBottom: 16
  },
  inputHolder: {
    width: '100%',
    marginBottom: 13
  },
  inputLabel: {
    fontSize: 16,
    color: '#233C5B',
    fontWeight: '600',
    marginLeft: 3,
    marginBottom: 2,
  },
  input: {
    backgroundColor: '#F3F5F8',
    borderRadius: 11,
    paddingHorizontal: 13,
    fontSize: 16,
    color: '#22324D',
    height: 48,
    borderWidth: 1.3,
    borderColor: '#f2f4fa',
    marginTop: 3
  },
  registerBtn: {
    backgroundColor: '#4A628A',
    borderRadius: 13,
    marginTop: 19,
    paddingVertical: 13,
    width: '100%',
    alignItems: 'center',
    shadowColor: '#4A628A',
    shadowOpacity: 0.13,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
  },
  registerText: {
    color: '#fff',
    fontSize: 17,
    fontWeight: 'bold'
  },
  linkText: {
    color: '#6EA8DA',
    fontSize: 15,
    fontWeight: '500',
    marginTop: 0,
    textAlign: 'center'
  }
});

export default LoginStrana;
