// RegisterStrana.js
import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  Image,
  Platform,
  Modal,
  Alert,
  Keyboard,                 // ⬅️ dodato
  TouchableWithoutFeedback, // ⬅️ dodato
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { api, API_URL } from '../config';

const USER_REGEX = /^[a-zA-Z][a-zA-Z0-9-_]{3,23}$/;
const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
const PWD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[!@#$%]).{8,24}$/;

const RegisterStrana = ({ navigation }) => {
  const userRef = useRef();

  const [username, setUsername] = useState('');
  const [validUsername, setValidUsername] = useState(false);
  const [usernameFocus, setUsernameFocus] = useState(false);

  const [email, setEmail] = useState('');
  const [validEmail, setValidEmail] = useState(false);
  const [emailFocus, setEmailFocus] = useState(false);

  const [pwd, setPwd] = useState('');
  const [validPwd, setValidPwd] = useState(false);
  const [pwdFocus, setPwdFocus] = useState(false);

  const [matchPwd, setMatchPwd] = useState('');
  const [validMatch, setValidMatch] = useState(false);
  const [matchFocus, setMatchFocus] = useState(false);

  const [loading, setLoading] = useState(false);
  const [showPopup, setShowPopup] = useState(false);

  useEffect(() => { setValidUsername(USER_REGEX.test(username)); }, [username]);
  useEffect(() => { setValidEmail(EMAIL_REGEX.test(email)); }, [email]);
  useEffect(() => {
    setValidPwd(PWD_REGEX.test(pwd));
    setValidMatch(pwd.length > 0 && matchPwd.length > 0 && pwd === matchPwd);
  }, [pwd, matchPwd]);

  useEffect(() => {
    let t;
    if (showPopup) {
      t = setTimeout(() => {
        setShowPopup(false);
        navigation.navigate('PocetniEkran');
      }, 5000);
    }
    return () => clearTimeout(t);
  }, [showPopup, navigation]);

  const handleRegister = async () => {
    if (!validUsername || !validEmail || !validPwd || !validMatch) {
      Alert.alert('Greška', 'Popuni sva polja ispravno!');
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/RegistrujKorisnika`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: username,
          email: email,
          sifra: pwd,
          Organizator: false
        })
      });

      if (res.status === 409) {
        Alert.alert('Greška', 'Korisnik već postoji!');
      } else if (res.ok) {
        setUsername(''); setEmail(''); setPwd(''); setMatchPwd('');
        setUsernameFocus(false); setEmailFocus(false); setPwdFocus(false); setMatchFocus(false);
        setShowPopup(true);
      } else {
        Alert.alert('Greška', 'Greška na serveru!');
      }
    } catch {
      Alert.alert('Greška', 'Greška pri registraciji!');
    }
    setLoading(false);
  };

  const CheckIcon = ({ visible }) =>
    visible === null ? null : visible ? (
      <Icon name="checkmark-circle" size={20} color="#4ecc7b" style={{ marginLeft: 7 }} />
    ) : (
      <Icon name="close-circle" size={20} color="#ff7675" style={{ marginLeft: 7 }} />
    );

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#F8FAFF' }}>
      <StatusBar barStyle="dark-content" backgroundColor="#F8FAFF" />

      {/* Tap bilo gde zatvara tastaturu */}
      <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
        {/* KeyboardAwareScrollView brine o podizanju uz tastaturu */}
        <KeyboardAwareScrollView
          contentContainerStyle={styles.scrollWrap}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          enableOnAndroid
          enableAutomaticScroll
          extraScrollHeight={Platform.OS === 'android' ? 120 : 80}
          extraHeight={Platform.OS === 'android' ? 120 : 80}
          keyboardOpeningTime={0}
          onScrollBeginDrag={() => Keyboard.dismiss()} // spušta tastaturu kad krene skrol
        >
          <View style={styles.headerLogoWrap}>
            <Image source={require('../assets/logo.png')} style={styles.logoImg} />
            <Text style={styles.logoText}>IMI EVENT</Text>
          </View>

          <View style={styles.card}>
            <Text style={styles.title}>Registracija</Text>

            <View style={styles.inputHolder}>
              <View style={styles.inputLabelRow}>
                <Text style={styles.inputLabel}>Korisničko ime</Text>
                <CheckIcon visible={username.length === 0 ? null : validUsername} />
              </View>
              <TextInput
                style={[
                  styles.input,
                  usernameFocus && username.length > 0 && !validUsername ? styles.inputError : null
                ]}
                ref={userRef}
                placeholder="Unesi korisničko ime"
                placeholderTextColor="#B2BDD8"
                value={username}
                onChangeText={setUsername}
                onFocus={() => setUsernameFocus(true)}
                onBlur={() => setUsernameFocus(false)}
                autoCapitalize="none"
                returnKeyType="next"
              />
              {usernameFocus && username.length > 0 && !validUsername && (
                <Text style={styles.errorText}>
                  4-24 karaktera, mora početi slovom. Dozvoljeni su slova, brojevi, - i _.
                </Text>
              )}
            </View>

            <View style={styles.inputHolder}>
              <View style={styles.inputLabelRow}>
                <Text style={styles.inputLabel}>Email</Text>
                <CheckIcon visible={email.length === 0 ? null : validEmail} />
              </View>
              <TextInput
                style={[
                  styles.input,
                  emailFocus && email.length > 0 && !validEmail ? styles.inputError : null
                ]}
                placeholder="Unesi email"
                placeholderTextColor="#B2BDD8"
                value={email}
                onChangeText={setEmail}
                autoCapitalize="none"
                keyboardType="email-address"
                onFocus={() => setEmailFocus(true)}
                onBlur={() => setEmailFocus(false)}
                returnKeyType="next"
              />
              {emailFocus && email.length > 0 && !validEmail && (
                <Text style={styles.errorText}>Unesi validan email (primer: neko@mail.com)</Text>
              )}
            </View>

            <View style={styles.inputHolder}>
              <View style={styles.inputLabelRow}>
                <Text style={styles.inputLabel}>Šifra</Text>
                <CheckIcon visible={pwd.length === 0 ? null : validPwd} />
              </View>
              <TextInput
                style={[
                  styles.input,
                  pwdFocus && pwd.length > 0 && !validPwd ? styles.inputError : null
                ]}
                placeholder="Šifra"
                placeholderTextColor="#B2BDD8"
                value={pwd}
                onChangeText={setPwd}
                secureTextEntry
                onFocus={() => setPwdFocus(true)}
                onBlur={() => setPwdFocus(false)}
                returnKeyType="next"
              />
              {pwdFocus && pwd.length > 0 && !validPwd && (
                <Text style={styles.errorText}>
                  8-24 karaktera. Malo/veliko slovo, broj, specijalni znak (!@#$%).
                </Text>
              )}
            </View>

            <View style={styles.inputHolder}>
              <View style={styles.inputLabelRow}>
                <Text style={styles.inputLabel}>Potvrdi šifru</Text>
                <CheckIcon visible={matchPwd.length === 0 ? null : validMatch} />
              </View>
              <TextInput
                style={[
                  styles.input,
                  matchFocus && matchPwd.length > 0 && !validMatch ? styles.inputError : null
                ]}
                placeholder="Ponovi šifru"
                placeholderTextColor="#B2BDD8"
                value={matchPwd}
                onChangeText={setMatchPwd}
                secureTextEntry
                onFocus={() => setMatchFocus(true)}
                onBlur={() => setMatchFocus(false)}
                returnKeyType="done"
              />
              {matchFocus && matchPwd.length > 0 && !validMatch && (
                <Text style={styles.errorText}>Šifra i potvrda moraju biti iste!</Text>
              )}
            </View>

            <TouchableOpacity
              style={[
                styles.registerBtn,
                (!validUsername || !validEmail || !validPwd || !validMatch || loading) && { opacity: 0.6 }
              ]}
              onPress={handleRegister}
              disabled={!validUsername || !validEmail || !validPwd || !validMatch || loading}
              activeOpacity={0.7}
            >
              <Text style={styles.registerText}>{loading ? 'Registrujem...' : 'Kreiraj nalog'}</Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={() => navigation.navigate('Login')} style={{ marginTop: 22 }}>
              <Text style={styles.linkText}>
                Imate nalog? <Text style={{ color: '#4A628A', fontWeight: '700' }}>Ulogujte se</Text>
              </Text>
            </TouchableOpacity>
          </View>

          {/* Spacer da poslednje dugme ne upadne ispod tastature na manjim ekranima */}
          <View style={{ height: 40 }} />
        </KeyboardAwareScrollView>
      </TouchableWithoutFeedback>

      {/* Pop-up: Verifikacija poslata */}
      <Modal animationType="fade" transparent visible={showPopup} onRequestClose={() => setShowPopup(false)}>
        <View style={styles.popupOverlay}>
          <View style={styles.popupContent}>
            <Text style={styles.popupTitle}>Verifikacioni kod je poslat na mejl!</Text>
            <Text style={styles.popupBody}>
              Da biste se ulogovali u aplikaciju, potvrdite verifikaciju klikom na link koji smo vam poslali.
            </Text>
            <Text style={styles.popupFooter}>Prozor će se automatski zatvoriti za 5 sekundi.</Text>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  scrollWrap: {
    flexGrow: 1,
    alignItems: 'center',
    backgroundColor: '#F8FAFF',
    paddingTop: Platform.OS === 'ios' ? 50 : 32,
    paddingBottom: 24,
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
  inputLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 2,
    marginLeft: 3
  },
  inputLabel: {
    fontSize: 16,
    color: '#233C5B',
    fontWeight: '600'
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
  inputError: {
    borderColor: '#ff7675',
    backgroundColor: '#fff1f2'
  },
  errorText: {
    color: '#ff7675',
    fontSize: 13,
    marginTop: 3,
    marginLeft: 3,
    fontWeight: '500'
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
  },

  // Popup stilovi
  popupOverlay: {
    flex: 1,
    backgroundColor: 'rgba(9, 18, 38, 0.45)',
    justifyContent: 'center',
    alignItems: 'center'
  },
  popupContent: {
    width: 300,
    backgroundColor: '#ffffff',
    borderRadius: 16,
    paddingVertical: 18,
    paddingHorizontal: 16,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 10,
    elevation: 8
  },
  popupTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#1f2d4a',
    textAlign: 'center',
    marginBottom: 8
  },
  popupBody: {
    fontSize: 14.5,
    color: '#394b6a',
    textAlign: 'center'
  },
  popupFooter: {
    marginTop: 10,
    fontSize: 12.5,
    textAlign: 'center',
    color: '#6b7a97'
  }
});

export default RegisterStrana;
