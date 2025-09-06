// stranice/PocetnaStrana.js
import React, { useState, useEffect, useRef, useCallback, memo } from 'react';
import {
  View, Text, ScrollView, StyleSheet, Image,
  TouchableOpacity, SafeAreaView, Dimensions, BackHandler, Alert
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

/** --- 5 glavnih kategorija i njihovi tagovi (potkategorije) --- */
const KATEGORIJE_MAP = {
  'Muzika': ['Koncerti', 'Festivali', 'Klubovi', 'Klasika'],
  'Sport i rekreacija': ['Utakmice', 'Turniri', 'Trke', 'Planinarenje'],
  'Edukacija i karijera': ['Konferencije', 'Radionice', 'Seminari', 'Umrežavanje'],
  'Umetnost i kultura': ['Pozorište', 'Izložbe', 'Film', 'Balet'],
  'Zabava i noćni život': ['Žurke', 'Kvizovi', 'Karaoke', 'Standup'],
};
const GLAVNE_KATEGORIJE = Object.keys(KATEGORIJE_MAP);
const SVI_TAGOVI = Object.values(KATEGORIJE_MAP).flat();
const TAG_TO_CAT = SVI_TAGOVI.reduce((acc, t) => {
  const k = GLAVNE_KATEGORIJE.find(kat => KATEGORIJE_MAP[kat].includes(t));
  if (k) acc[t] = k;
  return acc;
}, {});

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const CARD_WIDTH = 260;
const DRAWER_WIDTH = Math.round(SCREEN_WIDTH * 0.8);
const EDGE_SIZE = 24;

/* ---------------- Helperi ---------------- */

// robustno vadi ID i pretvara u string
const getId = (d) => {
  const raw = d?.id ?? d?.Id ?? d?._id ?? d?.ID ?? d?.dogadjajId ?? d?.DogadjajId;
  return raw != null ? String(raw) : '';
};

// bezbedan JSON: 204/404/prazno → []
const safeJson = async (res) => {
  if (res.status === 204 || res.status === 404) return [];
  const text = await res.text().catch(() => '');
  if (!text) return [];
  try {
    return JSON.parse(text);
  } catch {
    return [];
  }
};

/** ✅ robustno izvlači sliku (URL, base64, Mongo $binary, različiti key-evi) */
const getImgSource = (d) => {
  const fallback = require('../assets/default.png');

  const slike = d?.slike ?? d?.Slike ?? d?.images ?? d?.Images;
  const single = d?.slika ?? d?.Slika ?? d?.cover ?? d?.Cover;

  const first = Array.isArray(slike) ? slike[0] : single;
  if (!first) return fallback;

  if (first?.$binary?.base64) {
    return { uri: `data:image/jpeg;base64,${first.$binary.base64}` };
  }
  if (first?.base64)  return { uri: `data:image/jpeg;base64,${first.base64}` };
  if (first?.data)    return { uri: `data:image/jpeg;base64,${first.data}` };

  if (typeof first === 'string') {
    const s = first.trim();
    if (/^https?:\/\//i.test(s)) return { uri: s };
    if (/^data:image\//i.test(s)) return { uri: s };
    const cleaned = s.replace(/\s/g, '');
    return { uri: `data:image/jpeg;base64,${cleaned}` };
  }
  return fallback;
};

/** Collapsible bez bounce-a pri zatvaranju (bez glitcheva) */
const Collapsible = ({ expanded, children, containerStyle }) => {
  const [measuredHeight, setMeasuredHeight] = useState(0);
  const animH = useSharedValue(0);

  useEffect(() => {
    if (expanded) {
      animH.value = withSpring(measuredHeight, {
        mass: 0.5, damping: 24, stiffness: 250, overshootClamping: true
      });
    } else {
      animH.value = withTiming(0, { duration: 180, easing: Easing.out(Easing.cubic) });
    }
  }, [expanded, measuredHeight, animH]);

  const aStyle = useAnimatedStyle(() => ({
    height: animH.value,
    opacity: measuredHeight === 0 ? 0 : animH.value / measuredHeight,
    overflow: 'hidden'
  }));

  return (
    <>
      <Animated.View style={[aStyle, containerStyle]}>
        <View pointerEvents={expanded ? 'auto' : 'none'}>
          {children}
        </View>
      </Animated.View>
      <View
        style={{ position: 'absolute', left: -10000, top: -10000, opacity: 0 }}
        pointerEvents="none"
        onLayout={(e) => {
          const h = e.nativeEvent.layout.height || 0;
          if (h !== measuredHeight) setMeasuredHeight(h);
        }}
      >
        {children}
      </View>
    </>
  );
};

// Header u draweru — memo protiv repaint-a slike
const DrawerHeader = memo(function DrawerHeader({
  uri,
  username,
  pratiociCount = 0,
  pracenjaCount = 0,
  onPressPratioci,
  onPressPratim,
}) {
  return (
    <View
      style={styles.drawerProfileBlock}
      renderToHardwareTextureAndroid
      shouldRasterizeIOS
      collapsable={false}
    >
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

/** Drawer kao poseban memoizovani blok (bez remount flicker-a) */
const DrawerView = memo(function DrawerView({
  insetsTop,
  screenHeight,
  drawerX,
  profilExpanded,
  onToggleProfil,
  profilInfo,
  closeDrawer,
  navigation,
  setIsLoggedIn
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
        style={[
          styles.drawer,
          drawerStyle,
          { top: insetsTop, height: screenHeight - insetsTop }
        ]}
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
            onPressPratioci={() => {
              closeDrawer();
              navigation.navigate('Pracenja', { defaultTab: 'Pratioci' });
            }}
            onPressPratim={() => {
              closeDrawer();
              navigation.navigate('Pracenja', { defaultTab: 'Pratim' });
            }}
          />

          <View style={styles.drawerMainLinks}>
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

              {/* ✅ NOVO: Moji resursi */}
              <TouchableOpacity style={styles.drawerSubItem} onPress={() => { closeDrawer(); navigation.navigate('MojiResursi'); }}>
                <Icon name="albums-outline" size={20} color="#7BA7D7" style={{ marginRight: 7 }} />
                <Text style={styles.drawerSubItemText}>Moji resursi</Text>
              </TouchableOpacity>
            </Collapsible>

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

const PocetnaStrana = ({ navigation, isLoggedIn, setIsLoggedIn }) => {
  const insets = useSafeAreaInsets();

  const [profilExpanded, setProfilExpanded] = useState(false);
  const [profilInfo, setProfilInfo] = useState(null);
  const [omiljeniDogadjaji, setOmiljeniDogadjaji] = useState([]); // niz STRING ID-jeva
  const favBusyRef = useRef(new Set()); // zaštita od duplih klikova
  const [isOpenUI, setIsOpenUI] = useState(false);

  // sekcije: do 3 kategorije + podaci po njima
  const [odabraneKategorije, setOdabraneKategorije] = useState([]);
  const [katData, setKatData] = useState({});

  /** 🔒 Isključi iOS "swipe back" (interaktivni pop) na ovoj stranici */
  useEffect(() => {
    navigation.setOptions({ gestureEnabled: false });
  }, [navigation]);

  // debounce profil toggle
  const toggleLockRef = useRef(false);
  const onToggleProfil = useCallback(() => {
    if (toggleLockRef.current) return;
    toggleLockRef.current = true;
    setProfilExpanded(p => !p);
    setTimeout(() => { toggleLockRef.current = false; }, 220);
  }, []);

  // Drawer anim
  const drawerX = useSharedValue(DRAWER_WIDTH);
  const progress = useDerivedValue(() => 1 - drawerX.value / DRAWER_WIDTH);

  const openDrawer = useCallback(() => {
    setIsOpenUI(true);
    drawerX.value = withSpring(0, { mass: 0.7, damping: 22, stiffness: 230 });
  }, [drawerX]);

  const afterClose = useCallback(() => {
    setProfilExpanded(false);
    setIsOpenUI(false);
  }, []);

  const closeDrawer = useCallback(() => {
    drawerX.value = withTiming(
      DRAWER_WIDTH,
      { duration: 220, easing: Easing.out(Easing.cubic) },
      (finished) => { if (finished) runOnJS(afterClose)(); }
    );
  }, [drawerX, afterClose]);

  // BACK zatvara drawer
  useFocusEffect(
    useCallback(() => {
      const onBack= () =>{
        if(isOpenUI){
          closeDrawer();
          return true;
        }
        BackHandler.exitApp();
        return true;
      };
      const sub=BackHandler.addEventListener('hardwareBackPress', onBack);
      return () => sub.remove();
    }, [isOpenUI, closeDrawer])
  );
  /** ✅ Refetch profila — koristi se i inicijalno i na focus */
  const refetchProfilInfo = useCallback(async () => {
    try {
      const token = await AsyncStorage.getItem('jwt_token');
      if (!token) return;
      const res = await fetch(`${API_URL}/api/DajKorisnika`, { headers: { Authorization: `Bearer ${token}` } });
      if (!res.ok) return;
      const data = await safeJson(res);
      const p = Array.isArray(data) ? data[0] : data;

      if (!p) return;

      const slika = p.slikaBase64
        ? `data:image/jpeg;base64,${p.slikaBase64}`
        : `https://ui-avatars.com/api/?name=${encodeURIComponent((p.ime || '') + ' ' + (p.prezime || ''))}`;

      const pratiociArr = Array.isArray(p.Pratioci) ? p.Pratioci
        : Array.isArray(p.pratioci) ? p.pratioci : [];
      const pracenjaArr = Array.isArray(p.Pracenja) ? p.Pracenja
        : Array.isArray(p.pracenja) ? p.pracenja : [];

      setProfilInfo({
        slika,
        username: p.username || `${p.ime || ''} ${p.prezime || ''}`.trim(),
        pratiociCount: (pratiociArr || []).length,
        pracenjaCount: (pracenjaArr || []).length,
      });
    } catch {}
  }, []);

  // Inicijalno
  useEffect(() => {
    refetchProfilInfo();
  }, [refetchProfilInfo]);

  // ✅ Na svaki povratak na ovu stranicu — refetch (vidi promene slike/username-a odmah)
  useFocusEffect(
    useCallback(() => {
      if (isLoggedIn) refetchProfilInfo();
    }, [isLoggedIn, refetchProfilInfo])
  );

  // Omiljeni (na fokus) — normalizacija na STRING ID-jeve
  useFocusEffect(
    useCallback(() => {
      const fetchOmiljene = async () => {
        try {
          const token = await AsyncStorage.getItem('jwt_token');
          if (!token) return;
          const res = await fetch(`${API_URL}/api/OmiljeniDogadjaji/VratiOmiljene`, {
            headers: { Authorization: `Bearer ${token}` }
          });
          const data = await safeJson(res);

          let ids = [];
          if (Array.isArray(data)) {
            if (data.length > 0 && (typeof data[0] === 'string' || typeof data[0] === 'number')) {
              ids = data.map(x => String(x));
            } else {
              ids = data.map(it => String(getId(it))).filter(Boolean);
            }
          }
          setOmiljeniDogadjaji(ids);
        } catch {}
      };
      if (isLoggedIn) fetchOmiljene();
    }, [isLoggedIn])
  );

  // Toggle omiljeni — koristi uvek STRING ID i štiti od duplih klikova
  const handleToggleOmiljeni = async (dogadjajId, noviStatus) => {
    const id = String(dogadjajId || '');
    if (!id) return;

    if (favBusyRef.current.has(id)) return;
    favBusyRef.current.add(id);

    try {
      const token = await AsyncStorage.getItem('jwt_token');
      if (!token) {
        Alert.alert('Prijava', 'Morate biti prijavljeni da biste koristili omiljene.');
        return;
      }

      if (noviStatus) {
        const res = await fetch(`${API_URL}/api/OmiljeniDogadjaji/Dodaj?dogadjajId=${encodeURIComponent(id)}`, {
          method: "POST", headers: { Authorization: `Bearer ${token}` }
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        setOmiljeniDogadjaji(prev =>
          prev.includes(id) ? prev : [...prev, id]
        );
      } else {
        const res = await fetch(`${API_URL}/api/OmiljeniDogadjaji/UkloniOmiljeni?dogadjajId=${encodeURIComponent(id)}`, {
          method: "DELETE", headers: { Authorization: `Bearer ${token}` }
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        setOmiljeniDogadjaji(prev => prev.filter(x => x !== id));
      }
    } catch (e) {
      Alert.alert('Greška', e?.message || 'Nije uspelo menjanje omiljenih.');
    } finally {
      favBusyRef.current.delete(id);
    }
  };

  /** --- Helpers za prikaz --- */
  const hasUpcoming = (sesije) => {
    if (!sesije || !sesije.length) return true; // ako nema podataka, ne sakrivaj
    const now = Date.now();
    return sesije.some(s => {
      const start = new Date(s.datumPocetka || s.datum || 0).getTime();
      return start >= (now - 24*60*60*1000); // mala tolerancija
    });
  };
  const formatDateRange = (sesije) => {
    if (!sesije || sesije.length === 0) return 'Datum nije poznat';
    if (sesije.length === 1) return new Date(sesije[0].datumPocetka || sesije[0].datum).toLocaleDateString('sr-RS');
    const sorted = sesije.slice().sort((a, b) => new Date(a.datumPocetka || a.datum) - new Date(b.datumPocetka || b.datum));
    return `${new Date(sorted[0].datumPocetka || sorted[0].datum).toLocaleDateString('sr-RS')} - ${new Date(sorted[sorted.length - 1].datumPocetka || sorted[sorted.length - 1].datum).toLocaleDateString('sr-RS')}`;
  };
  const formatMinCena = (karte) => {
    if (karte && karte.length) {
      const min = Math.min(...karte.map(k => parseInt(k.cena) || 0));
      return min > 0 ? `${min} RSD` : 'Besplatno';
    }
    return 'Besplatno';
  };

  /** --- Dohvat događaja po kategoriji --- */
  const fetchByCategory = useCallback(async (kategorija) => {
    try {
      const token = await AsyncStorage.getItem('jwt_token');
      const tagovi = KATEGORIJE_MAP[kategorija] || [];
      const body = {
        naziv: "",
        cenaDogadjaja: null,
        lokacija: "",
        datumOd: null,
        datumDo: null,
        interesovanja: [kategorija, ...tagovi],
        strana: 1,
        velicinaStrane: 12,
      };
      const res = await fetch(`${API_URL}/api/SaljiDogadjaje/filtrirani`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json',Authorization: `Bearer ${token}` },
        body: JSON.stringify(body),
      });
      const data = await safeJson(res);
      const arr = Array.isArray(data?.dogadjaji) ? data.dogadjaji : Array.isArray(data) ? data : [];
      return arr.filter(d => hasUpcoming(d.sesije || (d.sesija ? [d.sesija] : [])));
    } catch {
      return [];
    }
  }, []);

  /** Vrati niz UNIKATNIH glavnih kategorija iz korisnikovih interesovanja */
  const getInterestCats = useCallback(async () => {
    try {
      const token = await AsyncStorage.getItem('jwt_token');
      if (!token) return [];
      const r = await fetch(`${API_URL}/api/VratiInteresovanje`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await safeJson(r);
      const arr = Array.isArray(data) ? data : [];
      const setCats = new Set();
      arr.forEach(int => {
        const tagovi = Array.isArray(int?.tagovi) ? int.tagovi : [];
        tagovi.forEach(tag => {
          const kat = TAG_TO_CAT[tag];
          if (kat) setCats.add(kat);
        });
      });
      return Array.from(setCats);
    } catch {
      return [];
    }
  }, []);

  /** Izgradi do 3 sekcije: prvo interesne kat., pa fallback one koje trenutno imaju događaje */
  const buildSections = useCallback(async () => {
    const interestCats = await getInterestCats();

    const candidateCats = [
      ...interestCats,
      ...GLAVNE_KATEGORIJE.filter(k => !interestCats.includes(k))
    ];

    const chosen = [];
    const dataMap = {};

    for (const cat of candidateCats) {
      if (chosen.length >= 3) break;
      const list = await fetchByCategory(cat);
      if (Array.isArray(list) && list.length > 0) {
        chosen.push(cat);
        dataMap[cat] = list;
      }
    }
    return { chosen, dataMap };
  }, [getInterestCats, fetchByCategory]);

  // inicijalno: izgradi sekcije koje stvarno imaju događaje (do 3)
  useEffect(() => {
    let mounted = true;
    (async () => {
      const { chosen, dataMap } = await buildSections();
      if (!mounted) return;
      setOdabraneKategorije(chosen);
      setKatData(dataMap);
    })();
    return () => { mounted = false; };
  }, [buildSections]);

  // Edge swipe sa desne ivice → otvaranje
  const edgeOpen = Gesture.Pan()
    .activeOffsetX([-5, 0])
    .failOffsetY([-15, 15])
    .onBegin(() => {
      runOnJS(setIsOpenUI)(true);
      drawerX.value = DRAWER_WIDTH;
    })
    .onUpdate((e) => {
      const next = Math.min(DRAWER_WIDTH, Math.max(0, DRAWER_WIDTH + e.translationX));
      drawerX.value = next;
    })
    .onEnd(() => {
      if (drawerX.value < DRAWER_WIDTH * 0.65) {
        drawerX.value = withTiming(0, { duration: 220, easing: Easing.out(Easing.cubic) });
      } else {
        drawerX.value = withTiming(DRAWER_WIDTH, { duration: 220, easing: Easing.out(Easing.cubic) }, (f) => {
          if (f) runOnJS(afterClose)();
        });
      }
    });

  // Pan po overlay-u → zatvori
  const overlayPan = Gesture.Pan()
    .activeOffsetX([-10, 10])
    .onEnd(() => { runOnJS(closeDrawer)(); });

  const overlayStyle = useAnimatedStyle(() => ({
    opacity: progress.value * 0.25
  }));

  return (
    <SafeAreaWrapper style={styles.safe}>
      {/* HEADER sa logoom */}
      <View style={styles.headerRow}>
        <Image
          source={require('../assets/logo.png')}
          style={styles.logo}
          resizeMode="contain"
          collapsable={false}
        />
        <View style={styles.headerIcons}>
          <TouchableOpacity style={styles.iconBtn} onPress={() => navigation.navigate('Pretraga')} activeOpacity={0.8}>
            <Icon name="search-outline" size={28} color="#4A628A" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.iconBtn} onPress={openDrawer} activeOpacity={0.7}>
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

        {/* CHIPS: 5 glavnih kategorija → vodi na listu sa tom kategorijom */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoriesRow}>
          {GLAVNE_KATEGORIJE.map((glavna, idx) => (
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
        <View style={{ height: 4 }} />

        {/* SEKCIJE po odabranim kategorijama (uvek postojeće jer su filtrirane) */}
        {odabraneKategorije.map((kat) => {
          const lista = katData[kat] || [];
          if (!lista.length) return null;
          return (
            <View key={kat} style={styles.sectionBlock}>
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Istraži {kat}</Text>
                <TouchableOpacity onPress={() => { navigation.navigate('SviDogadjaji', { kategorija: kat }); }}>
                  <Text style={styles.link}>Vidi sve</Text>
                </TouchableOpacity>
              </View>

              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                style={{ paddingLeft: 10 }}
                contentContainerStyle={{ paddingRight: 18, alignItems: 'center' }}
              >
                {lista.map((d, idx) => {
                  const imgSource = getImgSource(d);
                  const dogId = getId(d);

                  return (
                    <View key={dogId || idx} style={{ width: CARD_WIDTH, marginRight: 14 }}>
                      <KarticaPocetna
                        backgroundImage={imgSource}
                        title={d.naziv}
                        location={d.lokacija}
                        dateRange={formatDateRange(d.sesije || (d.sesija ? [d.sesija] : []))}
                        price={formatMinCena(d.karte || (d.karta ? [d.karta] : []))}
                        // 👉 Bitno: šaljemo samo ID, ekran neka sam fetčuje detalje
                        onPress={() => navigation.navigate('StranicaDogadjaj', { id: d.id })}
                        dogadjajId={dogId}
                        omiljen={!!dogId && omiljeniDogadjaji.includes(dogId)}
                        onToggleOmiljeni={handleToggleOmiljeni}
                      />
                    </View>
                  );
                })}
              </ScrollView>
            </View>
          );
        })}
      </ScrollView>

      {/* OVERLAY */}
      {isOpenUI && (
        <GestureDetector gesture={overlayPan}>
          <Animated.View
            pointerEvents={isOpenUI ? 'auto' : 'none'}
            style={[styles.menuOverlay, overlayStyle]}
          >
            <TouchableOpacity style={{ flex: 1 }} activeOpacity={1} onPress={closeDrawer} />
          </Animated.View>
        </GestureDetector>
      )}

      {/* EDGE zona za otvaranje swipe-om sa desne ivice */}
      <GestureDetector gesture={edgeOpen}>
        <Animated.View style={[styles.edgeCatcher, { top: insets.top, height: SCREEN_HEIGHT - insets.top }]} />
      </GestureDetector>

      {/* DRAWER */}
      <DrawerView
        insetsTop={insets.top}
        screenHeight={SCREEN_HEIGHT}
        drawerX={drawerX}
        profilExpanded={profilExpanded}
        onToggleProfil={onToggleProfil}
        profilInfo={profilInfo}
        closeDrawer={closeDrawer}
        navigation={navigation}
        setIsLoggedIn={setIsLoggedIn}
      />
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

  // EDGE CATCHER
  edgeCatcher: {
    position: 'absolute',
    right: 0,
    width: EDGE_SIZE,
    backgroundColor: 'transparent',
    zIndex: 21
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
