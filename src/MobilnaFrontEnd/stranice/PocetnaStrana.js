import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  StyleSheet,
  Image,
  TouchableOpacity,
  SafeAreaView,
  Platform
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import Kartica from '../komponente/KarticaPocetna';
import DugmeKategorije from '../komponente/DugmeKategorije';

const PocetnaStrana = ({ navigation, isLoggedIn, setIsLoggedIn }) => {
  const [termin, setTermin] = useState('');
  const [dogadjaji, setDogadjaji] = useState([]);

  useEffect(() => {
    fetch('http://192.168.1.3:5167/api/IstaknutiDogadjaji')
      .then(res => res.json())
      .then(data => setDogadjaji(data))
      .catch(err => console.log('Greška prilikom dohvatanja istaknutih događaja:', err));
  }, []);

  useEffect(() => {
    if (termin.trim() === '') {
      fetch('http://192.168.1.3:5167/api/IstaknutiDogadjaji')
        .then(res => res.json())
        .then(data => setDogadjaji(data));
      return;
    }
    const timeout = setTimeout(() => {
      fetch(`http://192.168.1.3:5167/api/PretraziDogadjaje?termin=${termin}`)
        .then(res => res.json())
        .then(data => setDogadjaji(data))
        .catch(err => console.log('Greška prilikom pretrage događaja:', err));
    }, 500);
    return () => clearTimeout(timeout);
  }, [termin]);

  const renderHeaderButtons = () => {
    if (isLoggedIn) {
      return (
        <View style={styles.iconsContainer}>
          <TouchableOpacity style={styles.iconBtn} onPress={() => {/* otvori korpu */}}>
            <Icon name="cart-outline" size={24} color="#4A628A" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.iconBtn} onPress={() => {/* otvori profil */}}>
            <Icon name="person-outline" size={24} color="#4A628A" />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.iconBtn}
            onPress={() => {
              setIsLoggedIn(false);
              alert('Odjavljeni ste!');
            }}>
            <Icon name="log-out-outline" size={24} color="#E95A5A" />
          </TouchableOpacity>
        </View>
      );
    } else {
      return (
        <View style={styles.iconsContainer}>
          <TouchableOpacity style={styles.headerBtn} onPress={() => navigation.navigate('Login')}>
            <Text style={styles.linkText}>Login</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.headerBtn} onPress={() => navigation.navigate('Registracija')}>
            <Text style={styles.linkText}>Registracija</Text>
          </TouchableOpacity>
        </View>
      );
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView style={styles.container} keyboardShouldPersistTaps="handled">
        <View style={styles.headerRow}>
          <Image source={require('../assets/logo.png')} style={styles.logo} />
          {renderHeaderButtons()}
        </View>

        <View style={styles.headerTextBlock}>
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
            placeholderTextColor="#B2BDD8"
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

        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {dogadjaji.map((d, index) => {
            const base64Image = d.slike?.[0]
              ? `data:image/jpeg;base64,${d.slike[0].$binary?.base64 || d.slike[0]}`
              : null;
            return (
              <Kartica
                key={d._id || d.id || index}
                backgroundImage={
                  base64Image
                    ? { uri: base64Image }
                    : require('../assets/default.jpg')
                }
                title={d.nazivDogadjaja || d.naziv}
                location={d.lokacija}
                dateRange={d.sesije?.[0]?.datum || d.datum || 'N/A'}
                price={(d.karte?.[0]?.cena ?? d.cena ?? 'Besplatno') + ' RSD'}
                onPress={() => navigation.navigate('Dogadjaj', { ...d })}
              />
            );
          })}
        </ScrollView>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#F8FAFF',
    paddingTop: Platform.OS === 'ios' ? 50 : 32,
  },
  container: { 
    paddingHorizontal: 16, 
    backgroundColor: '#F8FAFF', 
    marginBottom: 10,
    flex: 1
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
    marginBottom: 6,
  },
  logo: {
    width: 63,
    height: 63,
    resizeMode: 'contain',
  },
  iconsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconBtn: {
    marginLeft: 18,
    padding: 6,
  },
  headerBtn: {
    marginLeft: 12,
    backgroundColor: '#EAF0FA',
    paddingVertical: 7,
    paddingHorizontal: 15,
    borderRadius: 9
  },
  headerTextBlock: {
    marginTop: 10,
    marginBottom: 10
  },
  title: {
    fontSize: 27,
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
    borderRadius: 11,
    marginVertical: 12
  },
  searchInput: {
    marginLeft: 8,
    flex: 1,
    fontSize: 16,
    color: '#22324D'
  },
  categories: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 18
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
  },
  linkText: {
    color: '#4A628A',
    fontWeight: '600',
    fontSize: 16
  }
});

export default PocetnaStrana;
