// screens/SviDogadjaji.js
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
  Image,
  TextInput,
  Easing,
  Platform,
  LayoutAnimation,
  UIManager,
} from 'react-native';
import { useRoute, useNavigation, useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import SafeAreaWrapper from '../komponente/SafeAreaWrapper';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_URL } from '../config';
import { Animated as RNA } from 'react-native';
import Animated, { FadeInDown, FadeOutUp, LinearTransition } from 'react-native-reanimated';
import TopHeader from '../komponente/TopHeader';

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

/* --------- Tema --------- */
const COLORS = {
  bg: '#F8FAFF',
  primary: '#4A628A',
  primarySoft: '#7BA7D7',
  text: '#22324D',
  subtext: '#47516F',
  white: '#fff',
  border: '#E6ECF6',
  chipBg: '#EEF3FF',
  inputBg: '#F3F6FB',
  inputRing: '#D9E6FF',
  amberBg: '#FFF3D6',
  amberBorder: '#FFE0A6',
  greenBg: '#E9F8EF',
  greenBorder: '#CBEFDB',
  danger: '#E95A5A',
  star: '#FFD93A',
};

/* Glavne kategorije (+ Ostalo) */
const KATEGORIJE = [
  'Muzika',
  'Sport i rekreacija',
  'Edukacija i karijera',
  'Umetnost i kultura',
  'Zabava i noćni život',
  'Ostalo',
];

/* Mapa glavna → tagovi koje očekuje API */
const KATEGORIJE_MAP = {
  'Muzika': ['Koncerti', 'Festivali', 'Klubovi', 'Klasika'],
  'Sport i rekreacija': ['Utakmice', 'Turniri', 'Trke', 'Planinarenje'],
  'Edukacija i karijera': ['Konferencije', 'Radionice', 'Seminari', 'Umrežavanje'],
  'Umetnost i kultura': ['Pozorište', 'Izložbe', 'Film', 'Balet'],
  'Zabava i noćni život': ['Žurke', 'Kvizovi', 'Karaoke', 'Standup'],
  'Ostalo': [],
};

/* ——— Uklonjena „Popularnost“ ——— */
const SORT_OPCIJE = ['Datum (najskorije)', 'Cena (najniža)', 'Cena (najviša)'];

const GRAD_PRESETS = ['Kragujevac', 'Beograd', 'Niš', 'Novi Sad'];
const DATE_PRESETS = ['Danas', 'Sutra', 'Ove nedelje', 'Sledećeg meseca'];

const PAGE_SIZE = 15;
const TARGET_RESULTS = 24;

/* --------- Helpers --------- */
const toISOStart = (d) => { if (!d) return null; const x = new Date(d); x.setHours(0,0,0,0); return x.toISOString(); };
const toISOEnd   = (d) => { if (!d) return null; const x = new Date(d); x.setHours(23,59,59,999); return x.toISOString(); };

const fmtDDMMYYYY = (d) => {
  if (!d) return '';
  const dd = `${d.getDate()}`.padStart(2,'0');
  const mm = `${d.getMonth()+1}`.padStart(2,'0');
  const yy = d.getFullYear();
  return `${dd}.${mm}.${yy}`;
};

const getId = (x) => x?.id || x?.Id || x?._id || x?.ID || null;

const coverSrc = (item) => {
  const maybe = item?.slike?.[0] ?? item?.slika ?? null;
  if (!maybe) return require('../assets/default.png');
  if (typeof maybe === 'string') {
    if (maybe.startsWith('data:') || maybe.startsWith('http')) return { uri: maybe };
    return { uri: `data:image/jpeg;base64,${maybe}` };
  }
  const b64 = maybe?.$binary?.base64 || maybe?.base64 || null;
  return b64 ? { uri: `data:image/jpeg;base64,${b64}` } : require('../assets/default.png');
};

const dateRangeText = (item) => {
  const sesije = Array.isArray(item?.sesije) ? item.sesije : (item?.sesija ? [item.sesija] : []);
  if (!sesije.length) return '';
  const starts = sesije.map(s => new Date(s.datumPocetka || s.datum)).filter(d => !isNaN(d));
  if (!starts.length) return '';
  const min = new Date(Math.min(...starts));
  const max = new Date(Math.max(...starts));
  const a = fmtDDMMYYYY(min), b = fmtDDMMYYYY(max);
  return a === b ? a : `${a} — ${b}`;
};

/* --- Novi helpers za dan-scope filtering (ignorišemo sate) --- */
const atStartOfDay = (d) => { const x = new Date(d); x.setHours(0,0,0,0); return x; };

/* Događaj prolazi ako ima bar jednu sesiju čiji je START ili END
   na referentni dan ili posle (po danu; sati se ignorišu). */
const hasSessionOnOrAfterDay = (item, refDay) => {
  const sesije = Array.isArray(item?.sesije) ? item.sesije : (item?.sesija ? [item.sesija] : []);
  if (!sesije.length) return false;
  const ref = atStartOfDay(refDay || new Date());
  return sesije.some(s => {
    const startRaw = s?.datumPocetka || s?.datum;
    const endRaw   = s?.datumKraja   || startRaw;
    const start = startRaw ? atStartOfDay(new Date(startRaw)) : null;
    const end   = endRaw   ? atStartOfDay(new Date(endRaw))   : null;
    return (end && end >= ref) || (start && start >= ref);
  });
};

/* --------- Skeleton --------- */
const SkeletonCard = () => {
  const pulse = useRef(new RNA.Value(0.5)).current;
  useEffect(() => {
    const loop = RNA.loop(
      RNA.sequence([
        RNA.timing(pulse, { toValue: 1, duration: 900, useNativeDriver: false, easing: Easing.inOut(Easing.quad) }),
        RNA.timing(pulse, { toValue: 0.5, duration: 900, useNativeDriver: false, easing: Easing.inOut(Easing.quad) }),
      ])
    );
    loop.start(); return () => loop.stop();
  }, [pulse]);
  const bg = pulse.interpolate({ inputRange: [0.5,1], outputRange: ['#EEF3FF','#F7FAFF'] });
  return (
    <RNA.View style={[styles.card, { padding: 12 }]}>
      <RNA.View style={{ height: 160, borderRadius: 12, backgroundColor: bg }} />
      <RNA.View style={{ height: 14, width: '78%', marginTop: 12, borderRadius: 6, backgroundColor: bg }} />
      <RNA.View style={{ height: 12, width: '60%', marginTop: 10, borderRadius: 6, backgroundColor: bg }} />
      <RNA.View style={{ height: 26, width: 120, marginTop: 12, borderRadius: 12, backgroundColor: bg, alignSelf: 'flex-end' }} />
    </RNA.View>
  );
};

/* --------- Inline collapsible --------- */
const Collapsible = ({ open, children }) => {
  const [measured, setMeasured] = useState(0);
  const height = useRef(new RNA.Value(0)).current;
  const fade = useRef(new RNA.Value(0)).current;

  useEffect(() => {
    if (open) {
      RNA.parallel([
        RNA.timing(height, { toValue: measured, duration: 240, easing: Easing.out(Easing.cubic), useNativeDriver: false }),
        RNA.timing(fade,   { toValue: 1,        duration: 200, easing: Easing.out(Easing.cubic), useNativeDriver: false }),
      ]).start();
    } else {
      RNA.parallel([
        RNA.timing(height, { toValue: 0, duration: 200, easing: Easing.in(Easing.cubic), useNativeDriver: false }),
        RNA.timing(fade,   { toValue: 0, duration: 180, easing: Easing.in(Easing.cubic), useNativeDriver: false }),
      ]).start();
    }
  }, [open, measured, height, fade]);

  return (
    <>
      <RNA.View style={{ overflow: 'hidden', height, opacity: fade }}>
        <View pointerEvents={open ? 'auto' : 'none'}>{children}</View>
      </RNA.View>
      <View
        style={{ position: 'absolute', left: -9999, top: -9999, opacity: 0 }}
        onLayout={(e) => setMeasured(e.nativeEvent.layout.height)}
      >
        {children}
      </View>
    </>
  );
};

/* --------- UI Field --------- */
const Field = ({ icon, placeholder, valueText, onPress, chevronUp }) => (
  <TouchableOpacity style={[styles.field, valueText && styles.fieldHasValue]} onPress={onPress} activeOpacity={0.9}>
    <View style={styles.fieldIcon}>
      <Ionicons name={icon} size={18} color={COLORS.primary} />
    </View>
    <Text style={[styles.fieldText, valueText ? styles.fieldValue : null]}>
      {valueText || placeholder}
    </Text>
    <Ionicons name={chevronUp ? 'chevron-up' : 'chevron-down'} size={18} color={COLORS.primary} />
  </TouchableOpacity>
);

/* --------- Kartica --------- */
const Card = ({ item, index, onPress, favActive, onToggleFavorite }) => {
  const [ok, setOk] = useState(true);
  const src = ok ? coverSrc(item) : require('../assets/default.png');
  const datum = dateRangeText(item);
  const price = { // minimalno: koristiš priceInfo iz ranije, ali UI ostaje isti
    free: (item?.karte ? item.karte : (item?.karta ? [item.karta] : [])).length === 0 ||
          Math.min(...(item?.karte || [item?.karta || { cena: 0 }]).map(k => parseInt(k?.cena) || 0)) <= 0,
    text: (() => {
      const arr = Array.isArray(item?.karte) ? item.karte : (item?.karta ? [item.karta] : []);
      if (!arr.length) return 'BESPLATNO';
      const min = Math.min(...arr.map(k => parseInt(k.cena) || 0));
      return min <= 0 ? 'BESPLATNO' : Number(min).toLocaleString('sr-RS');
    })()
  };

  return (
    <Animated.View
      entering={FadeInDown.delay(index * 40).springify().damping(16)}
      exiting={FadeOutUp.duration(120)}
      layout={LinearTransition}
    >
      <TouchableOpacity activeOpacity={0.9} style={styles.card} onPress={onPress}>
        <Image source={src} style={styles.cover} onError={() => setOk(false)} />

        {/* Favorite star (kao na početnoj) */}
        <TouchableOpacity
          activeOpacity={0.85}
          style={styles.favBtn}
          onPress={() => onToggleFavorite && onToggleFavorite(!favActive)}
        >
          <Ionicons
            name={favActive ? 'star' : 'star-outline'}
            size={20}
            color={favActive ? COLORS.star : COLORS.primary}
          />
        </TouchableOpacity>

        <Text style={styles.title} numberOfLines={2}>{item.naziv || 'Događaj'}</Text>

        <View style={styles.row}>
          <Ionicons name="calendar" size={16} color={COLORS.primary} style={styles.rowIcon} />
          <Text style={styles.rowText} numberOfLines={1}>{datum || 'Datum nije poznat'}</Text>
        </View>
        <View style={styles.row}>
          <Ionicons name="location-sharp" size={16} color={COLORS.primary} style={styles.rowIcon} />
          <Text style={styles.rowText} numberOfLines={1}>{item.lokacija || 'Lokacija nije navedena'}</Text>
        </View>

        <View style={styles.priceFooter}>
          {price.free ? (
            <View style={[styles.pricePill, styles.priceFree]}>
              <Text style={styles.priceFreeText}>BESPLATNO</Text>
            </View>
          ) : (
            <View style={[styles.pricePill, styles.pricePaid]}>
              <Text style={styles.priceLabel}>cena od</Text>
              <Text style={styles.priceValue}>{price.text}</Text>
              <Text style={styles.priceCurrency}>RSD</Text>
            </View>
          )}
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
};

/* --------- Ekran --------- */
export default function SviDogadjaji() {
  const route = useRoute();
  const navigation = useNavigation();

  // init iz parametara
  const initKat = useMemo(() => {
    const k = route.params?.kategorija;
    return KATEGORIJE.includes(k) ? [k] : [];
  }, [route.params]);
  const initGrad = useMemo(() => route.params?.grad || '', [route.params]);

  // filter state
  const [search, setSearch] = useState('');
  const [locOpen, setLocOpen] = useState(false);
  const [catOpen, setCatOpen] = useState(false);
  const [dateOpen, setDateOpen] = useState(false);
  const [sortOpen, setSortOpen] = useState(false);

  const [grad, setGrad] = useState(GRAD_PRESETS.includes(initGrad) ? initGrad : '');
  const [customGrad, setCustomGrad] = useState(!GRAD_PRESETS.includes(initGrad) ? initGrad : '');
  const [kats, setKats] = useState(initKat);

  // Datum – samo preset
  const [datePreset, setDatePreset] = useState('');

  // Cene: default oba OFF
  const [freeOn, setFreeOn] = useState(false);
  const [paidOn, setPaidOn] = useState(false);

  // Sort — default na datum
  const [sortBy, setSortBy] = useState('Datum (najskorije)');

  // data
  const [items, setItems] = useState([]);
  const [nextPage, setNextPage] = useState(1);
  const [imaJos, setImaJos] = useState(false);
  const [loading, setLoading] = useState(true);

  // OMILJENI
  const [omiljeniDogadjaji, setOmiljeniDogadjaji] = useState([]);

  // pulse anim
  const pulse = useRef(new RNA.Value(0)).current;
  const doPulse = () => {
    pulse.setValue(0);
    RNA.timing(pulse, { toValue: 1, duration: 380, easing: Easing.out(Easing.cubic), useNativeDriver: false }).start(() => {
      pulse.setValue(0);
    });
  };
  const scale = pulse.interpolate({ inputRange: [0,1], outputRange: [1, 0.98] });

  const closeAll = () => { setLocOpen(false); setCatOpen(false); setDateOpen(false); setSortOpen(false); };

  // Preset → [od, do]
  const presetToRange = useCallback((preset) => {
    if (!preset) return { od: null, do: null };
    const now = new Date(); now.setHours(0,0,0,0);
    if (preset === 'Danas') {
      const a = new Date(now), b = new Date(now); b.setHours(23,59,59,999);
      return { od: a, do: b };
    }
    if (preset === 'Sutra') {
      const a = new Date(now); a.setDate(a.getDate()+1);
      const b = new Date(a); b.setHours(23,59,59,999);
      return { od: a, do: b };
    }
    if (preset === 'Ove nedelje') {
      const day = now.getDay() || 7; // pon=1..ned=7
      const a = new Date(now); a.setDate(a.getDate() - (day - 1));
      const b = new Date(a); b.setDate(a.getDate()+6); b.setHours(23,59,59,999);
      return { od: a, do: b };
    }
    if (preset === 'Sledećeg meseca') {
      const a = new Date(now.getFullYear(), now.getMonth()+1, 1);
      const b = new Date(now.getFullYear(), now.getMonth()+2, 0); b.setHours(23,59,59,999);
      return { od: a, do: b };
    }
    return { od: null, do: null };
  }, []);

  // Proširi glavne kategorije na tagove koje API očekuje
  const expandInteresovanja = useCallback((arr) => {
    const set = new Set();
    arr.forEach(cat => {
      if (!cat) return;
      set.add(cat);
      (KATEGORIJE_MAP[cat] || []).forEach(t => set.add(t));
    });
    return Array.from(set);
  }, []);

  // build body
  const buildBody = useCallback((page) => {
    const { od, do: ddo } = presetToRange(datePreset);
    let cenaDogadjaja = '';
    if (freeOn && !paidOn) cenaDogadjaja = 'Besplatno';
    else if (!freeOn && paidOn) cenaDogadjaja = 'Sa Cenom';

    return {
      naziv: search || '',
      cenaDogadjaja,
      datumOd: od ? toISOStart(od) : null,
      datumDo: ddo ? toISOEnd(ddo) : null,
      interesovanja: expandInteresovanja(kats),
      strana: page,
      velicinaStrane: PAGE_SIZE,
    };
  }, [search, freeOn, paidOn, datePreset, kats, presetToRange, expandInteresovanja]);

  // fetch jedne strane
  const fetchPage = useCallback(async (page) => {
    const body = buildBody(page);
    const res = await fetch(`${API_URL}/api/SaljiDogadjaje/filtrirani`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    const txt = await res.text();
    let payload = null; try { payload = JSON.parse(txt); } catch {}
    const arr = Array.isArray(payload) ? payload : (payload?.dogadjaji || []);
    const hasNext = Boolean(payload?.hasNextPage);
    return { arr, hasNext };
  }, [buildBody]);

  // klijentski filter lokacije
  const applyGrad = useCallback((arr) => {
    const g = (customGrad || grad || '').trim();
    if (!g) return arr;
    return arr.filter(d => (d.lokacija || '').toLowerCase().includes(g.toLowerCase()));
  }, [grad, customGrad]);

  // REFERENTNI DAN (ako nema preset-a, danas)
  const dayRef = useMemo(() => {
    const { od } = presetToRange(datePreset);
    return od ? new Date(od) : new Date();
  }, [datePreset, presetToRange]);

  // filter: prikaži događaje koji imaju sesiju na referentni dan ili kasnije (po danu)
  const filterByDayOrLater = useCallback(
    (arr) => arr.filter(it => hasSessionOnOrAfterDay(it, dayRef)),
    [dayRef]
  );

  // sortiranje klijentski
  const applySort = useCallback((arr) => {
    const A = [...arr];
    if (sortBy === 'Datum (najskorije)') {
      A.sort((a,b) => {
        const da = new Date(a?.sesije?.[0]?.datumPocetka || a?.sesija?.datumPocetka || 0);
        const db = new Date(b?.sesije?.[0]?.datumPocetka || b?.sesija?.datumPocetka || 0);
        return da - db;
      });
    } else if (sortBy === 'Cena (najniža)' || sortBy === 'Cena (najviša)') {
      const pickMin = (x) => {
        const arr = Array.isArray(x?.karte) ? x.karte : (x?.karta ? [x.karta] : []);
        if (!arr.length) return 0;
        return Math.min(...arr.map(k => parseInt(k.cena) || 0));
      };
      A.sort((a,b) => (sortBy === 'Cena (najniža)' ? pickMin(a)-pickMin(b) : pickMin(b)-pickMin(a)));
    }
    return A;
  }, [sortBy]);

  // refetch sa auto paging
  const refetchAll = useCallback(async () => {
    setLoading(true);
    try {
      let page = 1, all = [], hasNext = true;
      while (hasNext && all.length < TARGET_RESULTS) {
        const { arr, hasNext: hn } = await fetchPage(page);
        const filtered = applySort(filterByDayOrLater(applyGrad(arr)));
        all = all.concat(filtered);
        hasNext = hn; page += 1;
      }
      setItems(all);
      setNextPage(page);
      setImaJos(hasNext);
    } finally {
      setLoading(false);
    }
  }, [fetchPage, applyGrad, applySort, filterByDayOrLater]);

  // init
  useEffect(() => { refetchAll(); }, [refetchAll]);

  // debounce search
  const searchRef = useRef();
  useEffect(() => {
    if (searchRef.current) clearTimeout(searchRef.current);
    searchRef.current = setTimeout(() => { doPulse(); refetchAll(); }, 300);
    return () => clearTimeout(searchRef.current);
  }, [search]); // eslint-disable-line

  // load more
  const loadMore = useCallback(async () => {
    if (!imaJos || loading) return;
    setLoading(true);
    try {
      const { arr, hasNext } = await fetchPage(nextPage);
      const merged = applySort(filterByDayOrLater(applyGrad([...items, ...arr])));
      setItems(merged);
      setNextPage(nextPage + 1);
      setImaJos(hasNext);
    } finally { setLoading(false); }
  }, [imaJos, loading, nextPage, fetchPage, applyGrad, filterByDayOrLater, applySort, items]);

  const resetAll = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setSearch('');
    setGrad('');
    setCustomGrad('');
    setKats([]);
    setDatePreset('');
    setFreeOn(false);
    setPaidOn(false);
    setSortBy('Datum (najskorije)'); // reset na datum
    closeAll();
    doPulse();
    refetchAll();
  };

  // UI vrednosti
  const locValue = customGrad || grad || '';
  const catValue = kats.join(', ');
  const dateValue = datePreset || '';

  // toggles cene
  const toggleFree = () => { setFreeOn(v => !v); doPulse(); refetchAll(); };
  const togglePaid = () => { setPaidOn(v => !v); doPulse(); refetchAll(); };

  /* ---------- OMILJENI: učitaj na fokus ---------- */
  const fetchOmiljene = useCallback(async () => {
    try {
      const token = await AsyncStorage.getItem('jwt_token');
      if (!token) return;
      const res = await fetch(`${API_URL}/api/OmiljeniDogadjaji/VratiOmiljene`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const ids = await res.json();
      setOmiljeniDogadjaji(Array.isArray(ids) ? ids : []);
    } catch {}
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchOmiljene();
    }, [fetchOmiljene])
  );

  // Toggle omiljeni za karticu
  const handleToggleOmiljeni = useCallback(async (dogadjajId, noviStatus) => {
    try {
      const token = await AsyncStorage.getItem('jwt_token');
      if (!token) return;
      if (noviStatus) {
        await fetch(`${API_URL}/api/OmiljeniDogadjaji/Dodaj?dogadjajId=${dogadjajId}`, {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` }
        });
      } else {
        await fetch(`${API_URL}/api/OmiljeniDogadjaji/UkloniOmiljeni?dogadjajId=${dogadjajId}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${token}` }
        });
      }
      setOmiljeniDogadjaji(prev => noviStatus ? [...prev, dogadjajId] : prev.filter(id => id !== dogadjajId));
    } catch {}
  }, []);

  /* --------- Render --------- */
  return (
    <SafeAreaWrapper style={styles.safe}>
      <FlatList
        data={loading && items.length === 0 ? Array.from({ length: 6 }, (_, i) => ({ __sk: i })) : items}
        keyExtractor={(it, idx) => it.__sk !== undefined ? `sk-${it.__sk}` : (getId(it) || `${idx}`)}
        renderItem={({ item, index }) => {
          if (item.__sk !== undefined) return <SkeletonCard />;

          const id = getId(item);
          const favActive = !!(id && Array.isArray(omiljeniDogadjaji) && omiljeniDogadjaji.includes(id));

          return (
            <Card
              item={item}
              index={index}
              favActive={favActive}
              onToggleFavorite={(newState) => id && handleToggleOmiljeni(id, newState)}
              onPress={() => { id && navigation.navigate('StranicaDogadjaj', { id, ...item }); }}
            />
          );
        }}
        contentContainerStyle={{ paddingBottom: 36 }}
        ListHeaderComponent={
          <>
            {/* >>> NOVO: Gornji header sa „<” back dugmetom <<< */}
            <TopHeader
              title="Svi događaji"
              onBack={() => navigation.goBack()}
              right={<View style={{ width: 38 }} /> } // ili bilo šta
            />

            {/* Stari filter/header blok */}
            <RNA.View style={styles.headerWrap}>
              <RNA.View style={[styles.headerCard, { transform: [{ scale }] }]}>
                <View style={styles.headerTopRow}>
                  <Text style={styles.h1}>Pretraga događaja</Text>
                  <TouchableOpacity onPress={resetAll} style={styles.resetIcon} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
                    <Ionicons name="refresh" size={20} color={COLORS.primary} />
                  </TouchableOpacity>
                </View>

                {/* Search */}
                <View style={styles.searchBar}>
                  <Ionicons name="search" size={18} color="#97A4C2" />
                  <TextInput
                    value={search}
                    onChangeText={setSearch}
                    placeholder="Pretraži po nazivu ili opisu..."
                    placeholderTextColor="#A6B1CF"
                    style={styles.searchInput}
                    returnKeyType="search"
                  />
                  {search.length > 0 && (
                    <TouchableOpacity onPress={() => setSearch('')}>
                      <Ionicons name="close-circle" size={18} color="#C7D0E6" />
                    </TouchableOpacity>
                  )}
                </View>

                {/* Row 1: Lokacija + Kategorija */}
                <View style={styles.row2}>
                  <Field
                    icon="location-outline"
                    placeholder="Lokacija"
                    valueText={customGrad || grad || ''}
                    onPress={() => { LayoutAnimation.easeInEaseOut(); setLocOpen(!locOpen); setCatOpen(false); setDateOpen(false); setSortOpen(false); }}
                    chevronUp={locOpen}
                  />
                  <Field
                    icon="albums-outline"
                    placeholder="Odaberi kategoriju"
                    valueText={kats.join(', ')}
                    onPress={() => { LayoutAnimation.easeInEaseOut(); setCatOpen(!catOpen); setLocOpen(false); setDateOpen(false); setSortOpen(false); }}
                    chevronUp={catOpen}
                  />
                </View>

                {/* Lokacija panel */}
                <Collapsible open={locOpen}>
                  <View style={styles.panel}>
                    <View style={styles.grid2}>
                      {GRAD_PRESETS.map(g => {
                        const active = (customGrad || grad) === g;
                        return (
                          <TouchableOpacity
                            key={g}
                            style={[styles.tile, active && styles.tileActive]}
                            onPress={() => { setGrad(g); setCustomGrad(''); setLocOpen(false); doPulse(); refetchAll(); }}
                            activeOpacity={0.9}
                          >
                            <Ionicons name={active ? 'radio-button-on' : 'radio-button-off'} size={18} color={active ? COLORS.primary : '#8FA2C9'} />
                            <Text style={[styles.tileTxt, active && styles.tileTxtActive]}>{g}</Text>
                          </TouchableOpacity>
                        );
                      })}
                    </View>

                    <View style={styles.inputRow}>
                      <Ionicons name="location-outline" size={18} color={COLORS.primary} />
                      <TextInput
                        placeholder="Drugo mesto…"
                        placeholderTextColor="#9AA5BF"
                        style={styles.input}
                        value={customGrad}
                        onChangeText={(t) => { setCustomGrad(t); setGrad(''); }}
                        onSubmitEditing={() => { setLocOpen(false); doPulse(); refetchAll(); }}
                        returnKeyType="done"
                      />
                      <TouchableOpacity style={styles.applyBtnMini} onPress={() => { setLocOpen(false); doPulse(); refetchAll(); }}>
                        <Text style={styles.applyBtnMiniTxt}>Primeni</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                </Collapsible>

                {/* Kategorije panel */}
                <Collapsible open={catOpen}>
                  <View style={styles.panel}>
                    <View style={styles.grid2}>
                      {KATEGORIJE.map(k => {
                        const active = kats.includes(k);
                        return (
                          <TouchableOpacity
                            key={k}
                            style={[styles.tile, active && styles.tileActive]}
                            onPress={() => {
                              LayoutAnimation.easeInEaseOut();
                              setKats(prev => prev.includes(k) ? prev.filter(x => x!==k) : [...prev, k]);
                            }}
                            activeOpacity={0.9}
                          >
                            <Ionicons name={active ? 'checkmark-circle' : 'ellipse-outline'} size={18} color={active ? COLORS.primary : '#8FA2C9'} />
                            <Text style={[styles.tileTxt, active && styles.tileTxtActive]}>{k}</Text>
                          </TouchableOpacity>
                        );
                      })}
                    </View>
                    <View style={styles.panelRowEnd}>
                      <TouchableOpacity style={styles.ghostBtn} onPress={() => { LayoutAnimation.easeInEaseOut(); setKats([]); }}>
                        <Text style={styles.ghostBtnTxt}>Poništi</Text>
                      </TouchableOpacity>
                      <TouchableOpacity style={styles.applyBtn} onPress={() => { setCatOpen(false); doPulse(); refetchAll(); }}>
                        <Text style={styles.applyBtnTxt}>Primeni</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                </Collapsible>

                {/* Row 2: Datum (preset) + Sort */}
                <View style={styles.row2}>
                  <Field
                    icon="calendar-outline"
                    placeholder="Datum"
                    valueText={datePreset || ''}
                    onPress={() => { LayoutAnimation.easeInEaseOut(); setDateOpen(!dateOpen); setLocOpen(false); setCatOpen(false); setSortOpen(false); }}
                    chevronUp={dateOpen}
                  />
                  <Field
                    icon="swap-vertical"
                    placeholder="Sortiranje"
                    valueText={sortBy}
                    onPress={() => { LayoutAnimation.easeInEaseOut(); setSortOpen(!sortOpen); setDateOpen(false); setLocOpen(false); setCatOpen(false); }}
                    chevronUp={sortOpen}
                  />
                </View>

                {/* Datum panel — preset čipovi */}
                <Collapsible open={dateOpen}>
                  <View style={styles.panel}>
                    <View style={[styles.quickRow, { marginTop: 0 }]}>
                      {DATE_PRESETS.map(lbl => {
                        const active = datePreset === lbl;
                        return (
                          <TouchableOpacity
                            key={lbl}
                            style={[styles.quickChip, active && { backgroundColor: '#EAF1FF', borderColor: '#D7E6FF' }]}
                            onPress={() => setDatePreset(prev => prev === lbl ? '' : lbl)}
                          >
                            <Text style={[styles.quickChipTxt, active && { color: COLORS.primary, fontWeight: '900' }]}>{lbl}</Text>
                          </TouchableOpacity>
                        );
                      })}
                      <View style={{ flexGrow: 1 }} />
                      {!!datePreset && (
                        <TouchableOpacity style={styles.ghostBtn} onPress={() => setDatePreset('')}>
                          <Text style={styles.ghostBtnTxt}>Poništi</Text>
                        </TouchableOpacity>
                      )}
                      <TouchableOpacity style={styles.applyBtn} onPress={() => { setDateOpen(false); doPulse(); refetchAll(); }}>
                        <Text style={styles.applyBtnTxt}>Primeni</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                </Collapsible>

                {/* Sort panel — bez „Popularnost“ */}
                <Collapsible open={sortOpen}>
                  <View style={styles.panel}>
                    {SORT_OPCIJE.map(opt => {
                      const active = sortBy === opt;
                      return (
                        <TouchableOpacity
                          key={opt}
                          style={[styles.listItem, active && styles.listItemActive]}
                          onPress={() => { setSortBy(opt); setSortOpen(false); doPulse(); refetchAll(); }}
                        >
                          <Text style={[styles.listItemTxt, active && styles.tileTxtActive]}>{opt}</Text>
                          <Ionicons name={active ? 'radio-button-on' : 'radio-button-off'} size={18} color={active ? COLORS.primary : '#8FA2C9'} />
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </Collapsible>

                {/* CENE: 2 toggle-a, default oba OFF */}
                <View style={styles.priceRow}>
                  <TouchableOpacity style={[styles.toggleChip, freeOn && styles.toggleOn]} onPress={toggleFree} activeOpacity={0.9}>
                    <Ionicons name={freeOn ? 'checkmark-circle' : 'ellipse-outline'} size={18} color={COLORS.primary} />
                    <Text style={[styles.toggleTxt, freeOn && styles.toggleTxtOn]}>Besplatno</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={[styles.toggleChip, paidOn && styles.toggleOn]} onPress={togglePaid} activeOpacity={0.9}>
                    <Ionicons name={paidOn ? 'checkmark-circle' : 'ellipse-outline'} size={18} color={COLORS.primary} />
                    <Text style={[styles.toggleTxt, paidOn && styles.toggleTxtOn]}>Sa cenom</Text>
                  </TouchableOpacity>
                </View>
              </RNA.View>
            </RNA.View>
          </>
        }
        stickyHeaderIndices={[0]}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          !loading ? (
            <View style={{ alignItems: 'center', paddingTop: 24 }}>
              <Ionicons name="calendar-outline" size={26} color={COLORS.primarySoft} />
              <Text style={{ marginTop: 6, color: COLORS.subtext, fontWeight: '600' }}>Nema događaja za izabrane filtere.</Text>
            </View>
          ) : null
        }
        ListFooterComponent={
          imaJos ? (
            <TouchableOpacity style={styles.loadMore} onPress={loadMore} activeOpacity={0.85}>
              {loading ? <ActivityIndicator color="#fff" /> : (
                <>
                  <Ionicons name="chevron-down" size={18} color="#fff" />
                  <Text style={styles.loadMoreTxt}>Učitaj još</Text>
                </>
              )}
            </TouchableOpacity>
          ) : null
        }
      />
    </SafeAreaWrapper>
  );
}

/* --------- Stilovi --------- */
const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bg },

  // >>> NOVO: gornji header sa back dugmetom <<<
  topHeader: {
    backgroundColor: COLORS.bg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 8,
    paddingBottom: 6,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E3E7F0',
  },
  backBtn: {
    backgroundColor: '#EDF1FB',
    borderRadius: 100,
    padding: 7,
    alignItems: 'center',
    justifyContent: 'center',
    width: 38,
    height: 38,
  },
  topTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: COLORS.primary,
  },

  headerWrap: { backgroundColor: COLORS.bg, paddingTop: 6, paddingBottom: 10, paddingHorizontal: 14 },
  headerCard: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 12,
    shadowColor: '#112042',
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 3 },
    elevation: 6,
  },
  headerTopRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 },
  h1: { fontSize: 24, fontWeight: '900', color: COLORS.text },
  resetIcon: { backgroundColor: '#EAF0FF', borderRadius: 10, padding: 8, borderWidth: 1, borderColor: '#DDE6FB' },

  // search
  searchBar: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: COLORS.inputBg,
    borderRadius: 14, paddingHorizontal: 12,
    paddingVertical: Platform.select({ ios: 12, android: 10 }),
    borderWidth: 1, borderColor: COLORS.inputRing, marginBottom: 10,
  },
  searchInput: { flex: 1, marginLeft: 8, color: COLORS.text, fontSize: 16 },

  row2: { flexDirection: 'row', gap: 10, marginTop: 8 },

  field: {
    flex: 1, backgroundColor: COLORS.white, borderRadius: 14,
    borderWidth: 1, borderColor: COLORS.inputRing,
    paddingHorizontal: 10, paddingVertical: 12,
    flexDirection: 'row', alignItems: 'center',
  },
  fieldHasValue: { backgroundColor: '#FFFFFF' },
  fieldIcon: {
    width: 28, height: 28, borderRadius: 8,
    backgroundColor: '#EAF0FF',
    alignItems: 'center', justifyContent: 'center', marginRight: 8,
  },
  fieldText: { color: '#9AA5BF', fontWeight: '700', flex: 1 },
  fieldValue: { color: COLORS.text },

  panel: {
    backgroundColor: '#FAFCFF',
    borderWidth: 1, borderColor: COLORS.border,
    padding: 12, borderRadius: 14, marginTop: 8,
  },

  grid2: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  tile: {
    width: '48%', backgroundColor: '#F2F6FF', borderRadius: 12,
    borderWidth: 1, borderColor: COLORS.inputRing,
    paddingVertical: 12, paddingHorizontal: 10,
    flexDirection: 'row', alignItems: 'center', gap: 8,
  },
  tileActive: { backgroundColor: '#EAF1FF', borderColor: '#D7E6FF' },
  tileTxt: { color: COLORS.text, fontWeight: '800', flexShrink: 1 },
  tileTxtActive: { color: COLORS.primary },

  inputRow: {
    marginTop: 10,
    backgroundColor: COLORS.inputBg,
    borderColor: COLORS.inputRing, borderWidth: 1,
    borderRadius: 12, paddingHorizontal: 10, paddingVertical: 10,
    flexDirection: 'row', alignItems: 'center', gap: 8,
  },
  input: { flex: 1, color: COLORS.text, fontSize: 16 },

  panelRowEnd: { flexDirection: 'row', justifyContent: 'flex-end', gap: 10, marginTop: 10 },
  ghostBtn: { backgroundColor: '#EEF3FF', paddingVertical: 10, paddingHorizontal: 14, borderRadius: 12 },
  ghostBtnTxt: { color: COLORS.primary, fontWeight: '900' },
  applyBtn: { backgroundColor: COLORS.primary, paddingVertical: 10, paddingHorizontal: 16, borderRadius: 12 },
  applyBtnTxt: { color: '#fff', fontWeight: '900' },
  applyBtnMini: { backgroundColor: COLORS.primary, paddingVertical: 8, paddingHorizontal: 12, borderRadius: 10 },
  applyBtnMiniTxt: { color: '#fff', fontWeight: '900' },

  quickRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, alignItems: 'center' },
  quickChip: {
    backgroundColor: '#EDF4FF', borderWidth: 1, borderColor: '#D7E6FF',
    paddingHorizontal: 10, paddingVertical: 6, borderRadius: 10,
  },
  quickChipTxt: { color: COLORS.primary, fontWeight: '800', fontSize: 12 },

  listItem: {
    paddingVertical: 12, paddingHorizontal: 8,
    borderBottomWidth: 1, borderBottomColor: '#EEF3FF',
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
  },
  listItemActive: { backgroundColor: '#F7FAFF' },
  listItemTxt: { color: COLORS.text, fontWeight: '800' },

  // Cena toggles
  priceRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 12 },
  toggleChip: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 8, paddingVertical: 10, borderRadius: 12,
    backgroundColor: '#F6F8FF', borderWidth: 1, borderColor: '#E6ECF6'
  },
  toggleOn: { backgroundColor: '#EAF0FF', borderColor: '#DDE6FB' },
  toggleTxt: { color: COLORS.text, fontWeight: '800' },
  toggleTxtOn: { color: COLORS.primary },

  // Kartice
  card: {
    backgroundColor: COLORS.white,
    marginHorizontal: 12, marginVertical: 10,
    borderRadius: 18, padding: 12,
    elevation: 2,
    shadowColor: '#7BA7D7', shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 3 }, shadowRadius: 10,
    borderWidth: 1, borderColor: COLORS.border,
  },
  cover: { width: '100%', height: 160, borderRadius: 12, backgroundColor: '#E7EFFF', marginBottom: 10 },

  // Star button
  favBtn: {
    position: 'absolute',
    right: 14,
    top: 14,
    zIndex: 2,
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(255,255,255,0.9)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  title: { fontSize: 18, fontWeight: '900', color: COLORS.text, marginBottom: 4 },
  row: { flexDirection: 'row', alignItems: 'center', marginBottom: 4 },
  rowIcon: { marginRight: 8 },
  rowText: { flex: 1, color: COLORS.subtext, fontSize: 15.5 },

  priceFooter: { marginTop: 10, borderTopWidth: 1, borderTopColor: COLORS.border, paddingTop: 10, alignItems: 'flex-end' },
  pricePill: { flexDirection: 'row', alignItems: 'baseline', borderRadius: 10, paddingVertical: 8, paddingHorizontal: 12 },
  pricePaid: { backgroundColor: COLORS.amberBg, borderWidth: 1, borderColor: COLORS.amberBorder },
  priceFree: { backgroundColor: COLORS.greenBg, borderWidth: 1, borderColor: COLORS.greenBorder },
  priceLabel: { fontSize: 12, color: '#6B7280', textTransform: 'uppercase', marginRight: 6, fontWeight: '700', letterSpacing: 0.4 },
  priceValue: { fontSize: 18, color: COLORS.primary, fontWeight: '900', marginRight: 4 },
  priceCurrency: { fontSize: 12, color: COLORS.primary, fontWeight: '900' },
  priceFreeText: { color: '#1C7F4E', fontWeight: '900', fontSize: 15 },

  loadMore: {
    alignSelf: 'center', backgroundColor: COLORS.primary,
    borderRadius: 12, paddingHorizontal: 16, paddingVertical: 10,
    flexDirection: 'row', gap: 6, alignItems: 'center', marginTop: 6,
  },
  loadMoreTxt: { color: '#fff', fontWeight: '900' },
});
