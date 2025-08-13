import React, { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, ActivityIndicator,
  TouchableOpacity, SafeAreaView, Dimensions
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import KarticaPocetna from '../komponente/KarticaPocetna';
import { Ionicons } from '@expo/vector-icons';
import { api, API_URL } from '../config'; // Import API URL from config
const CARD_WIDTH = 260;
const { width } = Dimensions.get('window');
function formatDateRange(sesije) {
  if (!sesije || !sesije.length) return 'Datum nije poznat';
  const sorted = sesije
    .filter(s => s && s.datumPocetka)
    .sort((a, b) => new Date(a.datumPocetka) - new Date(b.datumPocetka));
  if (sorted.length === 0) return 'Datum nije poznat';
  if (sorted.length === 1)
    return new Date(sorted[0].datumPocetka).toLocaleDateString('sr-RS', {
      day: '2-digit', month: '2-digit', year: 'numeric'
    });
  return `${new Date(sorted[0].datumPocetka).toLocaleDateString('sr-RS', {
    day: '2-digit', month: '2-digit', year: 'numeric'
  })} - ${new Date(sorted[sorted.length - 1].datumPocetka).toLocaleDateString('sr-RS', {
    day: '2-digit', month: '2-digit', year: 'numeric'
  })}`;
}

const getMinimalPrice = (karte) => {
  if (!karte || !karte.length) return 'Besplatno';
  const min = Math.min(...karte.map(k => parseInt(k.cena) || 0));
  return min > 0 ? `${min} RSD` : 'Besplatno';
};

export default function OmiljeniDogadjaji({ navigation }) {
  const [loading, setLoading] = useState(true);
  const [dogadjaji, setDogadjaji] = useState([]);

  useEffect(() => {
    fetchOmiljeni();
  }, []);

  const fetchOmiljeni = async () => {
    setLoading(true);
    try {
      const token = await AsyncStorage.getItem('jwt_token');
      if (!token) return setDogadjaji([]);
      const res = await fetch(`${API_URL}/api/OmiljeniDogadjajiKontroler/VratiOmiljeneDogadjaje`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      setDogadjaji(Array.isArray(data) ? data : []);
    } catch (e) {
      setDogadjaji([]);
    }
    setLoading(false);
  };

  const handleToggleOmiljeni = async (dogadjajId) => {
    try {
      const token = await AsyncStorage.getItem('jwt_token');
      if (!token) return;
      await fetch(`${API_URL}/api/OmiljeniDogadjajiKontroler/UkloniOmiljeni?dogadjajId=${dogadjajId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` }
      });
      setDogadjaji(prev => prev.filter(d => d.id !== dogadjajId));
    } catch (e) {}
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#F8FAFF" }}>
      <View style={styles.headerRow}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={26} color="#4A628A" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Omiljeni događaji</Text>
        <View style={{ width: 38 }} />
      </View>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {loading ? (
          <View style={styles.centerBox}>
            <ActivityIndicator size="large" color="#4A628A" />
            <Text style={styles.loadingText}>Učitavanje...</Text>
          </View>
        ) : dogadjaji.length === 0 ? (
          <View style={styles.centerBox}>
            <Ionicons name="star-outline" size={60} color="#FFD93A" style={{ marginBottom: 8 }} />
            <Text style={styles.noFavText}>Još nemaš omiljenih događaja</Text>
            <Text style={styles.noFavSubText}>
              Pronađi neki događaj i sačuvaj ga klikom na zvezdicu!
            </Text>
          </View>
        ) : (
          <View style={styles.cardsCol}>
            {dogadjaji.map((d, idx) => {
              const image = d.slika
                ? { uri: `data:image/jpeg;base64,${d.slika}` }
                : require('../assets/default.jpg');
              // Sesije može biti d.sesije ili d.sesija
              const sesije = d.sesije?.length
                ? d.sesije
                : d.sesija
                  ? [d.sesija]
                  : [];
              return (
                <View
                  key={d.id || idx}
                  style={{ width: CARD_WIDTH, alignSelf: 'center', marginBottom: 19 }}
                >
                  <KarticaPocetna
                    backgroundImage={image}
                    title={d.naziv || 'Događaj'}
                    location={d.lokacija}
                    dateRange={formatDateRange(sesije)}
                    price={getMinimalPrice(d.karte)}
                    onPress={() => navigation.navigate('Dogadjaj', { id: d.id })}
                    omiljen={true}
                    dogadjajId={d.id}
                    onToggleOmiljeni={() => handleToggleOmiljeni(d.id)}
                  />
                </View>
              );
            })}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 15,
    paddingTop: 9,
    paddingBottom: 4,
    backgroundColor: '#F8FAFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E3E7F0',
    marginBottom: 10
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#4A628A',
    letterSpacing: 0.2
  },
  backBtn: {
    backgroundColor: '#EDF1FB',
    borderRadius: 100,
    padding: 7,
    alignItems: 'center',
    justifyContent: 'center',
    width: 38,
    height: 38
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 0,
    paddingBottom: 30,
  },
  centerBox: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 55
  },
  noFavText: {
    fontSize: 19,
    color: "#4A628A",
    fontWeight: "bold",
    marginBottom: 4,
    textAlign: 'center'
  },
  noFavSubText: {
    fontSize: 15,
    color: "#6EA8DA",
    textAlign: 'center'
  },
  loadingText: {
    color: "#4A628A",
    fontSize: 17,
    marginTop: 7
  },
  cardsCol: {
    width: '100%',
    alignItems: 'center',
    marginTop: 17
  }
});
