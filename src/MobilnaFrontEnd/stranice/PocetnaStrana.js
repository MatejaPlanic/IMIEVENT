import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  StyleSheet,
  Image,
  TouchableOpacity
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import Kartica from '../komponente/KarticaPocetna';
import DugmeKategorije from '../komponente/DugmeKategorije';
import { useNavigation } from '@react-navigation/native';

const PocetnaStrana = () => {
  const navigation = useNavigation();
  const [termin, setTermin] = useState('');
  const [dogadjaji, setDogadjaji] = useState([]);

  // Inicijalno učitavanje istaknutih događaja
  useEffect(() => {
    fetch('http://192.168.0.109:5167/api/IstaknutiDogadjaji')
      .then(res => res.json())
      .then(data => setDogadjaji(data))
      .catch(err => console.log('Greška prilikom dohvatanja istaknutih događaja:', err));
  }, []);

  // Real-time pretraga
  useEffect(() => {
    if (termin.trim() === '') {
      fetch('http://192.168.0.109:5167/api/IstaknutiDogadjaji')
        .then(res => res.json())
        .then(data => setDogadjaji(data));
      return;
    }


    const timeout = setTimeout(() => {
      fetch(`http://192.168.0.109:5167/api/PretraziDogadjaje?termin=${termin}`)
        .then(res => res.json())
        .then(data => setDogadjaji(data))
        .catch(err => console.log('Greška prilikom pretrage događaja:', err));
    }, 500);

    return () => clearTimeout(timeout);
  }, [termin]);


  return (
    <ScrollView style={styles.container}>
      <View style={styles.icons}>
        <Image source={require('../assets/logoo.png')} style={{ width: 40, height: 40 }} />
        <View style={styles.iconsContainer}>
        <TouchableOpacity>
          <Icon name="cart-outline" size={24} color="#9ED6DE" />
        </TouchableOpacity>
        <TouchableOpacity
  style={{ marginLeft: 16 }}
>
  <Icon name="person-outline" size={24} color="#9ED6DE" />
</TouchableOpacity>
          <TouchableOpacity>
            <Icon name="cart-outline" size={24} color="#9ED6DE" />
          </TouchableOpacity>
          <TouchableOpacity style={{ marginLeft: 16 }}>
            <Icon name="person-outline" size={24} color="#9ED6DE" />
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.header}>
        <Text style={styles.title}>Pronađi</Text>
        <Text style={styles.subtitle}>popularne događaje</Text>
      </View>

      <View style={styles.searchContainer}>
        <Icon name="search" size={20} color="#999" />
        <TextInput
          placeholder="Pretraži događaje..."
          style={styles.searchInput}
          value={termin}
          onChangeText={setTermin}
        />
      </View>

      <View style={styles.categories}>
        <DugmeKategorije label="Muzički koncerti " color="#EDEBFF" />
        <DugmeKategorije label="Sajmovi " color="#FFF6D6" />
        <DugmeKategorije label="Festivali " color="#FFE8ED" />
        <DugmeKategorije label="Utakmice " color="#E7FCEB" />
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Popularni događaji</Text>
        <TouchableOpacity><Text style={styles.link}>Vidi sve</Text></TouchableOpacity>
      </View>

      <ScrollView horizontal>
       {dogadjaji.map((d) => (
          <Kartica
            id={d.id}
            backgroundImage={d.slika}
            title={d.naziv}
            location={d.lokacija}
            dateRange={d.datum}
            price={d.cena}
            onPress={() => navigation.navigate('Dogadjaj', { ...d })}
          />
      ))}
        {dogadjaji.map((d, index) => {
          const base64Image = d.slike?.[0]
            ? `data:image/jpeg;base64,${d.slike[0].$binary?.base64 || d.slike[0]}`
            : null;

          return (
            <Kartica
              key={d._id || index}
              backgroundImage={
                base64Image
                  ? { uri: base64Image }
                  : require('../assets/default.jpg')
              }
              title={d.nazivDogadjaja}
              location={d.lokacija}
              dateRange={d.sesije?.[0]?.datum || 'N/A'}
              price={(d.karte?.[0]?.cena ?? 'Besplatno') + ' RSD'}
              onPress={() => navigation.navigate('Dogadjaj', { ...d })}
            />
          );
        })}
      </ScrollView>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { padding: 16, backgroundColor: '#fff', marginBottom: 10 },
  icons: {
    marginTop: 30,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  iconsContainer: {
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
