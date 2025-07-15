import React, { useState, useEffect } from 'react';
import {
  View,
  TextInput,
  StyleSheet,
  FlatList,
  Keyboard
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import KarticaPocetna from '../komponente/KarticaPocetna';
import { useNavigation } from '@react-navigation/native';

const PocetnaStrana = () => {
  const navigation = useNavigation();

  const [termin, setTermin] = useState('');
  const [dogadjaji, setDogadjaji] = useState([]);

  // Učitavanje istaknutih događaja prilikom mountovanja
  useEffect(() => {
    fetch('http://localhost:5167/api/IstaknutiDogadjaji')
      .then(res => res.json())
      .then(data => setDogadjaji(data))
      .catch(err => console.error('Greška prilikom učitavanja istaknutih događaja:', err));
  }, []);

  // Pretraga u real-time dok korisnik kuca
  useEffect(() => {
    if (termin.trim() === '') {
      fetch('http://localhost:5167/api/IstaknutiDogadjaji')
        .then(res => res.json())
        .then(data => setDogadjaji(data));
      return;
    }

    const timeoutId = setTimeout(() => {
      fetch(`http://localhost:5167/api/PretraziDogadjaje?termin=${termin}`)
        .then(res => res.json())
        .then(data => setDogadjaji(data))
        .catch(err => console.error('Greška prilikom pretrage:', err));
    }, 500);

    return () => clearTimeout(timeoutId);
  }, [termin]);

  const renderDogadjaj = ({ item }) => (
    <KarticaPocetna
      naziv={item.nazivDogadjaja}
      lokacija={item.lokacija}
      datum={item.sesije?.[0]?.datum || ''}
      cena={item.karte?.[0]?.cena || 'Besplatno'}
      ucesnika={item.brojPratilaca || 'N/A'}
      slika={require('../assets/default.jpg')} // zameni stvarnom slikom ako je imaš
      onPress={() => navigation.navigate('StranicaDogadjaj', { dogadjaj: item })}
    />
  );

  return (
    <View style={styles.container}>
      <View style={styles.searchContainer}>
        <Icon name="search" size={20} color="#999" style={styles.searchIcon} />
        <TextInput
          placeholder="Pretraži događaje..."
          value={termin}
          onChangeText={setTermin}
          style={styles.searchInput}
          returnKeyType="search"
          onSubmitEditing={Keyboard.dismiss}
        />
      </View>

      <FlatList
        data={dogadjaji}
        keyExtractor={(item, index) => item._id ?? index.toString()}
        renderItem={renderDogadjaj}
        contentContainerStyle={styles.list}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 16,
    backgroundColor: '#fff',
    marginBottom: 10
  },
  icons: {
    marginTop: 30,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  iconsContainer:{
    marginTop: 16,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center'
  },
  header: {
    marginTop: 10,
    marginBottom: 10
  },
  title: {
    fontSize: 26,
    fontWeight: 'bold'
  },
  subtitle: {
    fontSize: 22,
    color: '#7BA7D7'
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    backgroundColor: '#F5F5F5',
    borderRadius: 10,
    marginVertical: 12
  },
  searchInput: {
    marginLeft: 8,
    flex: 1
  },
  categories: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 20
  },
  section: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: 12
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold'
  },
  link: {
    color: '#6EA8DA'
  }
});

export default PocetnaStrana;
