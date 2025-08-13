import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  Alert,
  ScrollView,
  Image,
  Platform
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { api, API_URL } from '../config'; // Import API URL from config

const USER_REGEX = /^[a-zA-Z][a-zA-Z0-9-_]{3,23}$/;
const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
const PWD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[!@#$%]).{8,24}$/;

const RegisterStrana = ({ navigation, setIsLoggedIn }) => {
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

  //useEffect(() => { userRef.current?.focus(); }, []);
  useEffect(() => { setValidUsername(USER_REGEX.test(username)); }, [username]);
  useEffect(() => { setValidEmail(EMAIL_REGEX.test(email)); }, [email]);
  useEffect(() => {
    setValidPwd(PWD_REGEX.test(pwd));
    setValidMatch(pwd === matchPwd && pwd !== '');
  }, [pwd, matchPwd]);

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
        sifra: pwd
      })
    });
    if (res.status === 409) {
      Alert.alert('Greška', 'Korisnik već postoji!');
    } else if (res.ok) {
      const data = await res.json();

      // OVO JE NOVO: PAMTI TOKEN!
      if (data.token) {
        await AsyncStorage.setItem('jwt_token', data.token);
        setIsLoggedIn && setIsLoggedIn(true);
        navigation.navigate('Pocetna');
      } else {
        Alert.alert('Greška', 'Token nije dobijen sa servera!');
      }
    } else {
      Alert.alert('Greška', 'Greška na serveru!');
    }
  } catch (err) {
    Alert.alert('Greška', 'Greška pri registraciji!');
  }
  setLoading(false);
  };

  const CheckIcon = ({ visible }) => (
    visible === null ? null :
    visible ? <Icon name="checkmark-circle" size={20} color="#4ecc7b" style={{ marginLeft: 7 }} /> :
    <Icon name="close-circle" size={20} color="#ff7675" style={{ marginLeft: 7 }} />
  );

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#F8FAFF' }}>
      <StatusBar barStyle="dark-content" backgroundColor="#F8FAFF" />
      <ScrollView 
        contentContainerStyle={styles.scrollWrap} 
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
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
            {usernameFocus && username && !validUsername && (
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
            {emailFocus && email && !validEmail && (
              <Text style={styles.errorText}>
                Unesi validan email (primer: neko@mail.com)
              </Text>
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
            {pwdFocus && !validPwd && (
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
            {matchFocus && !validMatch && (
              <Text style={styles.errorText}>
                Šifra i potvrda moraju biti iste!
              </Text>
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
          <TouchableOpacity style={styles.googleBtn} activeOpacity={0.7}>
            <Image
              source={require('../assets/IkonicaGugl.webp')}
              style={styles.googleLogo}
            />
            <Text style={styles.googleText}>Kreiraj pomoću Google</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => navigation.navigate('Login')} style={{ marginTop: 22 }}>
            <Text style={styles.linkText}>Imate nalog? <Text style={{ color: '#4A628A', fontWeight: '700' }}>Ulogujte se</Text></Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  scrollWrap: {
    flexGrow: 1,
    alignItems: 'center',
    backgroundColor: '#F8FAFF',
    paddingTop: Platform.OS === 'ios' ? 50 : 32,
    paddingBottom: 30,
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
  googleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 9,
    borderColor: '#E2E5EB',
    borderWidth: 1,
    marginTop: 22,
    width: '100%',
    justifyContent: 'center',
    paddingVertical: 13,
    shadowColor: "#B0B6C8",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.12,
    shadowRadius: 3,
  },
  googleLogo: {
    width: 22,
    height: 22,
    marginRight: 10
  },
  googleText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#3C5078'
  },
  linkText: {
    color: '#6EA8DA',
    fontSize: 15,
    fontWeight: '500',
    marginTop: 0,
    textAlign: 'center'
  }
});

export default RegisterStrana;
