import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, ScrollView, StyleSheet, TouchableOpacity,
  Dimensions, Platform, Modal, useColorScheme, Alert
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import AsyncStorage from '@react-native-async-storage/async-storage';
import KarticaPocetna from '../komponente/KarticaPocetna';
import { Ionicons } from '@expo/vector-icons';
import { API_URL } from '../config';
import SafeAreaWrapper from '../komponente/SafeAreaWrapper';
import TopHeader from '../komponente/TopHeader';
const { width } = Dimensions.get('window');
const CARD_WIDTH = 260;
const SR_MESECI = [
  'Januar', 'Februar', 'Mart', 'April', 'Maj', 'Jun',
  'Jul', 'Avgust', 'Septembar', 'Oktobar', 'Novembar', 'Decembar'
];

/* ----------------- Helpers ----------------- */
function formatDatumLat(dt) {
  if (!dt) return '';
  const d = typeof dt === 'string' ? new Date(dt + 'T00:00:00') : dt;
  return `${d.getDate()}. ${SR_MESECI[d.getMonth()]} ${d.getFullYear()}.`;
}
function formatMonthTitle(date) { return `${SR_MESECI[date.getMonth()]} ${date.getFullYear()}`; }
function addMonths(date, count) { return new Date(date.getFullYear(), date.getMonth() + count, 1); }
function generateCalendarDays(date) {
  let start = new Date(date.getFullYear(), date.getMonth(), 1);
  let dayOfWeek = start.getDay();
  if (dayOfWeek === 0) dayOfWeek = 7;
  start.setDate(start.getDate() - (dayOfWeek - 1));
  let days = [];
  for (let i = 0; i < 42; i++) {
    let d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
    days.push(d);
  }
  return days;
}
function isSameMonth(a, b) { return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth(); }
function isToday(date) {
  let now = new Date();
  return now.getDate() === date.getDate() && now.getMonth() === date.getMonth() && now.getFullYear() === date.getFullYear();
}
function formatDayStr(d) {
  const month = `${d.getMonth() + 1}`.padStart(2, '0');
  const day = `${d.getDate()}`.padStart(2, '0');
  return `${d.getFullYear()}-${month}-${day}`;
}
function getMinimalPrice(dogadjaj) {
  let cene = [];
  if (dogadjaj.karte && typeof dogadjaj.karte === 'object') {
    const karteArr = Array.isArray(dogadjaj.karte) ? dogadjaj.karte : Object.values(dogadjaj.karte);
    cene = karteArr.map(k => (k && !isNaN(parseInt(k.cena)) ? parseInt(k.cena) : null)).filter(x => x !== null && !isNaN(x));
  } else if (dogadjaj.karta && dogadjaj.karta.cena) {
    cene = [parseInt(dogadjaj.karta.cena) || 0];
  }
  if (cene.length === 0) return 'Besplatno';
  let min = Math.min(...cene.filter(c => !isNaN(c)));
  return min > 0 ? `${min} RSD` : 'Besplatno';
}
function isPastDate(date) {
  const today = new Date(); today.setHours(0,0,0,0);
  return date < today;
}
const getId = (d) => {
  const raw = d?.id ?? d?.Id ?? d?._id ?? d?.ID ?? d?.dogadjajId ?? d?.DogadjajId;
  return raw != null ? String(raw) : '';
};
/* ------------------------------------------- */

export default function KalendarMobilni({ navigation }) {
  const scheme = useColorScheme();
  const colors = scheme === 'dark'
    ? {
        background: '#121212',
        card: '#1E1E1E',
        text: '#FFFFFF',
        subtext: '#AAAAAA',
        primary: '#4A90E2',
        dot: '#4A90E2',
        disabled: '#333333',
        modalBg: '#1E1E1E'
      }
    : {
        background: '#F8FAFF',
        card: '#FFFFFF',
        text: '#324060',
        subtext: '#9EA7C5',
        primary: '#4A628A',
        dot: '#4A628A',
        disabled: '#F1F3F8',
        modalBg: '#FFFFFF'
      };

  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [dogadjajiPoDanu, setDogadjajiPoDanu] = useState({});
  const [sviDogadjaji, setSviDogadjaji] = useState({});
  const [izabraniDan, setIzabraniDan] = useState(null);
  const [showMonthPicker, setShowMonthPicker] = useState(false);
  const [selectedMonth, setSelectedMonth] = useState(currentMonth.getMonth());
  const [selectedYear, setSelectedYear] = useState(currentMonth.getFullYear());
  const [onlyFollowing, setOnlyFollowing] = useState(false);

  // ✅ Omiljeni ID-jevi (stringovi)
  const [omiljeniDogadjaji, setOmiljeniDogadjaji] = useState([]);

  // Dohvati omiljene ID-jeve
  const fetchFavoritesIds = useCallback(async () => {
    try {
      const token = await AsyncStorage.getItem('jwt_token');
      if (!token) { setOmiljeniDogadjaji([]); return; }
      const res = await fetch(`${API_URL}/api/OmiljeniDogadjaji/VratiOmiljene`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const ids = await res.json();
      if (Array.isArray(ids)) {
        setOmiljeniDogadjaji(ids.map(x => String(x)));
      } else {
        setOmiljeniDogadjaji([]);
      }
    } catch {
      setOmiljeniDogadjaji([]);
    }
  }, []);

  // Toggle omiljeni — potpis (dogadjajId, noviStatus) kao u KarticaPocetna
  const handleToggleOmiljeni = useCallback(async (dogadjajId, noviStatus) => {
    const id = String(dogadjajId || '');
    if (!id) return;
    try {
      const token = await AsyncStorage.getItem('jwt_token');
      if (!token) {
        Alert.alert('Prijava', 'Morate biti prijavljeni da biste menjali omiljene.');
        return;
      }
      if (noviStatus) {
        const res = await fetch(`${API_URL}/api/OmiljeniDogadjaji/Dodaj?dogadjajId=${encodeURIComponent(id)}`, {
          method: 'POST', headers: { Authorization: `Bearer ${token}` }
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        setOmiljeniDogadjaji(prev => (prev.includes(id) ? prev : [...prev, id]));
      } else {
        const res = await fetch(`${API_URL}/api/OmiljeniDogadjaji/UkloniOmiljeni?dogadjajId=${encodeURIComponent(id)}`, {
          method: 'DELETE', headers: { Authorization: `Bearer ${token}` }
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        setOmiljeniDogadjaji(prev => prev.filter(x => x !== id));
      }
    } catch (e) {
      Alert.alert('Greška', e?.message || 'Nije uspelo menjanje omiljenih.');
    }
  }, []);

  // Fetch kalendarskih podataka za izabrani mesec (+ filter onlyFollowing)
  useEffect(() => {
    const run = async () => {
      const godina = currentMonth.getFullYear();
      const mesec = currentMonth.getMonth() + 1;
      const token = await AsyncStorage.getItem('jwt_token');
      const headers = { 'Content-Type': 'application/json' };
      if (token) headers.Authorization = `Bearer ${token}`;

      try {
        const res = await fetch(`${API_URL}/api/DodajDatume/Mesec`, {
          method: 'POST',
          headers,
          body: JSON.stringify({ godina, mesec, isPratimChecked: onlyFollowing }),
        });
        const data = await res.json();
        const mapaBroja = {};
        const mapaSvih = {};
        for (const d of data || []) {
          mapaBroja[d.datum] = d.dogadjaji.length;
          mapaSvih[d.datum] = d.dogadjaji;
        }
        setDogadjajiPoDanu(mapaBroja);
        setSviDogadjaji(mapaSvih);
        setIzabraniDan(null);
      } catch (e) {
        setDogadjajiPoDanu({});
        setSviDogadjaji({});
        setIzabraniDan(null);
      }
    };
    run();
  }, [currentMonth, onlyFollowing]);

  // Učitaj favorite ID-jeve na mount i kad se promeni mesec/filter
  useEffect(() => { fetchFavoritesIds(); }, [fetchFavoritesIds, currentMonth, onlyFollowing]);

  const calendarDays = generateCalendarDays(currentMonth);

  return (
    <SafeAreaWrapper style={{ flex: 1, backgroundColor: colors.background, paddingTop: Platform.OS === 'ios' ? 55 : 22 }}>
      {/* Header */}
      <TopHeader
      title="Kalendar"
      onBack={() => navigation.goBack()}
      right={<View style={{ width: 38 }} /> } // ili bilo šta
      />
      <View style={[styles.headerRow, { backgroundColor: colors.background }]}>
        <TouchableOpacity onPress={() => setCurrentMonth(addMonths(currentMonth, -1))} style={styles.headerBtnIcon}>
          <Ionicons name="chevron-back" size={27} color={colors.primary} />
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => {
            setSelectedMonth(currentMonth.getMonth());
            setSelectedYear(currentMonth.getFullYear());
            setShowMonthPicker(true);
          }}
        >
          <Text style={[styles.headerTitle, { color: colors.primary }]}>{formatMonthTitle(currentMonth)}</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => setCurrentMonth(addMonths(currentMonth, 1))} style={styles.headerBtnIcon}>
          <Ionicons name="chevron-forward" size={27} color={colors.primary} />
        </TouchableOpacity>
      </View>

      {/* FILTER: samo koje pratim */}
      <View style={styles.filterRow}>
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={() => setOnlyFollowing(v => !v)}
          style={[
            styles.filterChip,
            { borderColor: colors.primary },
            onlyFollowing && { backgroundColor: scheme === 'dark' ? '#19304a' : '#EAF1FF' }
          ]}
        >
          <Ionicons
            name={onlyFollowing ? 'people' : 'people-outline'}
            size={16}
            color={colors.primary}
            style={{ marginRight: 6 }}
          />
          <Text style={[styles.filterTxt, { color: colors.primary }]}>Događaji korisnika koje pratim</Text>
        </TouchableOpacity>
      </View>

      {/* Popup Month-Year Picker */}
      <Modal visible={showMonthPicker} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: colors.modalBg }]}>
            <Text style={[styles.modalTitle, { color: colors.text }]}>Izaberi mesec i godinu</Text>

            <Picker
              selectedValue={selectedMonth}
              style={{ width: 200, color: colors.text }}
              dropdownIconColor={colors.text}
              onValueChange={(itemValue) => setSelectedMonth(itemValue)}
            >
              {SR_MESECI.map((m, i) => (<Picker.Item label={m} value={i} key={i} color={colors.text} />))}
            </Picker>

            <Picker
              selectedValue={selectedYear}
              style={{ width: 200, color: colors.text }}
              dropdownIconColor={colors.text}
              onValueChange={(itemValue) => setSelectedYear(itemValue)}
            >
              {Array.from({ length: 10 }, (_, i) => selectedYear - 5 + i).map((y) => (
                <Picker.Item label={String(y)} value={y} key={y} color={colors.text} />
              ))}
            </Picker>

            <TouchableOpacity
              style={[styles.confirmButton, { backgroundColor: colors.primary }]}
              onPress={() => {
                setCurrentMonth(new Date(selectedYear, selectedMonth, 1));
                setShowMonthPicker(false);
              }}
            >
              <Text style={{ color: '#fff', fontWeight: 'bold' }}>Potvrdi</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.confirmButton, { backgroundColor: colors.disabled, marginTop: 6 }]}
              onPress={() => setShowMonthPicker(false)}
            >
              <Text style={{ color: colors.text }}>Otkaži</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Day Names */}
      <View style={styles.dayNamesRow}>
        {['Ned', 'Pon', 'Uto', 'Sre', 'Čet', 'Pet', 'Sub'].map((dan) => (
          <Text key={dan} style={[styles.dayName, { color: colors.subtext }]}>{dan}</Text>
        ))}
      </View>

      {/* Calendar Grid */}
      <View style={styles.grid}>
        {calendarDays.map((d, idx) => {
          const danStr = formatDayStr(d);
          const brojDogadjaja = dogadjajiPoDanu[danStr] || 0;
          const aktivan = isSameMonth(d, currentMonth);
          const today = isToday(d);
          const selected = izabraniDan === danStr;
          const disabled = isPastDate(d);

          return (
            <TouchableOpacity
              key={idx}
              onPress={() => {
                if (brojDogadjaja > 0 && aktivan && !disabled) setIzabraniDan(danStr);
                else setIzabraniDan(null);
              }}
              style={[
                styles.dayCell,
                { backgroundColor: colors.card },
                !aktivan && { backgroundColor: colors.disabled },
                disabled && { backgroundColor: colors.disabled },
                today && {
                  borderWidth: 2,
                  borderColor: colors.primary,
                  backgroundColor: scheme === 'dark' ? '#1f2a3a' : '#e7f2ff'
                },
                selected && { backgroundColor: colors.primary }
              ]}
              activeOpacity={brojDogadjaja > 0 && aktivan && !disabled ? 0.7 : 1}
            >
              <Text
                style={[
                  styles.dayText,
                  { color: colors.text },
                  !aktivan && { color: colors.subtext },
                  disabled && { color: colors.subtext },
                  today && { color: colors.primary, fontWeight: 'bold' },
                  selected && { color: '#fff', fontWeight: 'bold' }
                ]}
              >
                {d.getDate()}
              </Text>
              {brojDogadjaja > 0 && aktivan && !disabled && (
                <View style={[styles.dot, { backgroundColor: selected ? '#fff' : colors.dot }]} />
              )}
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Event List */}
      {izabraniDan && (
        <View style={{ width: '100%', marginBottom: 16, marginTop: 5, flex: 1 }}>
          <Text style={[styles.sectionTitleCenter, { color: colors.primary }]}>
            Događaji za {formatDatumLat(izabraniDan)}
          </Text>
          {sviDogadjaji[izabraniDan] && sviDogadjaji[izabraniDan].length > 0 ? (
            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{ alignItems: 'center', paddingBottom: 18, paddingTop: 4 }}
              style={{ flexGrow: 1, width: '100%' }}
            >
              {sviDogadjaji[izabraniDan].map((dogadjaj, idx) => {
                const base64Image =
                  dogadjaj.slika
                    ? { uri: `data:image/jpeg;base64,${dogadjaj.slika}` }
                    : require('../assets/default.png');

                const price = getMinimalPrice(dogadjaj);
                const dateRange = formatDatumLat(izabraniDan);
                const dogId = getId(dogadjaj);
                const fav = !!(dogId && omiljeniDogadjaji.includes(dogId));

                return (
                  <View key={dogId || idx} style={{ width: CARD_WIDTH, marginBottom: 15, alignItems: 'center', alignSelf: 'center' }}>
                    <KarticaPocetna
                      backgroundImage={base64Image}
                      title={dogadjaj.naziv || dogadjaj.title || 'Dogadjaj'}
                      location={dogadjaj.lokacija || dogadjaj.location || ''}
                      dateRange={dateRange}
                      price={price}
                      onPress={() => dogId && navigation.navigate('StranicaDogadjaj', { id: dogId })}
                      // ✅ ključno: isti propovi kao svuda
                      dogadjajId={dogId}
                      omiljen={fav}
                      onToggleOmiljeni={handleToggleOmiljeni}
                    />
                  </View>
                );
              })}
            </ScrollView>
          ) : (
            <Text style={{ color: colors.subtext, marginTop: 16, fontSize: 16, textAlign: 'center' }}>
              Nema događaja za taj dan.
            </Text>
          )}
        </View>
      )}
    </SafeAreaWrapper>
  );
}

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    marginBottom: 7, paddingHorizontal: 14, paddingTop: 8,
  },
  headerTitle: { fontSize: 22, fontWeight: 'bold' },
  headerBtnIcon: { padding: 5, borderRadius: 13 },

  filterRow: { paddingHorizontal: 14, marginBottom: 6, marginTop: 2, flexDirection: 'row' },
  filterChip: {
    flexDirection: 'row', alignItems: 'center',
    paddingVertical: 8, paddingHorizontal: 12,
    borderRadius: 10, borderWidth: 1,
  },
  filterTxt: { fontWeight: '800' },

  dayNamesRow: { flexDirection: 'row', justifyContent: 'space-between', marginHorizontal: 10, marginBottom: 4 },
  dayName: { width: (width - 28) / 7, textAlign: 'center', fontSize: 16, fontWeight: 'bold' },

  grid: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: 10, marginBottom: 4 },
  dayCell: {
    width: (width - 28) / 7, height: 45,
    alignItems: 'center', justifyContent: 'center',
    borderRadius: 9, marginVertical: 1,
  },
  dayText: { fontSize: 18, fontWeight: '500' },
  dot: { width: 7, height: 7, borderRadius: 4, marginTop: 4 },

  sectionTitleCenter: { fontSize: 18, fontWeight: 'bold', marginBottom: 8, textAlign: 'center' },

  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' },
  modalContent: { padding: 20, borderRadius: 12, alignItems: 'center' },
  modalTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 10 },
  confirmButton: { paddingVertical: 8, paddingHorizontal: 20, borderRadius: 6, marginTop: 10 },
});
