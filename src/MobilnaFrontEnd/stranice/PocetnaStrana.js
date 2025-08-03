import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View, Text, TextInput, ScrollView, StyleSheet, Image,
  TouchableOpacity, SafeAreaView, Platform, Dimensions, Modal, Animated
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/Ionicons';
import KarticaPocetna from '../komponente/KarticaPocetna';

const kategorijeOpcije = {
  "Kulturni i umetnički": ["Koncerti", "Predstave", "Izložbe", "Filmske projekcije", "Festival"],
  "Edukativni": ["Radionice", "Konferencije", "Predavanja", "Kursevi", "Meetupi"],
  "Društveni i aktivistički": ["Protesti", "Volontiranje", "Eko akcije", "Humanitarni događaji", "Marševi"],
  "Zdravlje i rekreacija": ["Joga u parku", "Sportski turniri", "Planinarenje", "Fitness događaji"]
};
const GLAVNI_GRADOVI = ['Beograd', 'Kragujevac'];
const CARD_WIDTH = 260;
const DRAWER_WIDTH = Math.round(Dimensions.get('window').width * 0.8);
const API_URL = "http://192.168.1.3:5167";

const PocetnaStrana = ({ navigation, isLoggedIn, setIsLoggedIn }) => {
  const insets = useSafeAreaInsets();
  const [termin, setTermin] = useState('');
  const [dogadjaji, setDogadjaji] = useState([]);
  const [menuVisible, setMenuVisible] = useState(false);
  const [profilExpanded, setProfilExpanded] = useState(false);
  const [drawerX] = useState(new Animated.Value(DRAWER_WIDTH));
  const [profilInfo, setProfilInfo] = useState(null);

  const scrollRefs = {
    Beograd: useRef(),
    Kragujevac: useRef(),
    Drugo: useRef()
  };
  const [autoScrollIdx, setAutoScrollIdx] = useState({});

  useFocusEffect(
    useCallback(() => {
      // Kada dođeš na ovaj ekran - ništa posebno.
      return () => {
        // Kada NAPUŠTAŠ ovaj ekran - ZATVORI DRAWER
        setMenuVisible(false);
        setProfilExpanded(false);
      };
    }, [])
  );
  // UČITAJ PROFIL INFOS (slika, username)
  useEffect(() => {
    const fetchProfil = async () => {
      try {
        const token = await AsyncStorage.getItem('jwt_token');
        if (!token) return;
        const res = await fetch(`${API_URL}/api/DajKorisnika`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (!res.ok) return;
        const text = await res.text();
        if (!text) return;
        const p = JSON.parse(text);
        setProfilInfo({
          slika: p.slikaBase64
            ? `data:image/jpeg;base64,${p.slikaBase64}`
            : `https://ui-avatars.com/api/?name=${p.ime || ''}+${p.prezime || ''}`,
          username: p.username || (p.ime || '') + ' ' + (p.prezime || ''),
        });
      } catch (err) { }
    };
    if (isLoggedIn && menuVisible) fetchProfil();
  }, [isLoggedIn, menuVisible]);

  // DOHVATI DOGADJAJE
  useEffect(() => {
    if (!isLoggedIn) return;
    fetch(`${API_URL}/api/IstaknutiDogadjaji/Mobilna`)
      .then(res => res.json())
      .then(data => setDogadjaji(data))
      .catch(() => {});
  }, [isLoggedIn]);

  useEffect(() => {
    if (!isLoggedIn) return;
    if (termin.trim() === '') {
      fetch(`${API_URL}/api/IstaknutiDogadjaji/Mobilna`)
        .then(res => res.json())
        .then(data => setDogadjaji(data));
      return;
    }
    const timeout = setTimeout(() => {
      fetch(`${API_URL}/api/PretraziDogadjaje?termin=${termin}`)
        .then(res => res.json())
        .then(data => setDogadjaji(data));
    }, 500);
    return () => clearTimeout(timeout);
  }, [termin, isLoggedIn]);

  // AUTO SCROLL
  useEffect(() => {
    const interval = setInterval(() => {
      ["Beograd", "Kragujevac", "Drugo"].forEach(grad => {
        const lista = dogadjajiPoGradu[grad];
        if (!lista || lista.length <= 1) return;
        setAutoScrollIdx(prev => {
          const idx = prev[grad] || 0;
          let nextIdx;
          if (grad === "Kragujevac") {
            nextIdx = (idx - 1 + lista.length) % lista.length;
          } else {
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

  // SORTIRANJE I GRUPISANJE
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

  const formatDateRange = (sesije) => {
    if (!sesije || sesije.length === 0) return 'Datum nije poznat';
    if (sesije.length === 1) return new Date(sesije[0].datum).toLocaleDateString('sr-RS');
    const sorted = sesije.slice().sort((a, b) => new Date(a.datum) - new Date(b.datum));
    return `${new Date(sorted[0].datum).toLocaleDateString('sr-RS')} - ${new Date(sorted[sorted.length - 1].datum).toLocaleDateString('sr-RS')}`;
  };
  const formatMinCena = (karte) => {
    if (karte && karte.length) {
      const min = Math.min(...karte.map(k => parseInt(k.cena) || 0));
      return min > 0 ? `${min} RSD` : 'Besplatno';
    }
    return 'Besplatno';
  };

  function openDrawer() {
    setMenuVisible(true);
    Animated.timing(drawerX, { toValue: 0, duration: 180, useNativeDriver: false }).start();
  }
  function closeDrawer() {
    Animated.timing(drawerX, { toValue: DRAWER_WIDTH, duration: 180, useNativeDriver: false }).start(() => {
      setMenuVisible(false);
      setProfilExpanded(false);
    });
  }

  // HEADER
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
        <TouchableOpacity
          style={styles.menuIconBtn}
          onPress={openDrawer}
          activeOpacity={0.7}
        >
          <Icon name="reorder-three-outline" size={37} color="#4A628A" />
        </TouchableOpacity>
      );
    }
  };

  // DRAWER MENU
  const DrawerMenu = () => (
    <Modal
      visible={menuVisible}
      animationType="none"
      transparent
      onRequestClose={closeDrawer}
    >
      <View style={styles.drawerModalWrap}>
        {/* Overlay */}
        <TouchableOpacity
          style={styles.menuOverlay}
          activeOpacity={1}
          onPress={closeDrawer}
        />
        <Animated.View
          style={[
            styles.drawer,
            {
              right: 0,
              top: insets.top,
              height: Dimensions.get('window').height - insets.top,
              transform: [{ translateX: drawerX }]
            }
          ]}
        >
          <View style={styles.drawerContent}>
            {/* Close Btn gore levo */}
            <TouchableOpacity
              style={styles.closeDrawerBtn}
              onPress={closeDrawer}
              activeOpacity={0.8}
            >
              <Icon name="chevron-back-outline" size={32} color="#4A628A" />
            </TouchableOpacity>

            {/* Profil sekcija */}
            <View style={styles.drawerProfileBlock}>
              <Image
                source={{
                  uri: profilInfo?.slika || `https://ui-avatars.com/api/?name=Profil`
                }}
                style={styles.drawerProfileImg}
              />
              <Text style={styles.drawerProfileUsername}>{profilInfo?.username || 'Korisnik'}</Text>
            </View>
            <View style={styles.drawerMainLinks}>
              {/* Profil + podmeni */}
              <TouchableOpacity
                style={styles.drawerItem}
                onPress={() => setProfilExpanded(p => !p)}
                activeOpacity={0.7}
              >
                <Icon name="person-circle-outline" size={26} color="#4A628A" style={{ marginRight: 9 }} />
                <Text style={styles.drawerItemText}>Profil</Text>
                <Icon
                  name={profilExpanded ? "chevron-down-outline" : "chevron-forward-outline"}
                  size={19}
                  color="#4A628A"
                  style={{ marginLeft: 9 }}
                />
              </TouchableOpacity>
              {profilExpanded && (
                <View style={styles.profilSubMenu}>
                  <TouchableOpacity
                    style={styles.drawerSubItem}
                    onPress={() => { closeDrawer(); navigation.navigate('Profil'); }}
                  >
                    <Icon name="person-outline" size={20} color="#7BA7D7" style={{ marginRight: 7 }} />
                    <Text style={styles.drawerSubItemText}>Profil</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.drawerSubItem} onPress={() => {}}>
                    <Icon name="star-outline" size={20} color="#FFD93A" style={{ marginRight: 7 }} />
                    <Text style={styles.drawerSubItemText}>Omiljeni događaji</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.drawerSubItem} onPress={() => {}}>
                    <Icon name="bookmark-outline" size={20} color="#72D9C7" style={{ marginRight: 7 }} />
                    <Text style={styles.drawerSubItemText}>Interesovanja</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.drawerSubItem} onPress={() => {navigation.navigate('Novcanik');}}>
                    <Icon name="wallet-outline" size={20} color="#7BA7D7" style={{ marginRight: 7 }} />
                    <Text style={styles.drawerSubItemText}>Novčanik</Text>
                  </TouchableOpacity>
                </View>
              )}
              {/* Ostale glavne stavke */}
              <TouchableOpacity
                style={styles.drawerItem}
                onPress={() => { closeDrawer(); navigation.navigate('Kasa'); }}
              >
                <Icon name="cart-outline" size={24} color="#4A628A" style={{ marginRight: 11 }} />
                <Text style={styles.drawerItemText}>Kasa</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.drawerItem}
                onPress={() => { closeDrawer(); navigation.navigate('Kalendar'); }}
              >
                <Icon name="calendar-outline" size={24} color="#4A628A" style={{ marginRight: 11 }} />
                <Text style={styles.drawerItemText}>Kalendar</Text>
              </TouchableOpacity>
            </View>
            {/* Izloguj se - bottom */}
            <TouchableOpacity
              style={styles.drawerLogout}
              onPress={() => { closeDrawer(); setIsLoggedIn(false); }}
            >
              <Icon name="log-out-outline" size={25} color="#E95A5A" style={{ marginRight: 12 }} />
              <Text style={[styles.drawerItemText, { color: '#E95A5A' }]}>Izloguj se</Text>
            </TouchableOpacity>
          </View>
        </Animated.View>
      </View>
    </Modal>
  );

  // --------------------- PRIKAZ POČETNE STRANE ---------------------
  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView style={styles.container} keyboardShouldPersistTaps="handled">
        <View style={styles.headerRow}>
          <Image source={require('../assets/logo.png')} style={styles.logo} />
          {renderHeaderButtons()}
        </View>
        {isLoggedIn && <DrawerMenu />}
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

        {/* GLAVNA STRANA DOGAĐAJA */}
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
                    <TouchableOpacity onPress={() => { /* vidi sve za grad */ }}>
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
  safe: { flex: 1, backgroundColor: '#F8FAFF' },
  container: { paddingHorizontal: 0, backgroundColor: '#F8FAFF', flex: 1 },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8, marginBottom: 2, paddingHorizontal: 16
  },
  logo: { width: 60, height: 60, resizeMode: 'contain' },
  iconsContainer: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  headerBtn: {
    marginLeft: 10, backgroundColor: '#EAF0FA', paddingVertical: 7,
    paddingHorizontal: 14, borderRadius: 9
  },
  linkText: { color: '#4A628A', fontWeight: '600', fontSize: 16 },
  menuIconBtn: { marginLeft: 10, padding: 3, borderRadius: 10 },
  // DRAWER
  drawerModalWrap: { flex: 1, flexDirection: 'row', width: '100%', height: '100%' },
  menuOverlay: { flex: 1, backgroundColor: 'rgba(34,40,60,0.22)' },
  drawer: {
    width: DRAWER_WIDTH,
    backgroundColor: '#fff',
    borderTopLeftRadius: 22,
    borderBottomLeftRadius: 36,
    elevation: 22,
    shadowColor: '#22283C',
    shadowOpacity: 0.12,
    shadowRadius: 33,
    shadowOffset: { width: -3, height: 7 },
    position: 'absolute',
    right: 0,
    zIndex: 25,
    overflow: 'hidden',
  },
  drawerContent: {
    flex: 1,
    paddingTop: 18,
    paddingHorizontal: 18,
    justifyContent: 'flex-start',
    paddingBottom: 30
  },
  closeDrawerBtn: {
    alignSelf: 'flex-start',
    marginBottom: 18,
    marginLeft: 2,
    marginTop: 2,
    padding: 3,
    borderRadius: 24,
    backgroundColor: '#F2F4F9',
  },
  drawerProfileBlock: {
    alignItems: 'center',
    marginBottom: 17,
    marginTop: 4,
  },
  drawerProfileImg: {
    width: 100,
    height: 100,
    borderRadius: 33,
    backgroundColor: '#f7f7fc',
    marginBottom: 6,
    borderWidth: 1,
    borderColor: "#e4e9f7",
  },
  drawerProfileUsername: {
    color: '#243556',
    fontWeight: '700',
    fontSize: 24,
    marginBottom: 8
  },
  drawerMainLinks: {
    marginTop: 3,
    marginBottom: 16,
  },
  drawerItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 15,
  },
  drawerItemText: {
    color: '#21345A',
    fontSize: 18,
    fontWeight: '600',
    flex: 1
  },
  profilSubMenu: {
    marginLeft: 37,
    borderLeftWidth: 1.1,
    borderLeftColor: '#EAF0FA',
    marginBottom: 2
  },
  drawerSubItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingLeft: 8,
  },
  drawerSubItemText: {
    color: '#4A628A',
    fontSize: 16,
    fontWeight: '500'
  },
  drawerLogout: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 18,
    paddingLeft: 2,
    borderTopWidth: 1,
    borderTopColor: '#EAF0FA',
    position: 'absolute',
    bottom: 13,
    left: 18,
    right: 18
  },
  headerTextBlock: { marginTop: 10, marginBottom: 12, paddingHorizontal: 16 },
  title: { fontSize: 28, fontWeight: 'bold' },
  subtitle: { fontSize: 20, color: '#7BA7D7', fontWeight: '500' },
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
  sectionBlock: { marginBottom: 12 },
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
});

export default PocetnaStrana;
