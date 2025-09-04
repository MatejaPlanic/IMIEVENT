import React, { useState, useEffect } from 'react';
import { View, TextInput, FlatList, Text, StyleSheet } from 'react-native';
import {api, API_URL } from '../config'; // Import API URL from config
import SafeAreaWrapper from '../komponente/SafeAreaWrapper';
const PretragaDogadjaja = () => {
  const [termin, setTermin] = useState('');
  const [dogadjaji, setDogadjaji] = useState([]);

  useEffect(() => {
    if (termin.length === 0) {
      setDogadjaji([]);
      return;
    }

    const delayDebounce = setTimeout(() => {
      fetch(`${API_URL}/api/PretraziDogadjaje?termin=${termin}`)
        .then(res => res.json())
        .then(data => setDogadjaji(data))
        .catch(err => console.error(err));
    }, 500); // debounce

    return () => clearTimeout(delayDebounce);
  }, [termin]); 

  return (
    <SafeAreaWrapper style={styles.container}>
      <TextInput
        style={styles.input}
        placeholder="Pretraži događaje..."
        value={termin}
        onChangeText={setTermin}
      />

      <FlatList
        data={dogadjaji}
        keyExtractor={(item, index) => index.toString()}
        renderItem={({ item }) => (
          <View style={styles.item}>
            <Text style={styles.title}>{item.nazivDogadjaja}</Text>
            <Text>{item.opis}</Text>
          </View>
        )}
      />
    </SafeAreaWrapper>
  );
};

const styles = StyleSheet.create({
  container: { padding: 16, marginTop: 40 },
  input: { borderWidth: 1, borderColor: '#ccc', padding: 8, marginBottom: 12 },
  item: { padding: 12, borderBottomWidth: 1, borderBottomColor: '#eee' },
  title: { fontWeight: 'bold', fontSize: 16 }
});

export default PretragaDogadjaja;
