import React from 'react';
import { View, Text, Button, StyleSheet } from 'react-native';

export default function KosarkasItem({ kosarkas, onEdit, onDelete }) {
  return (
    <View style={styles.container}>
      <Text style={styles.text}>{kosarkas.ime} {kosarkas.prezime} - {kosarkas.klub}</Text>
      <View style={styles.buttons}>
        <Button title="Izmeni" onPress={onEdit} />
        <Button title="Obriši" color="red" onPress={onDelete} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 12,
    borderBottomWidth: 1,
    borderColor: '#ddd',
  },
  text: {
    fontSize: 16,
  },
  buttons: {
    flexDirection: 'row',
    marginTop: 8,
    justifyContent: 'space-between',
    width: 150,
  },
});