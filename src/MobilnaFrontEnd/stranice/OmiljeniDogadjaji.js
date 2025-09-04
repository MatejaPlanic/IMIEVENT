// screens/OmiljeniDogadjaji.js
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
  Easing,
  Platform,
  LayoutAnimation,
  UIManager,
} from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_URL } from '../config';
import { Animated as RNA } from 'react-native';
import Animated, { FadeInDown, FadeOutUp, LinearTransition } from 'react-native-reanimated';
import SafeAreaWrapper from '../komponente/SafeAreaWrapper';
if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

/* --------- Tema (isti set kao SviDogadjaji) --------- */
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

/* --------- Helpers (isti kao na SviDogadjaji) --------- */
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

const priceInfo = (item) => {
  const arr = Array.isArray(item?.karte) ? item.karte : (item?.karta ? [item.karta] : []);
  if (!arr.length) return { free: true, text: 'BESPLATNO' };
  const min = Math.min(...arr.map(k => parseInt(k.cena) || 0));
  if (min <= 0) return { free: true, text: 'BESPLATNO' };
  return { free: false, text: Number(min).toLocaleString('sr-RS') };
};

/* --------- Skeleton (vizuelno isto kao u SviDogadjaji) --------- */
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

/* --------- Kartica (identična UI kao na SviDogadjaji) --------- */
const Card = ({ item, index, onPress, favActive, onToggleFavorite }) => {
  const [ok, setOk] = useState(true);
  const src = ok ? coverSrc(item) : require('../assets/default.png');
  const datum = dateRangeText(item);
  const price = priceInfo(item);

  return (
    <Animated.View
      entering={FadeInDown.delay(index * 40).springify().damping(16)}
      exiting={FadeOutUp.duration(120)}
      layout={LinearTransition}
    >
      <TouchableOpacity activeOpacity={0.9} style={styles.card} onPress={onPress}>
        <Image source={src} style={styles.cover} onError={() => setOk(false)} />

        {/* zvezdica */}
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

export default function OmiljeniDogadjaji() {
  const navigation = useNavigation();
  const [loading, setLoading] = useState(true);
  const [dogadjaji, setDogadjaji] = useState([]);
  const [omiljeniDogadjaji, setOmiljeniDogadjaji] = useState([]);

  // učitaj omiljene događaje + listu ID-jeva (ista logika kao SviDogadjaji)
  const fetchOmiljeni = useCallback(async () => {
    setLoading(true);
    try {
      const token = await AsyncStorage.getItem('jwt_token');
      if (!token) {
        setDogadjaji([]);
        setOmiljeniDogadjaji([]);
        return;
      }
      // kompletni objekti
      const res = await fetch(`${API_URL}/api/OmiljeniDogadjaji/VratiOmiljeneDogadjaje`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      const arr = Array.isArray(data) ? data : [];
      setDogadjaji(arr);

      // lista ID-jeva
      try {
        const resIds = await fetch(`${API_URL}/api/OmiljeniDogadjaji/VratiOmiljene`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        const ids = await resIds.json();
        setOmiljeniDogadjaji(Array.isArray(ids) ? ids : arr.map(it => getId(it)).filter(Boolean));
      } catch {
        setOmiljeniDogadjaji(arr.map(it => getId(it)).filter(Boolean));
      }
    } catch {
      setDogadjaji([]);
      setOmiljeniDogadjaji([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(useCallback(() => { fetchOmiljeni(); }, [fetchOmiljeni]));

  // toggle (identično kao u SviDogadjaji)
  const handleToggleOmiljeni = useCallback(async (dogadjajId, noviStatus) => {
    try {
      const token = await AsyncStorage.getItem('jwt_token');
      if (!token) return;

      if (noviStatus) {
        // Dodaj u omiljene
        await fetch(`${API_URL}/api/OmiljeniDogadjaji/Dodaj?dogadjajId=${dogadjajId}`, {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` }
        });
        setOmiljeniDogadjaji(prev => prev.includes(dogadjajId) ? prev : [...prev, dogadjajId]);
      } else {
        // Ukloni iz omiljenih
        await fetch(`${API_URL}/api/OmiljeniDogadjaji/UkloniOmiljeni?dogadjajId=${dogadjajId}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${token}` }
        });
        setOmiljeniDogadjaji(prev => prev.filter(id => id !== dogadjajId));
        // Pošto smo na listi "Omiljeni", ukloni karticu iz prikaza
        setDogadjaji(prev => prev.filter(d => getId(d) !== dogadjajId));
      }
    } catch {}
  }, []);

  const renderItem = ({ item, index }) => {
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
  };

  return (
    <SafeAreaWrapper style={styles.safe}>
      {/* Header */}
      <View style={styles.headerRow}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={26} color={COLORS.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Omiljeni događaji</Text>
        <View style={{ width: 38 }} />
      </View>

      {/* Lista kartica */}
      <FlatList
        data={loading && dogadjaji.length === 0 ? Array.from({ length: 6 }, (_, i) => ({ __sk: i })) : dogadjaji}
        keyExtractor={(it, idx) => it.__sk !== undefined ? `sk-${it.__sk}` : (getId(it) || `${idx}`)}
        renderItem={({ item, index }) => {
          if (item.__sk !== undefined) return <SkeletonCard />;
          return renderItem({ item, index });
        }}
        contentContainerStyle={{ paddingBottom: 36 }}
        ListEmptyComponent={
          !loading ? (
            <View style={{ alignItems: 'center', paddingTop: 24 }}>
              <Ionicons name="star-outline" size={26} color={COLORS.primarySoft} />
              <Text style={{ marginTop: 6, color: COLORS.subtext, fontWeight: '600' }}>
                Još nemaš omiljenih događaja
              </Text>
            </View>
          ) : null
        }
      />
    </SafeAreaWrapper>
  );
}

/* --------- Stilovi (preuzeto iz SviDogadjaji za kartice) --------- */
const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bg },

  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 15,
    paddingTop: 9,
    paddingBottom: 4,
    backgroundColor: COLORS.bg,
    borderBottomWidth: 1,
    borderBottomColor: '#E3E7F0',
    marginBottom: 4
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: COLORS.primary,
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

  // Kartice – identične kao u SviDogadjaji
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
});
