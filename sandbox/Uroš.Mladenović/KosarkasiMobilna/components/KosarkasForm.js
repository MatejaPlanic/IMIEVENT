import React, { useState, useEffect } from 'react';
import { View, TextInput, Button, Alert } from 'react-native';

export default function KosarkasForm({ navigation, route }) {
  const kosarkasEdit = route.params?.kosarkas;

  const [ime, setIme] = useState('');
  const [prezime, setPrezime] = useState('');
  const [klub, setKlub] = useState('');

  useEffect(() => {
    if (kosarkasEdit) {
      setIme(kosarkasEdit.ime);
      setPrezime(kosarkasEdit.prezime);
      setKlub(kosarkasEdit.klub);
    } else {
      setIme('');
      setPrezime('');
      setKlub('');
    }
  }, [kosarkasEdit]);

  const saveKosarkas = async () => {
    if (!ime.trim() || !prezime.trim() || !klub.trim()) {
      Alert.alert('Greška', 'Sva polja su obavezna.');
      return;
    }

    const method = kosarkasEdit ? 'PUT' : 'POST';
    const url = kosarkasEdit
      ? `http://192.168.56.1:7102/api/kosarkasi/${kosarkasEdit._id}`
      : 'http://192.168.56.1:7102/api/kosarkasi';

    try {
      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ime, prezime, klub }),
      });

      if (!response.ok) {
        throw new Error('Neuspešan zahtev.');
      }

      navigation.goBack();
    } catch (error) {
      Alert.alert('Greška', 'Nije moguće sačuvati košarkaša.');
      console.error('Greška:', error.message);
    }
  };

  return (
    <View style={{ flex: 1, padding: 16 }}>
      <TextInput
        placeholder="Ime"
        value={ime}
        onChangeText={setIme}
        style={{ borderBottomWidth: 1, marginBottom: 12 }}
      />
      <TextInput
        placeholder="Prezime"
        value={prezime}
        onChangeText={setPrezime}
        style={{ borderBottomWidth: 1, marginBottom: 12 }}
      />
      <TextInput
        placeholder="Klub"
        value={klub}
        onChangeText={setKlub}
        style={{ borderBottomWidth: 1, marginBottom: 12 }}
      />
      <Button
        title={kosarkasEdit ? 'Sačuvaj izmene' : 'Dodaj Košarkaša'}
        onPress={saveKosarkas}
      />
    </View>
  );
}
