import React from 'react';
import { View, Text, FlatList, StyleSheet } from 'react-native';

const ListaFudbalera = ({ fudbaleri }) => {
  return (
    <View style={styles.container}>
      <FlatList
        data={fudbaleri}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <Text style={styles.fudbaler}>
            {item.id} | {item.ime} | {item.prezime} | {item.tim} | {item.brGolova} | {item.brAsistencija}
          </Text>
        )}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 16,
  },
  fudbaler: {
    fontSize: 16,
    color: '#fff',
    marginBottom: 8,
    backgroundColor: '#213547',
    padding: 10,
    borderRadius: 8,
  },
});

export default ListaFudbalera;