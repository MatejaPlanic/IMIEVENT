import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, TextInput, StyleSheet, TouchableOpacity,
  Image, Alert, ScrollView, Platform, Modal, ActivityIndicator, Animated
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import AsyncStorage from '@react-native-async-storage/async-storage';
import DateTimePicker from '@react-native-community/datetimepicker';
import Icon from 'react-native-vector-icons/Ionicons';
import { API_URL } from '../config';
import SafeAreaWrapper from '../komponente/SafeAreaWrapper';
import TopHeader from '../komponente/TopHeader';

// Regex kao na webu
const USER_RE = /^[a-zA-Z][a-zA-Z0-9-_]{3,23}$/;
const PWD_RE  = /^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[!@#$%]).{8,24}$/;

// Helper: lokalni YYYY-MM-DD (bez UTC pomeranja)
const toYMD = (d) => {
  if (!d) return "";
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
};

/** Animirano dugme “Sačuvaj” */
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
  const [profil, setProfil] = useState({
    ime: '', prezime: '', datumRodjenja: '', zanimanje: '', oMeni: '',
    brojKreiranihDogadjaja: 0, brojZapracenihKorisnika: 0,
    brojKreiranihResursa: 0, brojPosecenihDogadjaja: 0,
    profilnaSlikaBase64: null,
  });
  const [loading, setLoading] = useState(true);

  // čuvanje podataka (profil)
  const [saving, setSaving] = useState(false);
  const [saved, setSaved]   = useState(false);

  // iOS modal za datum
  const [modalDateVisible, setModalDateVisible] = useState(false);
  const [privremeniDatum, setPrivremeniDatum]   = useState(null);

  // Android: nativni picker bez tvog modala
  const [showAndroidPicker, setShowAndroidPicker] = useState(false);

  // forma za kredencijale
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

  const togglePwd = (key) => setShowPwd(s => ({ ...s, [key]: !s[key] }));
  const hasOldPwd = (credentials.staraLozinka || "").length > 0;

  const fetchToken = async () => AsyncStorage.getItem('jwt_token');
  const flashSaved = (setter) => { setter(true); setTimeout(() => setter(false), 1400); };

  // učitavanje profila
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
          zanimanje: k.zanimanje || '', oMeni: k.omeni || '',
          brojKreiranihDogadjaja: k.brojKreiranihDogadjaja || 0,
          brojZapracenihKorisnika: k.brojZapracenihKorisnika || 0,
          brojKreiranihResursa: k.brojKreiranihResursa || 0,
          brojPosecenihDogadjaja: k.brojPosecenihDogadjaja || 0,
          profilnaSlikaBase64: k.slikaBase64 ? k.slikaBase64 : null,
        }));
        if (datum) setPrivremeniDatum(new Date(datum));
        setCredentials(c => ({ ...c, username: k.username || '' }));
      } catch (err) {
        Alert.alert('Greška', 'Greška prilikom učitavanja profila');
      } finally {
        setLoading(false);
      }
    };
    fetchProfil();
  }, []);

  // validacije (isto kao web)
  useEffect(() => setValidUsername(USER_RE.test(credentials.username || "")), [credentials.username]);
  useEffect(() => {
    const vPwd = PWD_RE.test(credentials.novaLozinka || "");
    setValidNewPwd(vPwd);
    setValidMatch(!!credentials.novaLozinka && credentials.novaLozinka === (credentials.ponovljenaLozinka || ""));
  }, [credentials.novaLozinka, credentials.ponovljenaLozinka]);
  useEffect(() => setCredsMsg(""), [credentials.username, credentials.staraLozinka, credentials.novaLozinka, credentials.ponovljenaLozinka]);

  // promene profila i kredencijala
  const handleChange = (field, value) => setProfil(prev => ({ ...prev, [field]: value }));
  const handleChangeCreds = (field, value) => setCredentials(prev => ({ ...prev, [field]: value }));

  // promena slike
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
        setSaving(true);
        const token = await fetchToken();
        const body = {
          Ime: profil.ime,
          Prezime: profil.prezime,
          DatumRodjenja: profil.datumRodjenja || (privremeniDatum ? toYMD(privremeniDatum) : ""),
          Zanimanje: profil.zanimanje,
          Omeni: profil.oMeni,
          SlikaBase64: novaSlika,
        };
        const res = await fetch(`${API_URL}/api/UpdateKorisnika`, {
          method: 'PUT', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
          body: JSON.stringify(body),
        });
        if (!res.ok) throw new Error('Greška prilikom čuvanja slike');
        flashSaved(setSaved);
      } catch (e) {
        Alert.alert('Greška', 'Neuspešno čuvanje slike.');
      } finally { setSaving(false); }
    }
  };

  // prikaz datuma u polju
  const prikazDatuma = profil.datumRodjenja || (privremeniDatum ? toYMD(privremeniDatum) : "");

  // ANDROID: nativni picker bez tvog modala
  const onChangeAndroidDate = (event, date) => {
    // uvek zatvaramo picker posle interakcije
    setShowAndroidPicker(false);
    if (event.type === "set" && date) {
      setPrivremeniDatum(date);
      setProfil(p => ({ ...p, datumRodjenja: toYMD(date) })); // odmah upiši i zatvori
    }
  };

  // iOS: spinner u tvom modalu
  const onChangeIOSDate = (_event, date) => {
    if (date) setPrivremeniDatum(date);
  };

  // snimi profil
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
        Omeni: profil.oMeni,
        SlikaBase64: profil.profilnaSlikaBase64,
      };
      const res = await fetch(`${API_URL}/api/UpdateKorisnika`, {
        method: 'PUT', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(body),
      });
      if (!res.ok) throw new Error('Greška prilikom čuvanja');
      setProfil(prev => ({ ...prev, datumRodjenja: finalDate }));
      flashSaved(setSaved);
    } catch (e) {
      Alert.alert('Greška', 'Neuspešno čuvanje podataka.');
    } finally { setSaving(false); }
  };

  // snimi kredencijale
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
        flashSaved(setCredsSaved);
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
      <ScrollView contentContainerStyle={styles.container}>
        {/* Nazad */}
        <TopHeader
          title="Profil"
          onBack={() => navigation.goBack()}
          right={<View style={{ width: 38 }} /> }
        />

        {/* Header / avatar */}
        <View style={styles.header}>
          <TouchableOpacity onPress={handlePickImage}>
            <Image
              source={
                profil.profilnaSlikaBase64
                  ? { uri: `data:image/jpeg;base64,${profil.profilnaSlikaBase64}` }
                  : { uri: `https://ui-avatars.com/api/?name=${profil.ime}+${profil.prezime}` }
              }
              style={styles.img}
            />
            <Text style={styles.promeniSliku}>Promeni sliku</Text>
          </TouchableOpacity>
        </View>

        {/* Toggle za formu kredencijala */}
        <View style={styles.maxWidth}>
          <TouchableOpacity
            style={styles.toggleCredsBtn}
            onPress={() => setShowCredsForm(s => !s)}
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
          <View style={[styles.form, styles.maxWidth]}>
            <Text style={styles.label}>Ime</Text>
            <TextInput style={styles.input} value={profil.ime} onChangeText={v => handleChange('ime', v)} placeholder="Ime" />
            <Text style={styles.label}>Prezime</Text>
            <TextInput style={styles.input} value={profil.prezime} onChangeText={v => handleChange('prezime', v)} placeholder="Prezime" />

            <Text style={styles.label}>Datum rođenja</Text>
            <TouchableOpacity
              style={styles.input}
              onPress={() => {
                if (Platform.OS === 'android') setShowAndroidPicker(true);
                else setModalDateVisible(true);
              }}
              activeOpacity={0.7}
            >
              <Text style={{ color: prikazDatuma ? "#22324D" : "#aaa", fontSize: 16 }}>
                {prikazDatuma ? prikazDatuma : "Izaberi datum"}
              </Text>
            </TouchableOpacity>

            <Text style={styles.label}>Zanimanje</Text>
            <TextInput style={styles.input} value={profil.zanimanje} onChangeText={v => handleChange('zanimanje', v)} placeholder="Vaše zanimanje" />
            <Text style={styles.label}>O meni</Text>
            <TextInput style={[styles.input, { height: 64 }]} value={profil.oMeni} onChangeText={v => handleChange('oMeni', v)} placeholder="O sebi" multiline />

            <AnimatedSaveButton onPress={handleSave} busy={saving} done={saved} text="Sačuvaj" />
          </View>
        )}

        {/* Forma: kredencijali */}
        {showCredsForm && (
          <View style={[styles.credsCard, styles.maxWidth]}>
            {!!credsMsg && <Text style={styles.credsError}>{credsMsg}</Text>}
            <Text style={styles.labelCard}>Username</Text>
            <View style={styles.row}>
              <TextInput
                style={[styles.inputCard, { flex: 1 }]}
                placeholder="Novi username"
                value={credentials.username}
                onChangeText={(v) => setCredentials(prev => ({ ...prev, username: v }))}
                autoCapitalize="none"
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
              />
              <TouchableOpacity onPress={() => togglePwd('old')} style={styles.eyeTap} hitSlop={{top:8,bottom:8,left:8,right:8}}>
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
              />
              <TouchableOpacity onPress={() => togglePwd('new')} style={styles.eyeTap} hitSlop={{top:8,bottom:8,left:8,right:8}}>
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
              />
              <TouchableOpacity onPress={() => togglePwd('rep')} style={styles.eyeTap} hitSlop={{top:8,bottom:8,left:8,right:8}}>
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
            display="default"        // nativni OK/Cancel
            onChange={onChangeAndroidDate}
            maximumDate={new Date()}
          />
        )}

        {/* iOS Modal sa spinnerom i tvojim dugmićima */}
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
      </ScrollView>
    </SafeAreaWrapper>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F8FAFF' },
  container: {
    backgroundColor: '#F8FAFF',
    padding: 20,
    alignItems: 'center',
    paddingBottom: 50,
    minHeight: '100%',
  },
  maxWidth: { width: '100%', alignSelf: 'center' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { alignItems: 'center', marginBottom: 14, marginTop: 10, width: '100%' },
  img: { width: 118, height: 118, borderRadius: 59, borderWidth: 2, borderColor: '#DEE5EF', backgroundColor: '#fff' },
  promeniSliku: { color: '#4A628A', fontSize: 15, marginTop: 7, fontWeight: '500', textAlign: 'center' },

  // toggle dugme
  toggleCredsBtn: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 12, paddingVertical: 9,
    borderRadius: 10, borderWidth: 1, borderColor: '#e5e7eb',
    backgroundColor: '#fff', marginTop: 6, marginBottom: 10, alignSelf: 'flex-start',
  },
  toggleCredsText: { marginLeft: 8, color: '#22324D', fontWeight: '600' },

  // forma profila
  form: { marginTop: 2 },
  label: { color: '#4A628A', fontWeight: 'bold', marginTop: 13, marginBottom: 6, marginLeft: 4, fontSize: 16 },
  input: {
    backgroundColor: '#FFFFFF', borderRadius: 10, paddingHorizontal: 12, fontSize: 16, color: '#22324D',
    height: 48, borderWidth: 1, borderColor: '#e5e7eb', marginBottom: 6, justifyContent: "center"
  },

  // save dugmad
  saveBtn: { backgroundColor: '#4A628A', paddingVertical: 13, borderRadius: 12, marginTop: 14, alignItems: 'center' },
  saveBtnBusy: { opacity: 0.85 },
  saveBtnSaved: { backgroundColor: '#4CAF50' },
  saveBtnText: { color: '#fff', fontWeight: 'bold', fontSize: 17 },

  // modal
  modalBg: { flex: 1, backgroundColor: "rgba(0,0,0,0.25)", justifyContent: "center", alignItems: "center", padding: 16 },
  modalPicker: { backgroundColor: "#fff", borderRadius: 16, padding: 18, alignItems: "center", width: 340, maxWidth: '100%' },
  pickerBtn: { flex: 1, paddingVertical: 10, marginHorizontal: 10, alignItems: "center" },

  // kartica kredencijala
  credsCard: { backgroundColor: '#fff', borderRadius: 14, borderWidth: 1, borderColor: '#e5e7eb', padding: 14, marginTop: 6 },
  credsError: { color: '#b91c1c', backgroundColor: '#fee2e2', borderColor: '#fecaca', borderWidth: 1, paddingVertical: 10, paddingHorizontal: 12, borderRadius: 10, marginBottom: 10 },
  labelCard: { color: '#22324D', fontWeight: '800', marginTop: 10, marginBottom: 6, fontSize: 18 },
  hint: { color: '#6b7280', fontSize: 12, marginLeft: 4, marginBottom: 6 },
  row: { flexDirection: 'row', alignItems: 'center' },
  inputCard: {
    backgroundColor: '#FFFFFF', borderRadius: 10, paddingHorizontal: 12, fontSize: 16, color: '#22324D',
    height: 48, borderWidth: 1, borderColor: '#e5e7eb', marginBottom: 6
  },
  eyeTap: { height: 48, paddingHorizontal: 10, justifyContent: 'center', marginLeft: 6 },
  stateIcon: { marginLeft: 6 },
});

export default ProfilMobilni;
