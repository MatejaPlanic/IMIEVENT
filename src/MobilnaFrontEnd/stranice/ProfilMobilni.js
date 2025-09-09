import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, TextInput, StyleSheet, TouchableOpacity,
  Image, Alert, Platform, Modal, ActivityIndicator, Animated,
  Keyboard, TouchableWithoutFeedback, findNodeHandle
} from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import * as ImagePicker from 'expo-image-picker';
import AsyncStorage from '@react-native-async-storage/async-storage';
import DateTimePicker from '@react-native-community/datetimepicker';
import Icon from 'react-native-vector-icons/Ionicons';
import { API_URL } from '../config';
import SafeAreaWrapper from '../komponente/SafeAreaWrapper';
import TopHeader from '../komponente/TopHeader';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const USER_RE = /^[a-zA-Z][a-zA-Z0-9-_]{3,23}$/;
const PWD_RE  = /^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[!@#$%]).{8,24}$/;

const toYMD = (d) => {
  if (!d) return "";
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
};

const AnimatedSaveButton = ({ onPress, busy=false, done=false, text="Sačuvaj", style }) => {
  const scale = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    Animated.spring(scale, { toValue: busy ? 0.98 : 1, friction: 6, useNativeDriver: true }).start();
  }, [busy]);
  return (
    <Animated.View style={{ transform: [{ scale }], alignSelf: 'stretch' }}>
      <TouchableOpacity
        activeOpacity={0.9}
        onPress={busy ? undefined : onPress}
        style={[styles.saveBtn, done && styles.saveBtnSaved, busy && styles.saveBtnBusy, style]}
        disabled={busy}
      >
        {busy ? <ActivityIndicator /> : <Text style={styles.saveBtnText}>{done ? "✅ Sačuvano" : text}</Text>}
      </TouchableOpacity>
    </Animated.View>
  );
};

const ProfilMobilni = ({ navigation }) => {
  const insets = useSafeAreaInsets();

  const [profil, setProfil] = useState({
    ime: '', prezime: '', datumRodjenja: '', zanimanje: '', oMeni: '',
    brojKreiranihDogadjaja: 0, brojZapracenihKorisnika: 0,
    brojKreiranihResursa: 0, brojPosecenihDogadjaja: 0,
    profilnaSlikaBase64: null,
  });

  // “O meni” kao odvojen state (stabilno auto-širenje)
  const [oMeniText, setOMeniText] = useState('');
  const [oMeniHeight, setOMeniHeight] = useState(64);

  const [loading, setLoading]   = useState(true);
  const [saving, setSaving]     = useState(false);
  const [saved, setSaved]       = useState(false);

  // Datum
  const [modalDateVisible, setModalDateVisible] = useState(false);
  const [privremeniDatum, setPrivremeniDatum]   = useState(null);
  const [showAndroidPicker, setShowAndroidPicker] = useState(false);

  // Kredencijali
  const [showCredsForm, setShowCredsForm] = useState(false);
  const [credentials, setCredentials] = useState({
    username: '', staraLozinka: '', novaLozinka: '', ponovljenaLozinka: ''
  });
  const [validUsername, setValidUsername] = useState(false);
  const [validNewPwd, setValidNewPwd]     = useState(false);
  const [validMatch, setValidMatch]       = useState(false);
  const [showPwd, setShowPwd]             = useState({ old: false, new: false, rep: false });
  const [credsBusy, setCredsBusy]         = useState(false);
  const [credsSaved, setCredsSaved]       = useState(false);
  const [credsMsg, setCredsMsg]           = useState("");

  // Refs za ručni scroll do “O meni”
  const kasvRef = useRef(null);
  const oMeniRef = useRef(null);
  const [oMeniFocused, setOMeniFocused] = useState(false);

  const togglePwd = (key) => setShowPwd(s => ({ ...s, [key]: !s[key] }));
  const fetchToken = async () => AsyncStorage.getItem('jwt_token');
  const flashSaved = (setter) => { setter(true); setTimeout(() => setter(false), 1400); };

  useEffect(() => {
    const fetchProfil = async () => {
      try {
        setLoading(true);
        const token = await fetchToken();
        const res = await fetch(`${API_URL}/api/DajKorisnika`, { headers: { Authorization: `Bearer ${token}` } });
        if (!res.ok) throw new Error('Neuspešan zahtev');
        const text = await res.text();
        if (!text) throw new Error('Prazan odgovor');
        const k = JSON.parse(text);

        const datum = k.datumRodjenja ? k.datumRodjenja : '';
        setProfil(prev => ({
          ...prev,
          ime: k.ime || '', prezime: k.prezime || '', datumRodjenja: datum,
          zanimanje: k.zanimanje || '',
          oMeni: k.omeni || '',
          brojKreiranihDogadjaja: k.brojKreiranihDogadjaja || 0,
          brojZapracenihKorisnika: k.brojZapracenihKorisnika || 0,
          brojKreiranihResursa: k.brojKreiranihResursa || 0,
          brojPosecenihDogadjaja: k.brojPosecenihDogadjaja || 0,
          profilnaSlikaBase64: k.slikaBase64 ? k.slikaBase64 : null,
        }));
        setOMeniText(k.omeni || '');
        if (datum) setPrivremeniDatum(new Date(datum));
        setCredentials(c => ({ ...c, username: k.username || '' }));
      } catch {
        Alert.alert('Greška', 'Greška prilikom učitavanja profila');
      } finally {
        setLoading(false);
      }
    };
    fetchProfil();
  }, []);

  // Validacije
  useEffect(() => setValidUsername(USER_RE.test(credentials.username || "")), [credentials.username]);
  useEffect(() => {
    const vPwd = PWD_RE.test(credentials.novaLozinka || "");
    setValidNewPwd(vPwd);
    setValidMatch(!!credentials.novaLozinka && credentials.novaLozinka === (credentials.ponovljenaLozinka || ""));
  }, [credentials.novaLozinka, credentials.ponovljenaLozinka]);
  useEffect(() => setCredsMsg(""), [credentials.username, credentials.staraLozinka, credentials.novaLozinka, credentials.ponovljenaLozinka]);

  // Promene profila (osim oMeni koji ide u oMeniText)
  const handleChange = (field, value) => setProfil(prev => ({ ...prev, [field]: value }));

  // Slika
  const handlePickImage = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) { Alert.alert('Dozvola', 'Potrebna je dozvola za pristup galeriji.'); return; }
    const pick = await ImagePicker.launchImageLibraryAsync({
      base64: true, mediaTypes: ImagePicker.MediaTypeOptions.Images, allowsEditing: true, aspect: [1,1], quality: 0.8,
    });
    if (!pick.canceled && pick.assets && pick.assets[0].base64) {
      const novaSlika = pick.assets[0].base64;
      setProfil(p => ({ ...p, profilnaSlikaBase64: novaSlika }));
      try {
        const token = await fetchToken();
        const body = {
          Ime: profil.ime,
          Prezime: profil.prezime,
          DatumRodjenja: profil.datumRodjenja || (privremeniDatum ? toYMD(privremeniDatum) : ""),
          Zanimanje: profil.zanimanje,
          Omeni: oMeniText,
          SlikaBase64: novaSlika,
        };
        const res = await fetch(`${API_URL}/api/UpdateKorisnika`, {
          method: 'PUT', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
          body: JSON.stringify(body),
        });
        if (!res.ok) throw new Error('Greška prilikom čuvanja slike');
        flashSaved(setSaved);
      } catch {
        Alert.alert('Greška', 'Neuspešno čuvanje slike.');
      }
    }
  };

  const prikazDatuma = profil.datumRodjenja || (privremeniDatum ? toYMD(privremeniDatum) : "");

  // Android date picker
  const onChangeAndroidDate = (event, date) => {
    setShowAndroidPicker(false);
    if (event.type === "set" && date) {
      setPrivremeniDatum(date);
      setProfil(p => ({ ...p, datumRodjenja: toYMD(date) }));
    }
  };

  // iOS date picker
  const onChangeIOSDate = (_event, date) => {
    if (date) setPrivremeniDatum(date);
  };

  // Snimi profil
  const handleSave = async () => {
    try {
      setSaving(true);
      const token = await fetchToken();
      const finalDate = profil.datumRodjenja || (privremeniDatum ? toYMD(privremeniDatum) : "");
      const body = {
        Ime: profil.ime,
        Prezime: profil.prezime,
        DatumRodjenja: finalDate,
        Zanimanje: profil.zanimanje,
        Omeni: oMeniText,
        SlikaBase64: profil.profilnaSlikaBase64,
      };
      const res = await fetch(`${API_URL}/api/UpdateKorisnika`, {
        method: 'PUT', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(body),
      });
      if (!res.ok) throw new Error('Greška prilikom čuvanja');
      setProfil(prev => ({ ...prev, datumRodjenja: finalDate, oMeni: oMeniText }));
      flashSaved(setSaved);
    } catch {
      Alert.alert('Greška', 'Neuspešno čuvanje podataka.');
    } finally { setSaving(false); }
  };

  // Snimi kredencijale
  const handleSaveCredentials = async () => {
    setCredsMsg("");
    const canSubmitCreds =
      USER_RE.test(credentials.username || "") &&
      PWD_RE.test(credentials.novaLozinka || "") &&
      !!credentials.staraLozinka &&
      credentials.novaLozinka === (credentials.ponovljenaLozinka || "");
    if (!canSubmitCreds) {
      setCredsMsg("Proverite polja za kredencijale.");
      return;
    }
    if (credsBusy) return;
    setCredsBusy(true);
    try {
      const token = await fetchToken();
      const res = await fetch(`${API_URL}/api/PromenaLozinkeKontroler`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          StaraLozinka: credentials.staraLozinka,
          NovaLozinka: credentials.novaLozinka,
          PonovljenaLozinka: credentials.ponovljenaLozinka,
          NoviUsername: credentials.username,
        }),
      });
      const txt = await res.text();
      if (res.ok) {
        setCredsSaved(true); setTimeout(() => setCredsSaved(false), 1400);
        setShowCredsForm(false);
        setCredentials(c => ({ ...c, staraLozinka: "", novaLozinka: "", ponovljenaLozinka: "" }));
        if (txt) Alert.alert("Uspešno", txt);
      } else {
        throw new Error(txt || "Greška prilikom promene kredencijala.");
      }
    } catch (e) {
      setCredsMsg(e.message || "Došlo je do greške.");
    } finally { setCredsBusy(false); }
  };

  if (loading) return <View style={styles.center}><Text>Učitavanje...</Text></View>;

  return (
    <SafeAreaWrapper style={styles.safe}>
      {/* Tap bilo gde zatvara tastaturu – kao na RegisterStrana */}
      <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
        <KeyboardAwareScrollView
          ref={kasvRef}
          contentContainerStyle={[styles.scrollWrap, { paddingBottom: 24 + insets.bottom }]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          enableOnAndroid
          enableAutomaticScroll
          // Veći offseti da poslednja polja i dugme sigurno izađu iznad tastature
          extraScrollHeight={Platform.OS === 'android' ? 180 : 140}
          extraHeight={Platform.OS === 'android' ? 180 : 140}
          keyboardOpeningTime={0}
          onScrollBeginDrag={() => Keyboard.dismiss()}
        >
          <TopHeader
            title="Profil"
            onBack={() => navigation.goBack()}
            right={<View style={{ width: 38 }} />}
          />

          {/* Header / avatar */}
          <View style={styles.header}>
            <TouchableOpacity onPress={handlePickImage}>
              <Image
                source={
                  profil.profilnaSlikaBase64
                    ? { uri: `data:image/jpeg;base64,${profil.profilnaSlikaBase64}` }
                    : { uri: `https://ui-avatars.com/api/?name=${encodeURIComponent(profil.ime||'')}+${encodeURIComponent(profil.prezime||'')}` }
                }
                style={styles.img}
              />
              <Text style={styles.promeniSliku}>Promeni sliku</Text>
            </TouchableOpacity>
          </View>

          {/* Toggle kredencijala – poravnato sa formom */}
          <View style={styles.contentWidth}>
            <TouchableOpacity
              style={styles.toggleCredsBtn}
              onPress={() => { Keyboard.dismiss(); setShowCredsForm(s => !s); }}
              activeOpacity={0.8}
            >
              <Icon name="key-outline" size={18} color="#22324D" />
              <Text style={styles.toggleCredsText}>
                {showCredsForm ? "Sakrij promenu kredencijala" : "Promeni kredencijale"}
              </Text>
            </TouchableOpacity>
          </View>

          {/* Forma: profil */}
          {!showCredsForm && (
            <View style={[styles.form, styles.contentWidth]}>
              <Text style={styles.label}>Ime</Text>
              <TextInput
                style={styles.input}
                value={profil.ime}
                onChangeText={v => handleChange('ime', v)}
                placeholder="Ime"
                returnKeyType="next"
              />

              <Text style={styles.label}>Prezime</Text>
              <TextInput
                style={styles.input}
                value={profil.prezime}
                onChangeText={v => handleChange('prezime', v)}
                placeholder="Prezime"
                returnKeyType="next"
              />

              <Text style={styles.label}>Datum rođenja</Text>
              <TouchableOpacity
                style={styles.input}
                onPress={() => {
                  Keyboard.dismiss();
                  if (Platform.OS === 'android') setShowAndroidPicker(true);
                  else setModalDateVisible(true);
                }}
                activeOpacity={0.7}
              >
                <Text style={{ color: prikazDatuma ? "#22324D" : "#aaa", fontSize: 16 }}>
                  {prikazDatuma || "Izaberi datum"}
                </Text>
              </TouchableOpacity>

              <Text style={styles.label}>Zanimanje</Text>
              <TextInput
                style={styles.input}
                value={profil.zanimanje}
                onChangeText={v => handleChange('zanimanje', v)}
                placeholder="Vaše zanimanje"
                returnKeyType="next"
              />

              <Text style={styles.label}>O meni</Text>
              <TextInput
                ref={oMeniRef}
                style={[styles.input, { minHeight: 64, height: oMeniHeight, maxHeight: 220 }]}
                value={oMeniText}
                onChangeText={setOMeniText}
                placeholder="O sebi"
                multiline
                textAlignVertical="top"
                scrollEnabled={oMeniHeight >= 220}
                onFocus={() => {
                  setOMeniFocused(true);
                  requestAnimationFrame(() => {
                    const node = findNodeHandle(oMeniRef.current);
                    kasvRef.current?.scrollToFocusedInput(node, 220);
                  });
                }}
                onBlur={() => setOMeniFocused(false)}
                onContentSizeChange={e => {
                  const h = Math.round(e.nativeEvent.contentSize.height);
                  if (Math.abs(h - oMeniHeight) > 2) setOMeniHeight(Math.min(220, Math.max(64, h)));
                  if (oMeniFocused) {
                    setTimeout(() => {
                      const node = findNodeHandle(oMeniRef.current);
                      kasvRef.current?.scrollToFocusedInput(node, 220);
                    }, 20);
                  }
                }}
                blurOnSubmit
                returnKeyType="done"
                onSubmitEditing={Keyboard.dismiss}
              />

              <AnimatedSaveButton onPress={handleSave} busy={saving} done={saved} text="Sačuvaj" />
            </View>
          )}

          {/* Forma: kredencijali */}
          {showCredsForm && (
            <View style={[styles.credsCard, styles.contentWidth]}>
              {!!credsMsg && <Text style={styles.credsError}>{credsMsg}</Text>}

              <Text style={styles.labelCard}>Username</Text>
              <View style={styles.row}>
                <TextInput
                  style={[styles.inputCard, { flex: 1 }]}
                  placeholder="Novi username"
                  value={credentials.username}
                  onChangeText={(v) => setCredentials(prev => ({ ...prev, username: v }))}
                  autoCapitalize="none"
                  returnKeyType="next"
                />
                {validUsername ? (
                  <Icon name="checkmark-circle" size={20} color="#22c55e" style={styles.stateIcon} />
                ) : credentials.username ? (
                  <Icon name="close-circle" size={20} color="#ef4444" style={styles.stateIcon} />
                ) : null}
              </View>
              <Text style={styles.hint}>4–24 karaktera, počinje slovom. Dozvoljeno: slova, brojevi, - i _.</Text>

              <Text style={styles.labelCard}>Stara lozinka</Text>
              <View style={styles.row}>
                <TextInput
                  style={[styles.inputCard, { flex: 1 }]}
                  placeholder="Unesite staru lozinku"
                  value={credentials.staraLozinka}
                  onChangeText={(v) => setCredentials(prev => ({ ...prev, staraLozinka: v }))}
                  secureTextEntry={!showPwd.old}
                  autoCapitalize="none"
                  returnKeyType="next"
                />
                <TouchableOpacity onPress={() => setShowPwd(s => ({ ...s, old: !s.old }))} style={styles.eyeTap} hitSlop={{top:8,bottom:8,left:8,right:8}}>
                  <Icon name={showPwd.old ? "eye-off-outline" : "eye-outline"} size={20} color="#22324D" />
                </TouchableOpacity>
              </View>

              <Text style={styles.labelCard}>Nova lozinka</Text>
              <View style={styles.row}>
                <TextInput
                  style={[styles.inputCard, { flex: 1 }]}
                  placeholder="Unesite novu lozinku"
                  value={credentials.novaLozinka}
                  onChangeText={(v) => setCredentials(prev => ({ ...prev, novaLozinka: v }))}
                  secureTextEntry={!showPwd.new}
                  autoCapitalize="none"
                  returnKeyType="next"
                />
                <TouchableOpacity onPress={() => setShowPwd(s => ({ ...s, new: !s.new }))} style={styles.eyeTap} hitSlop={{top:8,bottom:8,left:8,right:8}}>
                  <Icon name={showPwd.new ? "eye-off-outline" : "eye-outline"} size={20} color="#22324D" />
                </TouchableOpacity>
              </View>
              <Text style={styles.hint}>8–24 karaktera, malo/veliko slovo, broj i specijalan znak (!@#$%).</Text>

              <Text style={styles.labelCard}>Potvrdi novu lozinku</Text>
              <View style={styles.row}>
                <TextInput
                  style={[styles.inputCard, { flex: 1 }]}
                  placeholder="Potvrdite novu lozinku"
                  value={credentials.ponovljenaLozinka}
                  onChangeText={(v) => setCredentials(prev => ({ ...prev, ponovljenaLozinka: v }))}
                  secureTextEntry={!showPwd.rep}
                  autoCapitalize="none"
                  returnKeyType="done"
                />
                <TouchableOpacity onPress={() => setShowPwd(s => ({ ...s, rep: !s.rep }))} style={styles.eyeTap} hitSlop={{top:8,bottom:8,left:8,right:8}}>
                  <Icon name={showPwd.rep ? "eye-off-outline" : "eye-outline"} size={20} color="#22324D" />
                </TouchableOpacity>
              </View>

              <AnimatedSaveButton
                onPress={handleSaveCredentials}
                busy={credsBusy}
                done={credsSaved}
                text="Sačuvaj kredencijale"
                style={{ marginTop: 12 }}
              />
            </View>
          )}

          {/* ANDROID DatePicker (nativni dijalog) */}
          {Platform.OS === 'android' && showAndroidPicker && (
            <DateTimePicker
              value={privremeniDatum || (profil.datumRodjenja ? new Date(profil.datumRodjenja) : new Date())}
              mode="date"
              display="default"
              onChange={onChangeAndroidDate}
              maximumDate={new Date()}
            />
          )}

          {/* iOS modal sa spinnerom */}
          {Platform.OS === 'ios' && (
            <Modal visible={modalDateVisible} transparent animationType="fade" onRequestClose={() => setModalDateVisible(false)}>
              <View style={styles.modalBg}>
                <View style={styles.modalPicker}>
                  <DateTimePicker
                    value={privremeniDatum || (profil.datumRodjenja ? new Date(profil.datumRodjenja) : new Date())}
                    mode="date"
                    display="spinner"
                    onChange={onChangeIOSDate}
                    maximumDate={new Date()}
                    themeVariant="light"
                    style={{ width: 320, backgroundColor: "#fff" }}
                  />
                  <View style={{ flexDirection: "row", justifyContent: "space-between", marginTop: 20, alignSelf:'stretch' }}>
                    <TouchableOpacity style={styles.pickerBtn} onPress={() => setModalDateVisible(false)}>
                      <Text style={{ color: "#e24444", fontWeight: "bold", fontSize: 16 }}>Otkaži</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.pickerBtn}
                      onPress={() => {
                        if (privremeniDatum) {
                          setProfil(p => ({ ...p, datumRodjenja: toYMD(privremeniDatum) }));
                        }
                        setModalDateVisible(false);
                      }}
                    >
                      <Text style={{ color: "#4A628A", fontWeight: "bold", fontSize: 16 }}>Potvrdi</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            </Modal>
          )}

          {/* Spacer – sprečava da poslednje polje/dugme upadne ispod tastature */}
          <View style={{ height: Math.max(80, insets.bottom + 24) }} />
        </KeyboardAwareScrollView>
      </TouchableWithoutFeedback>
    </SafeAreaWrapper>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F8FAFF' },
  scrollWrap: {
    flexGrow: 1,
    alignItems: 'center',
    backgroundColor: '#F8FAFF',
    paddingTop: Platform.OS === 'ios' ? 20 : 10,
  },
  // širina/poravnanje kao forma (koristimo i za toggle dugme)
  contentWidth: { width: '100%', maxWidth: 520, alignSelf: 'center', paddingHorizontal: 20 },

  maxWidth: { width: '100%', alignSelf: 'center' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { alignItems: 'center', marginBottom: 14, marginTop: 10, width: '100%' },
  img: { width: 118, height: 118, borderRadius: 59, borderWidth: 2, borderColor: '#DEE5EF', backgroundColor: '#fff' },
  promeniSliku: { color: '#4A628A', fontSize: 15, marginTop: 7, fontWeight: '500', textAlign: 'center' },

  // toggle kredencijala – full width red, bez lebdenja
  toggleCredsBtn: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12, paddingVertical: 9,
    borderRadius: 10, borderWidth: 1, borderColor: '#e5e7eb',
    backgroundColor: '#fff',
    marginTop: 6, marginBottom: 10,
    alignSelf: 'stretch',
  },
  toggleCredsText: { marginLeft: 8, color: '#22324D', fontWeight: '600' },

  form: { marginTop: 2, paddingBottom: 8, width: '100%' },
  label: { color: '#4A628A', fontWeight: 'bold', marginTop: 13, marginBottom: 6, marginLeft: 4, fontSize: 16, alignSelf: 'flex-start' },
  input: {
    backgroundColor: '#FFFFFF', borderRadius: 10, paddingHorizontal: 12, fontSize: 16, color: '#22324D',
    height: 48, borderWidth: 1, borderColor: '#e5e7eb', marginBottom: 6, justifyContent: "center", width: '100%'
  },

  saveBtn: { backgroundColor: '#4A628A', paddingVertical: 13, borderRadius: 12, alignItems: 'center', marginTop: 14 },
  saveBtnBusy: { opacity: 0.85 },
  saveBtnSaved: { backgroundColor: '#4CAF50' },
  saveBtnText: { color: '#fff', fontWeight: 'bold', fontSize: 17 },

  // modal
  modalBg: { flex: 1, backgroundColor: "rgba(0,0,0,0.25)", justifyContent: "center", alignItems: "center", padding: 16 },
  modalPicker: { backgroundColor: "#fff", borderRadius: 16, padding: 18, alignItems: "center", width: 340, maxWidth: '100%' },
  pickerBtn: { flex: 1, paddingVertical: 10, marginHorizontal: 10, alignItems: "center" },

  // kredencijali
  credsCard: { backgroundColor: '#fff', borderRadius: 14, borderWidth: 1, borderColor: '#e5e7eb', padding: 14, marginTop: 6, width: '100%' },
  credsError: { color: '#b91c1c', backgroundColor: '#fee2e2', borderColor: '#fecaca', borderWidth: 1, paddingVertical: 10, paddingHorizontal: 12, borderRadius: 10, marginBottom: 10 },
  labelCard: { color: '#22324D', fontWeight: '800', marginTop: 10, marginBottom: 6, fontSize: 18, alignSelf: 'flex-start' },
  hint: { color: '#6b7280', fontSize: 12, marginLeft: 4, marginBottom: 6, alignSelf: 'flex-start' },
  row: { flexDirection: 'row', alignItems: 'center', width: '100%' },
  inputCard: {
    backgroundColor: '#FFFFFF', borderRadius: 10, paddingHorizontal: 12, fontSize: 16, color: '#22324D',
    height: 48, borderWidth: 1, borderColor: '#e5e7eb', marginBottom: 6
  },
  eyeTap: { height: 48, paddingHorizontal: 10, justifyContent: 'center', marginLeft: 6 },
  stateIcon: { marginLeft: 6 },
});

export default ProfilMobilni;
