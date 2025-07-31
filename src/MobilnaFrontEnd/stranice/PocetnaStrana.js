import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, TextInput, ScrollView, StyleSheet, Image,
  TouchableOpacity, SafeAreaView, Platform, Dimensions
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import KarticaPocetna from '../komponente/KarticaPocetna';

const kategorijeOpcije = {
  "Kulturni i umetnički": [
    "Koncerti", "Predstave", "Izložbe", "Filmske projekcije", "Festival"
  ],
  "Edukativni": [
    "Radionice", "Konferencije", "Predavanja", "Kursevi", "Meetupi"
  ],
  "Društveni i aktivistički": [
    "Protesti", "Volontiranje", "Eko akcije", "Humanitarni događaji", "Marševi"
  ],
  "Zdravlje i rekreacija": [
    "Joga u parku", "Sportski turniri", "Planinarenje", "Fitness događaji"
  ]
};

const GLAVNI_GRADOVI = ['Beograd', 'Kragujevac'];
const CARD_WIDTH = 260;

const PocetnaStrana = ({ navigation, isLoggedIn, setIsLoggedIn }) => {
  const [termin, setTermin] = useState('');
  const [dogadjaji, setDogadjaji] = useState([]);
  const scrollRefs = {
    Beograd: useRef(),
    Kragujevac: useRef(),
    Drugo: useRef()
  };
  const [autoScrollIdx, setAutoScrollIdx] = useState({});

  useEffect(() => {
    if (!isLoggedIn) return;
    fetch('http://192.168.1.3:5167/api/IstaknutiDogadjaji/Mobilna')
      .then(res => res.json())
      .then(data => setDogadjaji(data))
      .catch(err => console.log('Greška prilikom dohvatanja istaknutih događaja:', err));
  }, [isLoggedIn]);

  useEffect(() => {
    if (!isLoggedIn) return;
    if (termin.trim() === '') {
      fetch('http://192.168.1.3:5167/api/IstaknutiDogadjaji/Mobilna')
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
  }, [termin, isLoggedIn]);

  // AUTOMATSKO SKROLANJE (Kragujevac ide u kontra smeru)
  useEffect(() => {
    const interval = setInterval(() => {
      ["Beograd", "Kragujevac", "Drugo"].forEach(grad => {
        const lista = dogadjajiPoGradu[grad];
        if (!lista || lista.length <= 1) return;
        setAutoScrollIdx(prev => {
          const idx = prev[grad] || 0;
          let nextIdx;
          if (grad === "Kragujevac") {
            // kontra smer (nazad)
            nextIdx = (idx - 1 + lista.length) % lista.length;
          } else {
            // normalno (napred)
            nextIdx = (idx + 1) % lista.length;
          }
          if (scrollRefs[grad].current) {
            scrollRefs[grad].current.scrollTo({
              x: nextIdx * (CARD_WIDTH + 14),
              animated: true
            });
          }
          return { ...prev, [grad]: nextIdx };
        });
      });
    }, 3000);
    return () => clearInterval(interval);
  }, [dogadjaji]);

  const renderHeaderButtons = () => {
    if (!isLoggedIn) {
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
    } else {
      return (
        <View style={styles.iconsContainer}>
          <TouchableOpacity style={styles.iconBtn} onPress={() => navigation.navigate('Kalendar')}>
            <Icon name="calendar-outline" size={24} color="#4A628A" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.iconBtn} onPress={() => {/* otvori korpu */ }}>
            <Icon name="cart-outline" size={24} color="#4A628A" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.iconBtn} onPress={() => navigation.navigate('Profil')}>
            <Icon name="person-outline" size={24} color="#4A628A" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.iconBtn} onPress={() => setIsLoggedIn(false)}>
            <Icon name="log-out-outline" size={24} color="#E95A5A" />
          </TouchableOpacity>
        </View>
      );
    }
  };

  // Sortiranje i grupisanje po gradovima (koristi MALA SLOVA!)
  const sortirajPoDatumu = arr =>
    arr.slice().sort((a, b) => {
      const da = a.sesije?.[0]?.datum || "";
      const db = b.sesije?.[0]?.datum || "";
      return new Date(da) - new Date(db);
    });

  const dogadjajiPoGradu = {
    Beograd: sortirajPoDatumu(dogadjaji.filter(d =>
      (d.lokacija || '').toLowerCase().includes('beograd')
    )),
    Kragujevac: sortirajPoDatumu(dogadjaji.filter(d =>
      (d.lokacija || '').toLowerCase().includes('kragujevac')
    )),
    Drugo: sortirajPoDatumu(
      dogadjaji.filter(d => !GLAVNI_GRADOVI.some(grad =>
        (d.lokacija || '').toLowerCase().includes(grad.toLowerCase())
      ))
    )
  };

  // Formatiranje raspona datuma
  const formatDateRange = (sesije) => {
    if (!sesije || sesije.length === 0) return 'Datum nije poznat';
    if (sesije.length === 1) return new Date(sesije[0].datum).toLocaleDateString('sr-RS');
    const sorted = sesije.slice().sort((a, b) => new Date(a.datum) - new Date(b.datum));
    return `${new Date(sorted[0].datum).toLocaleDateString('sr-RS')} - ${new Date(sorted[sorted.length - 1].datum).toLocaleDateString('sr-RS')}`;
  };

  // Najniža cena
  const formatMinCena = (karte) => {
    if (karte && karte.length) {
      const min = Math.min(...karte.map(k => parseInt(k.cena) || 0));
      return min > 0 ? `${min} RSD` : 'Besplatno';
    }
    return 'Besplatno';
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView style={styles.container} keyboardShouldPersistTaps="handled">
        <View style={styles.headerRow}>
          <Image source={require('../assets/logo.png')} style={styles.logo} />
          {renderHeaderButtons()}
        </View>

        {/* Prikaz samo login/register ako nije logovan */}
        {!isLoggedIn && (
          <View style={{ marginTop: 60, alignItems: 'center' }}>
            <Text style={{ fontSize: 28, fontWeight: 'bold', color: '#4A628A' }}>
              Dobrodošli!
            </Text>
            <Text style={{ fontSize: 18, color: '#7BA7D7', marginTop: 8, textAlign: 'center', paddingHorizontal: 18 }}>
              Prijavite se ili napravite nalog da biste pregledali događaje.
            </Text>
          </View>
        )}

        {/* Prikaz ostalog samo ako je korisnik logovan */}
        {isLoggedIn && (
          <>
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

            {/* Kategorije - 4 glavne, horizontalni prikaz */}
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoriesRow}>
              {Object.keys(kategorijeOpcije).map((glavna, idx) => (
                <TouchableOpacity key={glavna} style={[styles.categoryBtn, { backgroundColor: idx % 2 === 0 ? '#EDEBFF' : '#E7FCEB' }]}>
                  <Text style={styles.categoryBtnText}>{glavna}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <View style={{ height: 4 }} />
            {["Beograd", "Kragujevac", "Drugo"].map(grad => (
              dogadjajiPoGradu[grad] && dogadjajiPoGradu[grad].length > 0 && (
                <View key={grad} style={styles.sectionBlock}>
                  <View style={styles.section}>
                    <Text style={styles.sectionTitle}>{grad}</Text>
                    <TouchableOpacity onPress={() => {/* vidi sve za grad */ }}>
                      <Text style={styles.link}>Vidi sve</Text>
                    </TouchableOpacity>
                  </View>
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    style={{ paddingLeft: 10 }}
                    ref={scrollRefs[grad]}
                    contentContainerStyle={{ paddingRight: 18, alignItems: 'center' }}
                  >
                    {dogadjajiPoGradu[grad].map((d, idx) => {
                      const base64Image = d.slike?.[0]
                        ? { uri: `data:image/jpeg;base64,${d.slike[0].$binary?.base64 || d.slike[0]}` }
                        : require('../assets/default.jpg');
                      return (
                        <View key={d.id || idx} style={{ width: CARD_WIDTH, marginRight: 14 }}>
                          <KarticaPocetna
                            backgroundImage={base64Image}
                            title={d.naziv}
                            location={d.lokacija}
                            dateRange={formatDateRange(d.sesije)}
                            price={formatMinCena(d.karte)}
                            onPress={() => navigation.navigate('Dogadjaj', { ...d })}
                          />
                        </View>
                      );
                    })}
                  </ScrollView>
                </View>
              )
            ))}
          </>
        )}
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
    paddingHorizontal: 0,
    backgroundColor: '#F8FAFF',
    flex: 1
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 2,
    paddingHorizontal: 16
  },
  logo: {
    width: 60,
    height: 60,
    resizeMode: 'contain',
  },
  iconsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8
  },
  iconBtn: {
    marginLeft: 12,
    padding: 5,
    borderRadius: 8
  },
  headerBtn: {
    marginLeft: 10,
    backgroundColor: '#EAF0FA',
    paddingVertical: 7,
    paddingHorizontal: 14,
    borderRadius: 9
  },
  headerTextBlock: {
    marginTop: 10,
    marginBottom: 12,
    paddingHorizontal: 16
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold'
  },
  subtitle: {
    fontSize: 20,
    color: '#7BA7D7',
    fontWeight: '500'
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    backgroundColor: '#F5F5F5',
    borderRadius: 11,
    marginVertical: 12,
    marginHorizontal: 16
  },
  searchInput: {
    marginLeft: 8,
    flex: 1,
    fontSize: 16,
    color: '#22324D'
  },
  categoriesRow: {
    flexGrow: 0,
    marginBottom: 8,
    marginTop: 4,
    marginLeft: 8
  },
  categoryBtn: {
    paddingVertical: 11,
    paddingHorizontal: 22,
    borderRadius: 10,
    marginRight: 11,
    marginBottom: 6,
    borderWidth: 0,
    elevation: 2
  },
  categoryBtnText: {
    color: '#445',
    fontWeight: '600',
    fontSize: 16
  },
  sectionBlock: {
    marginBottom: 12
  },
  section: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: 12,
    marginHorizontal: 16
  },
  sectionTitle: {
    fontSize: 19,
    fontWeight: 'bold',
    color: '#1C2B46'
  },
  link: {
    color: '#6EA8DA',
    fontWeight: '600',
    fontSize: 14,
    marginLeft: 8
  },
  linkText: {
    color: '#4A628A',
    fontWeight: '600',
    fontSize: 16
  }
});

export default PocetnaStrana;
