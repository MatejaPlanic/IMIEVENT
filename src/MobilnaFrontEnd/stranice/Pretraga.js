import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Image,
  ActivityIndicator,
  Keyboard,
  Platform
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { api, API_URL } from '../config'; // Import API URL from config
import SafeAreaWrapper from '../komponente/SafeAreaWrapper';

/** Paleta iz tvoje aplikacije */
const COLORS = {
  bg: '#F8FAFF',
  primary: '#4A628A',
  primarySoft: '#7BA7D7',
  accent: '#FFC15E',
  success: '#38C172',
  text: '#22324D',
  subtext: '#47516F',
  cardBorder: '#E6ECF6',
  chipBg: '#EEF3FF',
};

export default function SearchScreen({ navigation }) {
  const [termin, setTermin] = useState('');
  const [rezultati, setRezultati] = useState([]);
  const [loading, setLoading] = useState(false);
  const debounceRef = useRef();

  // ----- Helpers -----
  const safeToDate = (val) => {
    if (!val) return null;
    const s = typeof val === 'string' && val.length <= 10 ? `${val}T00:00:00` : val;
    const d = new Date(s);
    return isNaN(d) ? null : d;
  };

  const ddmmyyyy = (dateLike) => {
    const d = dateLike instanceof Date ? dateLike : safeToDate(dateLike);
    if (!d) return '';
    const dd = `${d.getDate()}`.padStart(2, '0');
    const mm = `${d.getMonth() + 1}`.padStart(2, '0');
    const yyyy = d.getFullYear();
    return `${dd}.${mm}.${yyyy}`;
  };

  /** od/do po POČETNIM datumima sesija */
  const rangeOdDo = (sesije) => {
    if (!sesije || !sesije.length) return '';
    const starts = sesije.map(s => safeToDate(s.datumPocetka || s.datum)).filter(Boolean);
    if (!starts.length) return '';
    const min = new Date(Math.min(...starts));
    const max = new Date(Math.max(...starts));
    const from = ddmmyyyy(min);
    const to = ddmmyyyy(max);
    return from === to ? from : `${from} — ${to}`;
  };

  const minCena = (karte) => {
    if (!karte || !karte.length) return { free: true, text: 'BESPLATNO' };
    const cene = karte.map(k => parseInt(k.cena) || 0);
    const min = Math.min(...cene);
    if (min <= 0) return { free: true, text: 'BESPLATNO' };
    let num; try { num = min.toLocaleString('sr-RS'); } catch { num = String(min); }
    return { free: false, text: num };
  };

  // bar jedna sesija danas ili kasnije?
  const hasUpcomingSession = (sesije, startOfToday) => {
    if (!Array.isArray(sesije) || sesije.length === 0) return false;
    return sesije.some(s => {
      const d = safeToDate(s.datumPocetka || s.datum);
      return d && d >= startOfToday; // danas 00:00 ili kasnije
    });
  };

  // Debounce pretraga + filtriranje proverenih događaja (samo oni sa budućim/današnjim sesijama)
  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (!termin.trim()) {
      setRezultati([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    debounceRef.current = setTimeout(() => {
      fetch(`${API_URL}/api/PretraziDogadjaje?termin=${encodeURIComponent(termin)}`)
        .then(res => res.json())
        .then(data => {
          const arr = Array.isArray(data) ? data : [];

          // start dana (lokalno vreme uređaja)
          const startOfToday = new Date();
          startOfToday.setHours(0, 0, 0, 0);

          // zadrži samo događaje sa bar jednom budućom/današnjom sesijom
          const filtered = arr.filter(ev => hasUpcomingSession(ev.sesije, startOfToday));
          setRezultati(filtered);
        })
        .catch(() => setRezultati([]))
        .finally(() => setLoading(false));
    }, 260);

    return () => clearTimeout(debounceRef.current);
  }, [termin]);

  // ----- Kartica -----
  const renderDogadjaj = ({ item }) => {
    const imageSource = item?.slike?.[0]
      ? { uri: `data:image/jpeg;base64,${item.slike[0].$binary?.base64 || item.slike[0]}` }
      : require('../assets/default.png');

    const datumTekst = rangeOdDo(item.sesije);
    const price = minCena(item.karte);

    return (
      <TouchableOpacity
        activeOpacity={0.9}
        style={styles.card}
        onPress={() => navigation.navigate('StranicaDogadjaj', { id: item.id, ...item })}
      >
        {/* 1) Slika */}
        <Image source={imageSource} style={styles.cover} />

        {/* 2) Naziv */}
        <Text style={styles.title} numberOfLines={2}>{item.naziv}</Text>

        {/* 3) Datum (red) */}
        <View style={styles.row}>
          <Ionicons name="calendar" size={16} color={COLORS.primary} style={styles.rowIcon} />
          <Text style={styles.rowText} numberOfLines={1}>
            {datumTekst || 'Datum nije poznat'}
          </Text>
        </View>

        {/* 4) Lokacija (red) */}
        <View style={styles.row}>
          <Ionicons name="location-sharp" size={16} color={COLORS.primary} style={styles.rowIcon} />
          <Text style={styles.rowText} numberOfLines={1}>
            {item.lokacija || 'Lokacija nije navedena'}
          </Text>
        </View>

        {/* 5) Cena od (footer) */}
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
    );
  };

  return (
    <SafeAreaWrapper style={styles.safe}>
      {/* Search bar */}
      <View style={styles.searchBar}>
        <Ionicons name="search" size={20} color="#9AA5BF" />
        <TextInput
          placeholder="Pretraži događaje..."
          style={styles.searchInput}
          value={termin}
          onChangeText={setTermin}
          placeholderTextColor="#B2BDD8"
          returnKeyType="search"
          onSubmitEditing={Keyboard.dismiss}
          autoFocus
        />
        {termin.length > 0 && (
          <TouchableOpacity onPress={() => { setTermin(''); setRezultati([]); }}>
            <Ionicons name="close-circle" size={20} color="#C7D0E6" />
          </TouchableOpacity>
        )}
      </View>

      {/* Lista */}
      {loading ? (
        <View style={styles.loading}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      ) : (
        <FlatList
          data={rezultati}
          keyExtractor={(item, idx) => item.id || `${idx}`}
          renderItem={renderDogadjaj}
          style={styles.list}
          contentContainerStyle={{ paddingBottom: 36, paddingTop: 8 }}
          ListEmptyComponent={
            termin.length > 0 ? (
              <View style={{ alignItems: 'center', marginTop: 36 }}>
                <Text style={{ color: "#9AA5BF", fontSize: 16 }}>Nema rezultata.</Text>
              </View>
            ) : null
          }
          keyboardShouldPersistTaps="handled"
        />
      )}
    </SafeAreaWrapper>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bg },

  // Search
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F5F8',
    borderRadius: 16,
    marginTop: Platform.OS === 'ios' ? 8 : 10,
    marginHorizontal: 16,
    paddingHorizontal: 14,
    paddingVertical: Platform.OS === 'ios' ? 11 : 9,
    borderWidth: 1,
    borderColor: '#E3EAF7',
    elevation: 2,
    shadowColor: '#B0B6C8',
    shadowOpacity: 0.08,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 6,
  },
  searchInput: {
    flex: 1,
    marginLeft: 8,
    fontSize: 16,
    color: COLORS.text,
    paddingVertical: 0,
  },

  list: { flex: 1, backgroundColor: COLORS.bg },
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center', marginTop: 30 },

  // Kartica (vertikalni layout)
  card: {
    backgroundColor: '#fff',
    marginHorizontal: 12,
    marginVertical: 10,
    borderRadius: 18,
    padding: 12,
    elevation: 2,
    shadowColor: '#7BA7D7',
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 3 },
    shadowRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
  },
  cover: {
    width: '100%',
    height: 160,
    borderRadius: 12,
    backgroundColor: '#E7EFFF',
    marginBottom: 10,
  },

  title: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 6,
  },

  row: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  rowIcon: { marginRight: 8 },
  rowText: {
    flex: 1,
    color: COLORS.subtext,
    fontSize: 15.5,
  },

  // Cena footer
  priceFooter: {
    marginTop: 10,
    borderTopWidth: 1,
    borderTopColor: COLORS.cardBorder,
    paddingTop: 10,
    alignItems: 'flex-end',
  },
  pricePill: {
    flexDirection: 'row',
    alignItems: 'baseline',
    borderRadius: 10,
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  pricePaid: {
    backgroundColor: '#FFF3D6', // nežno od akcenta
    borderWidth: 1,
    borderColor: '#FFE0A6',
  },
  priceFree: {
    backgroundColor: '#E9F8EF',
    borderWidth: 1,
    borderColor: '#CBEFDB',
  },
  priceLabel: {
    fontSize: 12,
    color: '#6B7280',
    textTransform: 'uppercase',
    marginRight: 6,
    fontWeight: '600',
    letterSpacing: 0.4,
  },
  priceValue: {
    fontSize: 18,
    color: COLORS.primary,
    fontWeight: '700',
    marginRight: 4,
  },
  priceCurrency: {
    fontSize: 12,
    color: COLORS.primary,
    fontWeight: '700',
  },
  priceFreeText: {
    color: '#1C7F4E',
    fontWeight: '700',
    fontSize: 15,
  },
});
