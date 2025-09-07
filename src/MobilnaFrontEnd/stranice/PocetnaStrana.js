// stranice/PocetnaStrana.js
import React, { useState, useEffect, useRef, useCallback, memo } from 'react';
import {
  View, Text, StyleSheet, Image, TouchableOpacity, Dimensions,
  BackHandler, Alert, AppState, FlatList, ScrollView, ActivityIndicator
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/Ionicons';
import KarticaPocetna from '../komponente/KarticaPocetna';
import { API_URL } from '../config';
import SafeAreaWrapper from '../komponente/SafeAreaWrapper';

import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  Easing,
  useDerivedValue,
  runOnJS
} from 'react-native-reanimated';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';

/** — Glavne kategorije za “chips” (samo za navigaciju) — */
const KATEGORIJE = [
  'Muzika',
  'Sport i rekreacija',
  'Edukacija i karijera',
  'Umetnost i kultura',
  'Zabava i noćni život',
];

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const CARD_WIDTH = 260;
const DRAWER_WIDTH = Math.round(SCREEN_WIDTH * 0.8);

/* ---------------- Helperi ---------------- */
const toStr = (x) => (x == null ? '' : String(x));
const getId = (d) => toStr(d?.id ?? d?.Id ?? d?._id ?? d?.ID ?? d?.dogadjajId ?? d?.DogadjajId);

const safeJson = async (res) => {
  if (res.status === 204 || res.status === 404) return null;
  const text = await res.text().catch(() => '');
  if (!text) return null;
  try { return JSON.parse(text); } catch { return null; }
};
const formatDateSlash = (value) => {
  if (!value) return '';
  const d = new Date(value);
  if (isNaN(d)) return '';
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yyyy = d.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
};
const formatDateRange = (sesije) => {
  const arr = Array.isArray(sesije) ? sesije : [];
  if (!arr.length) return 'Datum nije poznat';

  const pick = (s) => s?.datumPocetka || s?.datum;

  if (arr.length === 1) return formatDateSlash(pick(arr[0]));

  const sorted = arr.slice().sort((a, b) => {
    const da = new Date(pick(a)).getTime();
    const db = new Date(pick(b)).getTime();
    return da - db;
  });

  const first = formatDateSlash(pick(sorted[0]));
  const last  = formatDateSlash(pick(sorted[sorted.length - 1]));
  return `${first} - ${last}`;
};
const formatMinCena = (min) => (min > 0 ? `${min} RSD` : 'Besplatno');

/* -------- Collapsible helper (za padajući podmeni u draweru) -------- */
const Collapsible = ({ expanded, children, containerStyle }) => {
  const [measured, setMeasured] = useState(0);
  const h = useSharedValue(0);

  useEffect(() => {
    h.value = expanded
      ? withSpring(measured, { mass: 0.5, damping: 24, stiffness: 250, overshootClamping: true })
      : withTiming(0, { duration: 180, easing: Easing.out(Easing.cubic) });
  }, [expanded, measured]);

  const a = useAnimatedStyle(() => ({
    height: h.value,
    opacity: measured === 0 ? 0 : h.value / measured,
    overflow: 'hidden'
  }));

  return (
    <>
      <Animated.View style={[a, containerStyle]}>
        <View pointerEvents={expanded ? 'auto' : 'none'}>{children}</View>
      </Animated.View>

      {/* merimo visinu “u senci” */}
      <View
        style={{ position: 'absolute', left: -9999, top: -9999, opacity: 0 }}
        pointerEvents="none"
        onLayout={(e) => setMeasured(e.nativeEvent.layout.height || 0)}
      >
        {children}
      </View>
    </>
  );
};

/* ---------- Drawer (otvara se samo na hamburger) ---------- */
const DrawerHeader = memo(function DrawerHeader({
  uri, username, pratiociCount = 0, pracenjaCount = 0, onPressPratioci, onPressPratim,
}) {
  return (
    <View style={styles.drawerProfileBlock}>
      <Image source={{ uri }} style={styles.drawerProfileImg} resizeMode="cover" />
      <Text style={styles.drawerProfileUsername}>{username || 'Korisnik'}</Text>

      <View style={styles.followRow}>
        <TouchableOpacity style={styles.followCol} onPress={onPressPratioci} activeOpacity={0.8}>
          <Text style={styles.followCount}>{pratiociCount}</Text>
          <Text style={styles.followLabel}>Pratioci</Text>
        </TouchableOpacity>

        <View style={styles.followDivider} />

        <TouchableOpacity style={styles.followCol} onPress={onPressPratim} activeOpacity={0.8}>
          <Text style={styles.followCount}>{pracenjaCount}</Text>
          <Text style={styles.followLabel}>Prati</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
});

const DrawerView = memo(function DrawerView({
  insetsTop, screenHeight, drawerX, closeDrawer, profilInfo, navigation, isOpenUI,
  profilExpanded, onToggleProfil
}) {
  const panClose = Gesture.Pan()
    .activeOffsetX([-20, 20])
    .failOffsetY([-15, 15])
    .onUpdate((e) => {
      const width = DRAWER_WIDTH;
      const next = Math.min(width, Math.max(0, e.translationX));
      drawerX.value = next;
    })
    .onEnd((e) => {
      const width = DRAWER_WIDTH;
      const shouldClose = e.velocityX > 300 || drawerX.value > width * 0.35;
      if (shouldClose) {
        drawerX.value = withTiming(width, { duration: 220, easing: Easing.out(Easing.cubic) }, (f) => {
          if (f) runOnJS(closeDrawer)();
        });
      } else {
        drawerX.value = withTiming(0, { duration: 220, easing: Easing.out(Easing.cubic) });
      }
    });

  const drawerStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: drawerX.value }],
  }));

  return (
    <GestureDetector gesture={panClose}>
      <Animated.View
        pointerEvents={isOpenUI ? 'auto' : 'none'}
        style={[styles.drawer, drawerStyle, { top: insetsTop, height: screenHeight - insetsTop }]}
      >
        <View style={styles.drawerContent}>
          <TouchableOpacity style={styles.closeDrawerBtn} onPress={closeDrawer} activeOpacity={0.8}>
            <Icon name="chevron-back-outline" size={32} color="#4A628A" />
          </TouchableOpacity>

          <DrawerHeader
            uri={profilInfo?.slika || `https://ui-avatars.com/api/?name=Profil`}
            username={profilInfo?.username}
            pratiociCount={profilInfo?.pratiociCount || 0}
            pracenjaCount={profilInfo?.pracenjaCount || 0}
            onPressPratioci={() => { closeDrawer(); navigation.navigate('Pracenja', { defaultTab: 'Pratioci' }); }}
            onPressPratim={() => { closeDrawer(); navigation.navigate('Pracenja', { defaultTab: 'Pratim' }); }}
          />

          <View style={styles.drawerMainLinks}>
            {/* PROFIL – padajući podmeni */}
            <TouchableOpacity style={styles.drawerItem} onPress={onToggleProfil} activeOpacity={0.7}>
              <Icon name="person-circle-outline" size={26} color="#4A628A" style={{ marginRight: 9 }} />
              <Text style={styles.drawerItemText}>Profil</Text>
              <Icon
                name={profilExpanded ? "chevron-down-outline" : "chevron-forward-outline"}
                size={19}
                color="#4A628A"
                style={{ marginLeft: 9 }}
              />
            </TouchableOpacity>

            <Collapsible expanded={profilExpanded} containerStyle={styles.profilSubMenuAnimated}>
              <TouchableOpacity style={styles.drawerSubItem} onPress={() => { closeDrawer(); navigation.navigate('Profil'); }}>
                <Icon name="person-outline" size={20} color="#7BA7D7" style={{ marginRight: 7 }} />
                <Text style={styles.drawerSubItemText}>Profil</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.drawerSubItem} onPress={() => { closeDrawer(); navigation.navigate('OmiljeniDogadjaji'); }}>
                <Icon name="star-outline" size={20} color="#FFD93A" style={{ marginRight: 7 }} />
                <Text style={styles.drawerSubItemText}>Omiljeni događaji</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.drawerSubItem} onPress={() => { closeDrawer(); navigation.navigate('Interesovanja'); }}>
                <Icon name="bookmark-outline" size={20} color="#72D9C7" style={{ marginRight: 7 }} />
                <Text style={styles.drawerSubItemText}>Interesovanja</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.drawerSubItem} onPress={() => { closeDrawer(); navigation.navigate('Novcanik'); }}>
                <Icon name="wallet-outline" size={20} color="#7BA7D7" style={{ marginRight: 7 }} />
                <Text style={styles.drawerSubItemText}>Novčanik</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.drawerSubItem} onPress={() => { closeDrawer(); navigation.navigate('KarteMobilna'); }}>
                <Icon name="ticket-outline" size={20} color="#7BA7D7" style={{ marginRight: 7 }} />
                <Text style={styles.drawerSubItemText}>Moje karte</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.drawerSubItem} onPress={() => { closeDrawer(); navigation.navigate('MojiResursi'); }}>
                <Icon name="albums-outline" size={20} color="#7BA7D7" style={{ marginRight: 7 }} />
                <Text style={styles.drawerSubItemText}>Moji resursi</Text>
              </TouchableOpacity>
            </Collapsible>

            {/* Ostalo */}
            <TouchableOpacity style={styles.drawerItem} onPress={() => { closeDrawer(); navigation.navigate('Notifikacije'); }}>
              <Icon name="notifications-outline" size={24} color="#4A628A" style={{ marginRight: 11 }} />
              <Text style={styles.drawerItemText}>Notifikacije</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.drawerItem} onPress={() => { closeDrawer(); navigation.navigate('Kalendar'); }}>
              <Icon name="calendar-outline" size={24} color="#4A628A" style={{ marginRight: 11 }} />
              <Text style={styles.drawerItemText}>Kalendar</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={styles.drawerLogout}
            onPress={async () => {
              closeDrawer();
              await AsyncStorage.removeItem('jwt_token');
              navigation.reset({ index: 0, routes: [{ name: 'PocetniEkran' }] });
            }}
          >
            <Icon name="log-out-outline" size={25} color="#E95A5A" style={{ marginRight: 12 }} />
            <Text style={[styles.drawerItemText, { color: '#E95A5A' }]}>Izloguj se</Text>
          </TouchableOpacity>
        </View>
      </Animated.View>
    </GestureDetector>
  );
});

/* ---------------- Glavna komponenta ---------------- */
const PocetnaStrana = ({ navigation, isLoggedIn }) => {
  const insets = useSafeAreaInsets();

  /** iOS swipe-back off (da se ne sudara sa drawerom) */
  useEffect(() => {
    navigation.setOptions({ gestureEnabled: false });
  }, [navigation]);

  /** Drawer */
  const drawerX = useSharedValue(DRAWER_WIDTH);
  const [isOpenUI, setIsOpenUI] = useState(false);
  const progress = useDerivedValue(() => 1 - drawerX.value / DRAWER_WIDTH);

  const [profilExpanded, setProfilExpanded] = useState(false);
  const toggleLockRef = useRef(false);
  const onToggleProfil = useCallback(() => {
    if (toggleLockRef.current) return;
    toggleLockRef.current = true;
    setProfilExpanded(p => !p);
    setTimeout(() => { toggleLockRef.current = false; }, 220);
  }, []);

  const openDrawer = useCallback(() => {
    setIsOpenUI(true);
    refetchProfilInfo(); // osveži info kad se otvara
    drawerX.value = withSpring(0, { mass: 0.7, damping: 22, stiffness: 230 });
  }, [drawerX]); // refetchProfilInfo je definisan niže (hoisting nije problem)

  const afterClose = useCallback(() => {
    setIsOpenUI(false);
    setProfilExpanded(false);
  }, []);

  const closeDrawer = useCallback(() => {
    drawerX.value = withTiming(
      DRAWER_WIDTH,
      { duration: 220, easing: Easing.out(Easing.cubic) },
      (finished) => { if (finished) runOnJS(afterClose)(); }
    );
  }, [drawerX, afterClose]);

  // BACK: zatvori drawer ili izađi
  useFocusEffect(
    useCallback(() => {
      const onBack = () => {
        if (isOpenUI) { closeDrawer(); return true; }
        BackHandler.exitApp();
        return true;
      };
      const sub = BackHandler.addEventListener('hardwareBackPress', onBack);
      return () => sub.remove();
    }, [isOpenUI, closeDrawer])
  );

  /** Profil (slika, username, broj pratilaca/prati) */
  const [profilInfo, setProfilInfo] = useState(null);
  const refetchProfilInfo = useCallback(async () => {
    try {
      const token = await AsyncStorage.getItem('jwt_token');
      if (!token) return;
      const r = await fetch(`${API_URL}/api/DajKorisnika`, { headers: { Authorization: `Bearer ${token}` } });
      const data = await safeJson(r);
      const p = Array.isArray(data) ? data[0] : data;
      if (!p) return;
      setProfilInfo({
        slika: p.slikaBase64
          ? `data:image/jpeg;base64,${p.slikaBase64}`
          : `https://ui-avatars.com/api/?name=${encodeURIComponent((p.ime || '') + ' ' + (p.prezime || ''))}`,
        username: p.username || `${p.ime || ''} ${p.prezime || ''}`.trim(),
        pratiociCount: (p.Pratioci || p.pratioci || []).length || 0,
        pracenjaCount: (p.Pracenja || p.pracenja || []).length || 0,
      });
    } catch {}
  }, []);
  useEffect(() => { refetchProfilInfo(); }, [refetchProfilInfo]);
  useFocusEffect(useCallback(() => { if (isLoggedIn) refetchProfilInfo(); }, [isLoggedIn, refetchProfilInfo]));
  useEffect(() => {
    const sub = AppState.addEventListener('change', (s) => { if (s === 'active') refetchProfilInfo(); });
    return () => sub.remove();
  }, [refetchProfilInfo]);

  /** Home sekcije (jedan API) + omiljeni set */
  const [loading, setLoading] = useState(true);
  const [sections, setSections] = useState([]);     // [{ title, kategorija, events: [...] }]
  const [favSet, setFavSet] = useState(new Set());  // string ID-jevi
  const favBusyRef = useRef(new Set());

  const loadHome = useCallback(async () => {
    try {
      setLoading(true);
      const token = await AsyncStorage.getItem('jwt_token');
      const r = await fetch(`${API_URL}/api/home/sections`, {
        headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) }
      });
      const data = await safeJson(r);
      const secs = Array.isArray(data?.sections) ? data.sections : [];
      setSections(secs);

      const s = new Set();
      secs.forEach(sec => (sec.events || []).forEach(ev => { if (ev.omiljen) s.add(toStr(ev.id)); }));
      setFavSet(s);
    } catch (e) {
      Alert.alert('Greška', 'Neuspešno učitavanje početne.');
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => { loadHome(); }, [loadHome]);
  useFocusEffect(useCallback(() => { if (isLoggedIn) loadHome(); }, [isLoggedIn, loadHome]));

  /** Toggle omiljeni (optimistički) */
  const toggleFav = useCallback(async (id, newState) => {
    const sid = toStr(id);
    if (!sid) return;
    if (favBusyRef.current.has(sid)) return;
    favBusyRef.current.add(sid);

    // optimistički update
    setFavSet(prev => {
      const n = new Set(prev);
      if (newState) n.add(sid); else n.delete(sid);
      return n;
    });

    try {
      const token = await AsyncStorage.getItem('jwt_token');
      if (!token) throw new Error('Niste prijavljeni.');
      if (newState) {
        const r = await fetch(`${API_URL}/api/OmiljeniDogadjaji/Dodaj?dogadjajId=${encodeURIComponent(sid)}`, {
          method: 'POST', headers: { Authorization: `Bearer ${token}` }
        });
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
      } else {
        const r = await fetch(`${API_URL}/api/OmiljeniDogadjaji/UkloniOmiljeni?dogadjajId=${encodeURIComponent(sid)}`, {
          method: 'DELETE', headers: { Authorization: `Bearer ${token}` }
        });
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
      }
    } catch (e) {
      // vrati nazad
      setFavSet(prev => {
        const n = new Set(prev);
        if (newState) n.delete(sid); else n.add(sid);
        return n;
      });
      Alert.alert('Greška', e?.message || 'Nije uspelo menjanje omiljenih.');
    } finally {
      favBusyRef.current.delete(sid);
    }
  }, []);

  const overlayStyle = useAnimatedStyle(() => ({ opacity: progress.value * 0.25 }));

  return (
    <SafeAreaWrapper style={styles.safe}>
      {/* HEADER */}
      <View style={styles.headerRow}>
        <Image source={require('../assets/logo.png')} style={styles.logo} resizeMode="contain" />
        <View style={styles.headerIcons}>
          <TouchableOpacity style={styles.iconBtn} onPress={() => navigation.navigate('Pretraga')} activeOpacity={0.8}>
            <Icon name="search-outline" size={28} color="#4A628A" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.iconBtn} onPress={openDrawer} activeOpacity={0.8}>
            <Icon name="reorder-three-outline" size={35} color="#4A628A" />
          </TouchableOpacity>
        </View>
      </View>

      {/* GLAVNI SADRŽAJ */}
      <ScrollView style={styles.container} keyboardShouldPersistTaps="handled">
        <View style={styles.mainHeaderBlock}>
          <Text style={styles.title}>Pronađi događaje</Text>
          <Text style={styles.subtitle}>Istraži sve što se dešava!</Text>
        </View>

        <TouchableOpacity style={styles.bigMainBtn} onPress={() => navigation.navigate('SviDogadjaji')}>
          <Text style={styles.bigMainBtnText}>Vidi sve događaje</Text>
        </TouchableOpacity>

        {/* CHIPS: glavne kategorije */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoriesRow}>
          {KATEGORIJE.map((glavna, idx) => (
            <TouchableOpacity
              key={glavna}
              style={[styles.categoryBtn, { backgroundColor: idx % 2 === 0 ? '#EDEBFF' : '#E7FCEB' }]}
              onPress={() => navigation.navigate('SviDogadjaji', { kategorija: glavna })}
              activeOpacity={0.85}
            >
              <Text style={styles.categoryBtnText}>{glavna}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Sekcije sa servera */}
        {loading ? (
          <View style={{ paddingVertical: 28 }}>
            <ActivityIndicator />
          </View>
        ) : (
          sections.map((sec) => {
            const lista = Array.isArray(sec.events) ? sec.events : [];
            if (!lista.length) return null;

            return (
              <View key={sec.kategorija || sec.title} style={styles.sectionBlock}>
                <View style={styles.section}>
                  <Text style={styles.sectionTitle}>{sec.title || `Istraži ${sec.kategorija}`}</Text>
                  <TouchableOpacity
                    onPress={() => navigation.navigate('SviDogadjaji', { kategorija: sec.kategorija })}
                  >
                    <Text style={styles.link}>Vidi sve</Text>
                  </TouchableOpacity>
                </View>

                <FlatList
                  horizontal
                  data={lista}
                  keyExtractor={(item, i) => getId(item) || `${sec.kategorija || sec.title || 'sec'}-${i}`}
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={{ paddingLeft: 10, paddingRight: 18, alignItems: 'center' }}
                  initialNumToRender={6}
                  windowSize={5}
                  maxToRenderPerBatch={8}
                  // VAŽNO: bez removeClippedSubviews (seče vrh dok se učitava)
                  renderItem={({ item }) => {
                    const dogId = getId(item);
                    return (
                      <View style={{ width: CARD_WIDTH, marginRight: 14 }}>
                        <KarticaPocetna
                          backgroundImage={item.coverUrl ? { uri: item.coverUrl } : require('../assets/default.png')}
                          title={item.naziv}
                          location={item.lokacija}
                          dateRange={formatDateRange(item.sesije)}
                          price={formatMinCena(item.minCena ?? 0)}
                          onPress={() => navigation.navigate('StranicaDogadjaj', { id: dogId })}
                          dogadjajId={dogId}
                          omiljen={favSet.has(dogId)}
                          onToggleOmiljeni={(id, novi) => toggleFav(id, novi)}
                        />
                      </View>
                    );
                  }}
                />
              </View>
            );
          })
        )}
      </ScrollView>

      {/* OVERLAY + DRAWER */}
      {isOpenUI && (
        <>
          <Animated.View
            pointerEvents={isOpenUI ? 'auto' : 'none'}
            style={[styles.menuOverlay, overlayStyle]}
          >
            <TouchableOpacity style={{ flex: 1 }} activeOpacity={1} onPress={closeDrawer} />
          </Animated.View>
          <DrawerView
            insetsTop={insets.top}
            screenHeight={SCREEN_HEIGHT}
            drawerX={drawerX}
            closeDrawer={closeDrawer}
            profilInfo={profilInfo}
            navigation={navigation}
            isOpenUI={isOpenUI}
            profilExpanded={profilExpanded}
            onToggleProfil={onToggleProfil}
          />
        </>
      )}
    </SafeAreaWrapper>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F8FAFF' },
  container: { backgroundColor: '#F8FAFF', flex: 1 },

  // HEADER
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 2,
    paddingHorizontal: 16,
    backgroundColor: '#F8FAFF'
  },
  logo: { width: 60, height: 60, resizeMode: 'contain' },
  headerIcons: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  iconBtn: { marginLeft: 8, padding: 3, borderRadius: 10 },

  // HERO
  mainHeaderBlock: { marginTop: 12, marginBottom: 12, paddingHorizontal: 16, alignItems: 'center' },
  title: { fontSize: 29, fontWeight: 'bold', textAlign: 'center', color: '#1C2B46' },
  subtitle: { fontSize: 20, color: '#7BA7D7', fontWeight: '500', marginTop: 2, textAlign: 'center' },
  bigMainBtn: {
    marginHorizontal: 20, backgroundColor: '#4A628A', paddingVertical: 13,
    borderRadius: 12, alignItems: 'center', marginBottom: 11, marginTop: 7
  },
  bigMainBtnText: { color: '#fff', fontWeight: '700', fontSize: 17 },

  categoriesRow: { flexGrow: 0, marginBottom: 8, marginTop: 4, marginLeft: 8 },
  categoryBtn: {
    paddingVertical: 11, paddingHorizontal: 22, borderRadius: 10,
    marginRight: 11, marginBottom: 6, borderWidth: 0, elevation: 2
  },
  categoryBtnText: { color: '#445', fontWeight: '600', fontSize: 16 },

  // SEKCIJE
  sectionBlock: { marginBottom: 12 },
  section: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    marginVertical: 12, marginHorizontal: 16
  },
  sectionTitle: { fontSize: 19, fontWeight: 'bold', color: '#1C2B46' },
  link: { color: '#6EA8DA', fontWeight: '600', fontSize: 14, marginLeft: 8 },

  // OVERLAY
  menuOverlay: {
    position: 'absolute', left: 0, right: 0, top: 0, bottom: 0,
    backgroundColor: '#000', zIndex: 20
  },

  // DRAWER
  drawer: {
    width: DRAWER_WIDTH, backgroundColor: '#fff',
    borderTopLeftRadius: 22, borderBottomLeftRadius: 36,
    elevation: 22, shadowColor: '#22283C', shadowOpacity: 0.12,
    shadowRadius: 33, shadowOffset: { width: -3, height: 7 },
    position: 'absolute', right: 0, zIndex: 25, overflow: 'hidden',
  },
  drawerContent: { flex: 1, paddingTop: 18, paddingHorizontal: 18, paddingBottom: 30 },
  closeDrawerBtn: { alignSelf: 'flex-start', marginBottom: 8, padding: 3 },

  drawerProfileBlock: { alignItems: 'center', marginBottom: 10, marginTop: 4 },
  drawerProfileImg: {
    width: 100, height: 100, borderRadius: 33, backgroundColor: '#f7f7fc',
    marginBottom: 6, borderWidth: 1, borderColor: '#e4e9f7'
  },
  drawerProfileUsername: { color: '#243556', fontWeight: '700', fontSize: 22, marginBottom: 10 },

  // Followers row
  followRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F6F9FF',
    borderRadius: 10,
    paddingVertical: 8,
    paddingHorizontal: 14,
    marginBottom: 8,
  },
  followCol: { alignItems: 'center', flex: 1 },
  followCount: { fontSize: 18, fontWeight: '800', color: '#1C2B46' },
  followLabel: { fontSize: 12, color: '#6C7A99', marginTop: 2 },
  followDivider: { width: 1, height: 22, backgroundColor: '#E3E8F5', marginHorizontal: 12 },

  drawerMainLinks: { marginTop: 3, marginBottom: 16 },
  drawerItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 15 },
  drawerItemText: { color: '#21345A', fontSize: 18, fontWeight: '600', flex: 1 },

  // Collapsible podmeni u draweru
  profilSubMenuAnimated: {
    marginLeft: 37,
    borderLeftWidth: 1.1,
    borderLeftColor: '#EAF0FA',
  },
  drawerSubItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, paddingLeft: 8 },
  drawerSubItemText: { color: '#4A628A', fontSize: 16, fontWeight: '500' },

  drawerLogout: {
    flexDirection: 'row', alignItems: 'center', paddingVertical: 18, paddingLeft: 2,
    borderTopWidth: 1, borderTopColor: '#EAF0FA', marginTop: 'auto'
  },
});

export default PocetnaStrana;
