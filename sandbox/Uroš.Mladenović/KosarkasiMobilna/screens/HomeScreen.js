import React, { useState, useEffect } from 'react';
import { View, FlatList, Text, Button } from 'react-native';
import axios from 'axios';
import KosarkasItem from '../components/KosarkasItem';

export default function HomeScreen({ navigation }) {
  const [kosarkasi, setKosarkasi] = useState([]);

  const fetchKosarkasi = async () => {
    try {
      const response = await axios.get('http://192.168.56.1:7102/api/kosarkasi');
      setKosarkasi(response.data);
      console.log('Učitani:', response.data);
    } catch (error) {
      console.error('Greška pri učitavanju:', error.message);
    }
  };

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', fetchKosarkasi);
    return unsubscribe;
  }, [navigation]);

  const obrisiKosarkasa = async (id) => {
    try {
      await axios.delete(`http://192.168.56.1:7102/api/kosarkasi/${id}`);
      fetchKosarkasi();
    } catch (error) {
      console.error('Greška pri brisanju:', error.message);
    }
  };

  return (
    <View style={{ padding: 20, flex: 1 }}>
      <Button
        title="Dodaj Košarkaša"
        onPress={() => navigation.navigate('KosarkasForm')}
      />

      <FlatList
        data={kosarkasi}
        keyExtractor={(item) => item._id}
        renderItem={({ item }) => (
          <KosarkasItem
            kosarkas={item}
            onEdit={() => navigation.navigate('KosarkasForm', { kosarkas: item })}
            onDelete={() => obrisiKosarkasa(item._id)}
          />
        )}
      />
    </View>
  );
}
