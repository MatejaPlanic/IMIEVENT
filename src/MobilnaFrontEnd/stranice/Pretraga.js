import React, { useState } from 'react';
import {
  View, Text, TextInput, FlatList, TouchableOpacity, StyleSheet, Image, ActivityIndicator, Keyboard,
  SafeAreaView, Platform
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';

const API_URL = "http://192.168.1.3:5167";

const Search = ({ navigation }) => {
  const [termin, setTermin] = useState('');
  const [rezultati, setRezultati] = useState([]);
  const [loading, setLoading] = useState(false);

  const onChangeText = (txt) => {
    setTermin(txt);
    if (!txt.trim()) {
      setRezultati([]);
      return;
    }
    setLoading(true);
    fetch(`${API_URL}/api/PretraziDogadjaje?termin=${encodeURIComponent(txt)}`)
      .then(res => res.json())
      .then(data => setRezultati(data))
      .catch(() => setRezultati([]))
      .finally(() => setLoading(false));
  };

  // Formatiranje datuma/cene
  const formatDate = (sesije) => {
    if (!sesije || sesije.length === 0) return 'Datum nije poznat';
    const sorted = sesije.slice().sort((a, b) => new Date(a.datum) - new Date(b.datum));
    return new Date(sorted[0].datum).toLocaleDateString('sr-RS');
  };
  const formatMinCena = (karte) => {
    if (karte && karte.length) {
      const min = Math.min(...karte.map(k => parseInt(k.cena) || 0));
      return min > 0 ? `${min} RSD` : 'Besplatno';
    }
    return 'Besplatno';
  };

  const renderDogadjaj = ({ item }) => {
    const imageSource = item.slike?.[0]
      ? { uri: `data:image/jpeg;base64,${item.slike[0].$binary?.base64 || item.slike[0]}` }
      : require('../assets/default.jpg');

    return (
      <TouchableOpacity
        style={styles.listItem}
        activeOpacity={0.8}
        onPress={() => navigation.navigate('Dogadjaj', { ...item })}
      >
        <Image source={imageSource} style={styles.itemImg} />
        <View style={styles.infoBlock}>
          <Text style={styles.naziv} numberOfLines={1}>{item.naziv}</Text>
          <View style={styles.row}>
            <Icon name="location-sharp" size={15} color="#4A628A" style={{ marginRight: 5 }} />
            <Text style={styles.lokacija} numberOfLines={1}>{item.lokacija}</Text>
          </View>
          <View style={styles.row}>
            <Icon name="calendar" size={15} color="#A899FF" style={{ marginRight: 5 }} />
            <Text style={styles.datum}>{formatDate(item.sesije)}</Text>
          </View>
        </View>
        <View style={styles.cenaBlock}>
          <Text style={styles.cenaLabel}>Cena</Text>
          <Text style={styles.cena}>{formatMinCena(item.karte)}</Text>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.safe}>
      {/* HEADER */}
      <View style={styles.headerRow}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Icon name="arrow-back" size={28} color="#4A628A" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Pretraga</Text>
        <View style={{ width: 40 }} />
      </View>
      {/* SEARCH BAR */}
      <View style={styles.searchBarWrap}>
        <Icon name="search" size={22} color="#999" />
        <TextInput
          placeholder="Pretraži događaje..."
          style={styles.searchInput}
          value={termin}
          onChangeText={onChangeText}
          placeholderTextColor="#B2BDD8"
          returnKeyType="search"
          autoFocus
          onSubmitEditing={Keyboard.dismiss}
        />
        {termin.length > 0 && (
          <TouchableOpacity onPress={() => { setTermin(''); setRezultati([]); }} style={{ marginLeft: 7 }}>
            <Icon name="close-circle" size={21} color="#bbb" />
          </TouchableOpacity>
        )}
      </View>
      {/* LISTA DOGAĐAJA */}
      {loading ? (
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', marginTop: 30 }}>
          <ActivityIndicator size="large" color="#4A628A" />
        </View>
      ) : (
        <FlatList
          data={rezultati}
          keyExtractor={(item, idx) => item.id || idx.toString()}
          renderItem={renderDogadjaj}
          style={styles.flatlist}
          contentContainerStyle={{ paddingBottom: 30, paddingTop: 12 }}
          ListEmptyComponent={
            termin.length > 0 && !loading ? (
              <View style={{ alignItems: 'center', marginTop: 36 }}>
                <Text style={{ color: "#999", fontSize: 18 }}>Nema rezultata.</Text>
              </View>
            ) : null
          }
          keyboardShouldPersistTaps="handled"
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F8FAFF' },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: Platform.OS === 'ios' ? 18 : 8,
    paddingBottom: 6,
    paddingHorizontal: 13,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderColor: '#EDF0F7',
  },
  backBtn: {
    width: 40, height: 40, borderRadius: 24,
    alignItems: 'center', justifyContent: 'center'
  },
  headerTitle: {
    fontSize: 21, fontWeight: '700', color: '#4A628A',
    textAlign: 'center'
  },
  searchBarWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
    borderRadius: 14,
    marginTop: 10,
    marginHorizontal: 18,
    paddingHorizontal: 16,
    paddingVertical: Platform.OS === 'ios' ? 11 : 7,
    marginBottom: 3,
    elevation: 2
  },
  searchInput: {
    flex: 1,
    marginLeft: 10,
    fontSize: 16.5,
    color: '#222E47',
    paddingVertical: 0,
    paddingRight: 5,
  },
  flatlist: {
    flex: 1,
    paddingHorizontal: 0,
    backgroundColor: '#F8FAFF',
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    marginHorizontal: 12,
    marginVertical: 7,
    borderRadius: 14,
    padding: 11,
    elevation: 2,
    shadowColor: '#7BA7D7',
    shadowOpacity: 0.09,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 8,
    borderWidth: 0.7,
    borderColor: '#F1F1F4',
  },
  itemImg: {
    width: 58,
    height: 58,
    borderRadius: 9,
    marginRight: 13,
    backgroundColor: '#E7EFFF'
  },
  infoBlock: {
    flex: 1,
    justifyContent: 'center'
  },
  naziv: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2C4067',
    marginBottom: 1.5
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 0.5
  },
  lokacija: {
    color: '#4A628A',
    fontSize: 14.2,
    maxWidth: 170,
    opacity: 0.88
  },
  datum: {
    color: '#8D82DF',
    fontSize: 13.5,
    marginLeft: 1
  },
  cenaBlock: {
    alignItems: 'flex-end',
    marginLeft: 14,
    minWidth: 72
  },
  cenaLabel: {
    fontSize: 12.5,
    color: '#979799'
  },
  cena: {
    color: '#FFC15E',
    fontSize: 17.8,
    fontWeight: '700',
    marginTop: 2
  }
});

export default Search;
