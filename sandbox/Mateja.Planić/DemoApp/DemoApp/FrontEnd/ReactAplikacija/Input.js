import React from 'react';
import { View, TextInput, StyleSheet } from 'react-native';

function Input({ fudbaler, setFudbaler, setIgrac, setFudbalskiIgrac }) {
  return (
    <View style={styles.container}>

      <TextInput
        style={styles.input}
        placeholder="Id"
        keyboardType="numeric"
        value={fudbaler.id.toString()}
        onChangeText={text => {
          const broj = Number(text) || 0;
          setFudbaler(prev => ({ ...prev, id: broj }));
          setIgrac(prev => ({ ...prev, id: broj }));
          setFudbalskiIgrac(prev => ({ ...prev, id: broj }));
        }}
      />

      <TextInput
        style={styles.input}
        placeholder="Ime"
        value={fudbaler.ime}
        onChangeText={text => {
          setFudbaler(prev => ({ ...prev, ime: text }));
          setFudbalskiIgrac(prev => ({ ...prev, ime: text }));
        }}
      />

      <TextInput
        style={styles.input}
        placeholder="Prezime"
        value={fudbaler.prezime}
        onChangeText={text => {
          setFudbaler(prev => ({ ...prev, prezime: text }));
          setFudbalskiIgrac(prev => ({ ...prev, prezime: text }));
        }}
      />

      <TextInput
        style={styles.input}
        placeholder="Tim"
        value={fudbaler.tim}
        onChangeText={text => {
          setFudbaler(prev => ({ ...prev, tim: text }));
          setFudbalskiIgrac(prev => ({ ...prev, tim: text }));
        }}
      />

      <TextInput
        style={styles.input}
        placeholder="Broj golova"
        keyboardType="numeric"
        value={fudbaler.brGolova.toString()}
        onChangeText={text => {
          const broj = Number(text) || 0;
          setFudbaler(prev => ({ ...prev, brGolova: broj }));
          setFudbalskiIgrac(prev => ({ ...prev, brGolova: broj }));
        }}
      />

      <TextInput
        style={styles.input}
        placeholder="Broj asistencija"
        keyboardType="numeric"
        value={fudbaler.brAsistencija.toString()}
        onChangeText={text => {
          const broj = Number(text) || 0;
          setFudbaler(prev => ({ ...prev, brAsistencija: broj }));
          setFudbalskiIgrac(prev => ({ ...prev, brAsistencija: broj }));
        }}
      />

    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    flex: 1,
    gap: 10,
    justifyContent: "center",
    alignItems: "center",
    width: "auto",
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    paddingHorizontal: 10,
    paddingVertical: 8,
    marginVertical: 6,
    borderRadius: 4,
    fontSize: 16,
  },
});

export default Input;