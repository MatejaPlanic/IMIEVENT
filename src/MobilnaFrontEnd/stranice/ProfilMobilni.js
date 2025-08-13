import React, { useState, useEffect } from 'react';
import {
  View, Text, TextInput, StyleSheet, TouchableOpacity,
  Image, Alert, ScrollView, Platform, Modal, SafeAreaView
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import AsyncStorage from '@react-native-async-storage/async-storage';
import DateTimePicker from '@react-native-community/datetimepicker';
import Icon from 'react-native-vector-icons/Ionicons';
import { api, API_URL } from '../config'; // Import API URL from config

const ProfilMobilni = ({ navigation }) => {
  const [profil, setProfil] = useState({
    ime: '',
    prezime: '',
    datumRodjenja: '',
    zanimanje: '',
    oMeni: '',
    brojKreiranihDogadjaja: 0,
    brojZapracenihKorisnika: 0,
    brojKreiranihResursa: 0,
    brojPosecenihDogadjaja: 0,
    profilnaSlikaBase64: null,
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [modalDateVisible, setModalDateVisible] = useState(false);
  const [privremeniDatum, setPrivremeniDatum] = useState(null);

  const fetchToken = async () => {
    return await AsyncStorage.getItem('jwt_token');
  };

  useEffect(() => {
    const fetchProfil = async () => {
      try {
        setLoading(true);
        const token = await fetchToken();
        const res = await fetch(`${API_URL}/api/DajKorisnika`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) throw new Error('Neuspešan zahtev');
        const text = await res.text();
        if (!text) throw new Error('Prazan odgovor');
        const k = JSON.parse(text);
        setProfil(prev => ({
          ...prev,
          ime: k.ime || '',
          prezime: k.prezime || '',
          datumRodjenja: k.datumRodjenja || '',
          zanimanje: k.zanimanje || '',
          oMeni: k.omeni || '',
          brojKreiranihDogadjaja: k.brojKreiranihDogadjaja || 0,
          brojZapracenihKorisnika: k.brojZapracenihKorisnika || 0,
          brojKreiranihResursa: k.brojKreiranihResursa || 0,
          brojPosecenihDogadjaja: k.brojPosecenihDogadjaja || 0,
          profilnaSlikaBase64: k.slikaBase64 ? k.slikaBase64 : null,
        }));
        if (k.datumRodjenja) setPrivremeniDatum(new Date(k.datumRodjenja));
      } catch (err) {
        Alert.alert('Greška', 'Greška prilikom učitavanja profila');
      } finally {
        setLoading(false);
      }
    };
    fetchProfil();
  }, []);

  const handleChange = (field, value) => {
    setProfil(prev => ({ ...prev, [field]: value }));
  };

  const handlePickImage = async () => {
    let permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permissionResult.granted) {
      Alert.alert('Dozvola', 'Potrebna je dozvola za pristup galeriji.');
      return;
    }
    let pickerResult = await ImagePicker.launchImageLibraryAsync({
  base64: true,
  mediaTypes: ImagePicker.MediaTypeOptions.Images,
  allowsEditing: true,
  aspect: [1, 1],
  quality: 0.8,
});

if (!pickerResult.canceled && pickerResult.assets && pickerResult.assets[0].base64) {
  setProfil(prev => ({
    ...prev,
    profilnaSlikaBase64: pickerResult.assets[0].base64,
  }));
}};

  let prikazDatuma = privremeniDatum
    ? `${privremeniDatum.getFullYear()}-${(privremeniDatum.getMonth() + 1).toString().padStart(2, '0')}-${privremeniDatum.getDate().toString().padStart(2, '0')}`
    : (profil.datumRodjenja || '');

  const openDateModal = () => setModalDateVisible(true);

  const potvrdiDatum = () => {
    setModalDateVisible(false);
  };

  const otkaziDatum = () => {
    setModalDateVisible(false);
  };

  const onChangeDate = (event, selectedDate) => {
    if (event.type === "dismissed") {
      setModalDateVisible(false);
      return;
    }
    setPrivremeniDatum(selectedDate || privremeniDatum);
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      const token = await fetchToken();
      let body = {
        Ime: profil.ime,
        Prezime: profil.prezime,
        DatumRodjenja: privremeniDatum
          ? privremeniDatum.toISOString().substring(0, 10)
          : profil.datumRodjenja,
        Zanimanje: profil.zanimanje,
        Omeni: profil.oMeni,
        SlikaBase64: profil.profilnaSlikaBase64,
      };
      const res = await fetch(`${API_URL}/api/UpdateKorisnika`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(body),
      });
      if (!res.ok) throw new Error('Greška prilikom čuvanja');
      Alert.alert('Uspeh', 'Podaci su sačuvani.');
      setProfil(prev => ({ ...prev, datumRodjenja: body.DatumRodjenja }));
    } catch (e) {
      Alert.alert('Greška', 'Neuspešno čuvanje podataka.');
    } finally {
      setSaving(false);
    }
  };

  if (loading)
    return <View style={styles.center}><Text>Učitavanje...</Text></View>;

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container}>
        {/* Strelica za nazad */}
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => navigation && navigation.goBack && navigation.goBack()}
          activeOpacity={0.7}
        >
          <Icon name="arrow-back" size={28} color="#4A628A" />
        </TouchableOpacity>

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

        <View style={styles.form}>
          <Text style={styles.label}>Ime</Text>
          <TextInput
            style={styles.input}
            value={profil.ime}
            onChangeText={v => handleChange('ime', v)}
            placeholder="Ime"
          />
          <Text style={styles.label}>Prezime</Text>
          <TextInput
            style={styles.input}
            value={profil.prezime}
            onChangeText={v => handleChange('prezime', v)}
            placeholder="Prezime"
          />

          <Text style={styles.label}>Datum rođenja</Text>
          <TouchableOpacity
            style={styles.input}
            onPress={openDateModal}
            activeOpacity={0.7}
          >
            <Text style={{ color: prikazDatuma ? "#22324D" : "#aaa", fontSize: 16 }}>
              {prikazDatuma ? prikazDatuma : "Izaberi datum"}
            </Text>
          </TouchableOpacity>

          {/* MODAL ZA DATUM */}
          <Modal
            visible={modalDateVisible}
            transparent={true}
            animationType="fade"
            onRequestClose={() => setModalDateVisible(false)}
          >
            <View style={styles.modalBg}>
              <View style={styles.modalPicker}>
                <DateTimePicker
                  value={privremeniDatum || (profil.datumRodjenja ? new Date(profil.datumRodjenja) : new Date())}
                  mode="date"
                  display={Platform.OS === "ios" ? "spinner" : "default"}
                  onChange={onChangeDate}
                  maximumDate={new Date()}
                  themeVariant="light"
                  style={{ width: 320, backgroundColor: "#fff" }}
                />
                <View style={{ flexDirection: "row", justifyContent: "space-between", marginTop: 20 }}>
                  <TouchableOpacity style={styles.pickerBtn} onPress={otkaziDatum}>
                    <Text style={{ color: "#e24444", fontWeight: "bold", fontSize: 16 }}>Otkaži</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.pickerBtn}
                    onPress={potvrdiDatum}
                  >
                    <Text style={{ color: "#4A628A", fontWeight: "bold", fontSize: 16 }}>Potvrdi</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </Modal>

          <Text style={styles.label}>Zanimanje</Text>
          <TextInput
            style={styles.input}
            value={profil.zanimanje}
            onChangeText={v => handleChange('zanimanje', v)}
            placeholder="Vaše zanimanje"
          />
          <Text style={styles.label}>O meni</Text>
          <TextInput
            style={[styles.input, { height: 64 }]}
            value={profil.oMeni}
            onChangeText={v => handleChange('oMeni', v)}
            placeholder="O sebi"
            multiline
          />
        </View>

        <TouchableOpacity
          style={styles.saveBtn}
          onPress={handleSave}
          disabled={saving}
        >
          <Text style={styles.saveBtnText}>{saving ? 'Čuvam...' : 'Sačuvaj'}</Text>
        </TouchableOpacity>

        {/* Statistika */}
        <View style={styles.statsBlock}>
          <Text style={styles.statsTitle}>Statistika</Text>
          <View style={styles.statsRow}>
            <Stat label="Kreiranih događaja" value={profil.brojKreiranihDogadjaja} />
            <Stat label="Zapraćenih korisnika" value={profil.brojZapracenihKorisnika} />
          </View>
          <View style={styles.statsRow}>
            <Stat label="Kreiranih resursa" value={profil.brojKreiranihResursa} />
            <Stat label="Sačuvanih događaja" value={profil.brojPosecenihDogadjaja} />
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const Stat = ({ label, value }) => (
  <View style={styles.stat}>
    <Text style={styles.statValue}>{value}</Text>
    <Text style={styles.statLabel}>{label}</Text>
  </View>
);

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F8FAFF' },
  container: {
    backgroundColor: '#F8FAFF',
    padding: 20,
    alignItems: 'center',
    paddingBottom: 50,
    minHeight: '100%',
  },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  backBtn: {
    alignSelf: 'flex-start',
    marginTop: Platform.OS === "ios" ? 6 : 14,
    marginBottom: 7,
    marginLeft: 0,
    padding: 4,
    zIndex: 100,
  },
  header: { alignItems: 'center', marginBottom: 14, marginTop: 10 },
  img: {
    width: 118,
    height: 118,
    borderRadius: 59,
    borderWidth: 2,
    borderColor: '#DEE5EF',
    backgroundColor: '#fff'
  },
  promeniSliku: {
    color: '#4A628A',
    fontSize: 15,
    marginTop: 7,
    fontWeight: '500',
    textAlign: 'center'
  },
  form: { width: '100%', marginTop: 2 },
  label: {
    color: '#4A628A',
    fontWeight: 'bold',
    marginTop: 13,
    marginBottom: 2,
    marginLeft: 5,
    fontSize: 16,
  },
  input: {
    backgroundColor: '#F5F5F5',
    borderRadius: 9,
    paddingHorizontal: 12,
    fontSize: 16,
    color: '#22324D',
    height: 46,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    marginBottom: 2,
    justifyContent: "center"
  },
  saveBtn: {
    backgroundColor: '#4A628A',
    paddingVertical: 13,
    borderRadius: 11,
    marginTop: 17,
    width: '100%',
    alignItems: 'center'
  },
  saveBtnText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 17
  },
  statsBlock: {
    marginTop: 34,
    width: '100%',
    backgroundColor: '#fff',
    borderRadius: 13,
    padding: 17,
    elevation: 2,
    shadowColor: '#B0B6C8',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.11,
    shadowRadius: 6,
  },
  statsTitle: {
    fontSize: 18,
    color: '#4A628A',
    fontWeight: 'bold',
    marginBottom: 10,
    textAlign: 'center'
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginVertical: 4
  },
  stat: {
    flex: 1,
    alignItems: 'center',
    marginHorizontal: 8,
    marginVertical: 6,
  },
  statLabel: {
    color: '#6A7CB0',
    fontSize: 14,
    marginTop: 2,
    textAlign: 'center'
  },
  statValue: {
    fontSize: 22,
    color: '#2D3A59',
    fontWeight: 'bold',
    textAlign: 'center'
  },
  // Modal styles
  modalBg: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.2)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalPicker: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 18,
    alignItems: "center",
    width: 340,
  },
  pickerBtn: {
    flex: 1,
    paddingVertical: 10,
    marginHorizontal: 10,
    alignItems: "center",
  },
});

export default ProfilMobilni;
