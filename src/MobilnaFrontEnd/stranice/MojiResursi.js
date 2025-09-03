// MojiResursi.js
import React, { useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Image,
  Modal,
  TextInput,
  Platform,
  ActivityIndicator,
  Alert,
  ScrollView,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_URL } from '../config';
import SafeAreaWrapper from '../komponente/SafeAreaWrapper';

/* ------------- Tema / boje iste kao u MojeKarte ------------- */
const C = {
  bg: '#F8FAFF',
  card: '#fff',
  primary: '#4A628A',
  sky: '#7BA7D7',
  accent: '#FFC15E',
  border: '#E4E9F1',
  text: '#22324D',
  subtext: '#49558a',
  chip: '#EEF3FF',
  soft: '#EFF2F8',
};

const DEFAULT_IMG = {
  uri: 'https://images.unsplash.com/photo-1464983953574-0892a716854b?auto=format&fit=crop&w=900&q=60',
};

/* ---------------- Helpers (isti stil kao u MojeKarte) ---------------- */

const toImageDataUri = (val, fallbackMime = 'image/jpeg') => {
  if (!val) return null;
  if (typeof val === 'string') {
    if (val.startsWith('data:image/')) return val;
    if (/^[A-Za-z0-9+/=\s]+$/.test(val) && val.length > 100) {
      return `data:${fallbackMime};base64,${val.replace(/\s/g, '')}`;
    }
    return null;
  }
  if (val?.$binary?.base64) {
    return `data:${fallbackMime};base64,${String(val.$binary.base64)}`;
  }
  return null;
};

const uniqueBy = (arr, keyFn) => {
  const set = new Set();
  const out = [];
  for (const it of arr) {
    const k = keyFn(it);
    if (!set.has(k)) {
      set.add(k);
      out.push(it);
    }
  }
  return out;
};

// Bezbedan JSON parser – tretira 204/404/prazno telo kao []
const safeJson = async (res) => {
  if (res.status === 204 || res.status === 404) return [];
  const text = await res.text().catch(() => '');
  if (!text) return [];
  try {
    const parsed = JSON.parse(text);
    return parsed;
  } catch {
    return [];
  }
};

/* ---------------- Normalizacija usluge iz karte ---------------- */
/**
 * Prima raw kartu (bilo kog oblika korišćenog u app-u) i iz nje
 * izvlači niz usluga. Svakoj usluzi dodaje nazivDogadjaja da bismo
 * grupisali po događaju.
 */
const extractServicesFromTicket = (ticketRaw) => {
  if (!ticketRaw) return [];

  const nazivDogadjaja =
    ticketRaw.nazivDogadjaja || ticketRaw.NazivDogadjaja || 'Događaj';

  const rezerv =
    ticketRaw.rezervisaneUsluge ||
    ticketRaw.RezervisaneUsluge ||
    ticketRaw.usluge ||
    ticketRaw.Usluge ||
    ticketRaw.rezervisaniResursi ||
    ticketRaw.RezervisaniResursi ||
    [];

  if (!Array.isArray(rezerv) || rezerv.length === 0) return [];

  const normed = rezerv.map((u, idx) => {
    // fleksibilna polja
    const id =
      u?.id ?? u?.Id ?? u?._id ?? u?.uslugaId ?? u?.UslugaId ?? `${nazivDogadjaja}__${u?.naziv ?? u?.Naziv ?? idx}`;

    const naziv = u?.naziv ?? u?.Naziv ?? 'Usluga';
    const opis = u?.opis ?? u?.Opis ?? u?.description ?? u?.Description ?? '';
    const cena = Number(
      u?.cena ??
      u?.Cena ??
      u?.cenaUsluge ??
      u?.price ??
      u?.Price ??
      0
    ) || 0;

    // probamo nekoliko polja za sliku
    const slikaRaw =
      u?.slika ??
      u?.Slika ??
      u?.slikaBase64 ??
      u?.SlikaBase64 ??
      u?.image ??
      u?.Image ??
      null;

    const imgDataUri = toImageDataUri(slikaRaw, 'image/jpeg');
    const slika = imgDataUri ? { uri: imgDataUri } : null;

    return {
      serviceId: String(id),
      naziv,
      opis,
      cena,
      slika,
      eventName: nazivDogadjaja,
      // čuvamo i ceo original ako negde treba
      _raw: u,
    };
  });

  return normed;
};

/* ---------------- Grupisanje: po događaju, bez duplikata ---------------- */
/**
 * Grupisanje po eventu, a unutar eventa deduplikacija usluga:
 * - prioritetno po serviceId,
 * - ako id ne postoji/prazan, po "naziv".
 */
const groupByEventUnique = (allServices) => {
  const eventMap = new Map();

  for (const s of allServices) {
    if (!eventMap.has(s.eventName)) eventMap.set(s.eventName, []);
    eventMap.get(s.eventName).push(s);
  }

  const sections = [];
  for (const [eventName, list] of eventMap.entries()) {
    // prvo uniq po id
    let uniq = uniqueBy(list, (x) => x.serviceId || `naziv:${x.naziv}`);
    // zatim opet uniq po nazivu za slučajeve gde isti naziv ima više id-jeva
    uniq = uniqueBy(uniq, (x) => x.naziv.toLowerCase());

    // sortiranje lepše: po nazivu
    uniq.sort((a, b) => a.naziv.localeCompare(b.naziv, 'sr'));

    sections.push({
      key: eventName,
      label: eventName,
      list: uniq,
    });
  }

  // sort po nazivu događaja
  sections.sort((a, b) => a.label.localeCompare(b.label, 'sr'));
  return sections;
};

/* ---------------- Ekran ---------------- */

export default function MojiResursi({ navigation }) {
  const [loading, setLoading] = useState(true);
  const [allServices, setAllServices] = useState([]);

  const [filterOpen, setFilterOpen] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState('ALL');
  const [eventQuery, setEventQuery] = useState('');

  const [modalItem, setModalItem] = useState(null);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        setLoading(true);
        const token = await AsyncStorage.getItem('jwt_token');

        const res = await fetch(`${API_URL}/api/VratiKarte/Kupljene`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (!res.ok && res.status !== 204 && res.status !== 404) {
          const txt = await res.text().catch(() => '');
          throw new Error(txt || `HTTP ${res.status}`);
        }

        const data = await safeJson(res); // [] ako nema ništa
        if (!mounted) return;

        // izvuci sve usluge iz svih karata
        const services = (Array.isArray(data) ? data : [])
          .flatMap(extractServicesFromTicket)
          .filter(Boolean);

        setAllServices(services);
      } catch (e) {
        if (mounted) {
          Alert.alert('Greška', e?.message || 'Neuspešno učitavanje resursa.');
          setAllServices([]);
        }
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const allEvents = useMemo(() => {
    const base = uniqueBy(
      allServices.map((s) => ({ id: s.eventName, name: s.eventName })),
      (x) => x.id
    );
    return [{ id: 'ALL', name: 'Svi događaji' }, ...base];
  }, [allServices]);

  const filteredServices = useMemo(() => {
    let arr = allServices;
    if (selectedEvent !== 'ALL') {
      arr = arr.filter((s) => s.eventName === selectedEvent);
    }
    if (eventQuery.trim()) {
      const q = eventQuery.trim().toLowerCase();
      arr = arr.filter(
        (s) =>
          s.eventName.toLowerCase().includes(q) ||
          s.naziv.toLowerCase().includes(q) ||
          s.opis?.toLowerCase().includes(q)
      );
    }
    return arr;
  }, [allServices, selectedEvent, eventQuery]);

  // grupiši po eventu i dedupliraj po eventu
  const grouped = useMemo(() => groupByEventUnique(filteredServices), [filteredServices]);

  const renderService = ({ item }) => (
    <TouchableOpacity
      style={styles.card}
      activeOpacity={0.85}
      onPress={() => setModalItem(item)}
    >
      <Image source={item.slika ? item.slika : DEFAULT_IMG} style={styles.cardImg} />
      <View style={{ flex: 1, marginLeft: 12 }}>
        <Text style={styles.cardTitle} numberOfLines={1}>
          {item.naziv}
        </Text>

        <View style={[styles.eventChip]}>
          <Icon name="calendar-outline" size={14} color={C.primary} />
          <Text style={styles.eventChipText} numberOfLines={1}>
            {item.eventName}
          </Text>
        </View>

        {!!item.cena && item.cena > 0 && (
          <View style={styles.row}>
            <Icon name="pricetag-outline" size={15} color={C.sky} style={{ marginRight: 6 }} />
            <Text style={styles.cardMeta}>{Number(item.cena).toLocaleString('sr-RS')} RSD</Text>
          </View>
        )}
      </View>
      <Icon name="chevron-forward" size={20} color="#8aa0c3" />
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <SafeAreaWrapper style={[styles.safe, { alignItems: 'center', justifyContent: 'center' }]}>
        <ActivityIndicator size="large" color={C.primary} />
        <Text style={{ marginTop: 8, color: C.primary }}>Učitavanje…</Text>
      </SafeAreaWrapper>
    );
  }

  return (
    <SafeAreaWrapper style={styles.safe}>
      {/* HEADER */}
      <View style={styles.headerRow}>
        <TouchableOpacity onPress={() => navigation?.goBack?.()} style={styles.backBtn}>
          <Icon name="arrow-back" size={28} color={C.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Moji resursi</Text>
        <TouchableOpacity onPress={() => setFilterOpen(true)} style={styles.filterBtn}>
          <Icon name="funnel-outline" size={22} color={C.primary} />
        </TouchableOpacity>
      </View>

      {/* LISTA GRUPISANO PO DOGAĐAJU */}
      {grouped.length === 0 ? (
        <View style={{ padding: 18 }}>
          <Text style={{ color: '#777', textAlign: 'center' }}>Nema resursa za prikaz.</Text>
        </View>
      ) : (
        <FlatList
          data={grouped}
          keyExtractor={(sec) => sec.key}
          renderItem={({ item: section }) => (
            <View style={{ marginBottom: 14 }}>
              <View style={styles.dateHeader}>
                <Icon name="calendar" size={16} color={C.primary} style={{ marginRight: 6 }} />
                <Text style={styles.dateHeaderText}>{section.label}</Text>
              </View>
              <FlatList
                data={section.list}
                keyExtractor={(it) => it.serviceId || `${section.key}__${it.naziv}`}
                renderItem={renderService}
                scrollEnabled={false}
                ItemSeparatorComponent={() => <View style={{ height: 8 }} />}
                contentContainerStyle={{ paddingHorizontal: 12, paddingTop: 6 }}
              />
            </View>
          )}
          contentContainerStyle={{ paddingBottom: 24, paddingTop: 6 }}
        />
      )}

      {/* MODAL FILTER DOGAĐAJA */}
      <Modal
        visible={filterOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setFilterOpen(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.filterBox}>
            <View style={styles.filterTopBar}>
              <Text style={styles.filterTitle}>Filtriraj po događaju</Text>
              <TouchableOpacity onPress={() => setFilterOpen(false)} style={styles.modalCloseBtn}>
                <Icon name="close" size={20} color={C.primary} />
              </TouchableOpacity>
            </View>

            <View style={styles.searchWrap}>
              <Icon name="search" size={18} color="#99a6c7" />
              <TextInput
                style={styles.searchInput}
                placeholder="Pretraži događaj ili uslugu…"
                placeholderTextColor="#A7B3D1"
                value={eventQuery}
                onChangeText={setEventQuery}
                autoCapitalize="none"
              />
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingVertical: 6 }}>
              {allEvents
                .filter((e) => e.id === 'ALL' || e.name.toLowerCase().includes(eventQuery.toLowerCase()))
                .map((ev) => {
                  const active = selectedEvent === ev.id;
                  return (
                    <TouchableOpacity
                      key={ev.id}
                      onPress={() => setSelectedEvent(ev.id)}
                      style={[styles.eventRow, active && { backgroundColor: C.chip, borderColor: C.primary }]}
                      activeOpacity={0.8}
                    >
                      <View style={[styles.radio, active && styles.radioActive]}>
                        {active && <View style={styles.radioDot} />}
                      </View>
                      <Text style={[styles.eventName, active && { color: C.primary, fontWeight: '700' }]}>
                        {ev.name}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
            </ScrollView>

            <View style={styles.filterActions}>
              <TouchableOpacity
                onPress={() => {
                  setSelectedEvent('ALL');
                  setEventQuery('');
                }}
                style={[styles.actionGhost]}
              >
                <Text style={[styles.actionGhostText]}>Reset</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => setFilterOpen(false)} style={styles.actionPrimary} activeOpacity={0.85}>
                <Text style={styles.actionPrimaryText}>Primeni</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* MODAL DETALJI USLUGE */}
      <Modal
        visible={!!modalItem}
        transparent
        animationType="fade"
        onRequestClose={() => setModalItem(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.ticketBox}>
            <View style={styles.modalTopBar}>
              <TouchableOpacity onPress={() => setModalItem(null)} style={styles.modalCloseBtn} activeOpacity={0.8}>
                <Icon name="close" size={20} color={C.primary} />
              </TouchableOpacity>
            </View>

            {modalItem && (
              <>
                <Image source={modalItem.slika ? modalItem.slika : DEFAULT_IMG} style={styles.modalImg} />
                <Text style={styles.modalEvent}>{modalItem.naziv}</Text>

                <View style={styles.kartaChip}>
                  <Icon name="calendar-outline" size={14} color={C.primary} />
                  <Text style={styles.kartaChipText} numberOfLines={1}>
                    {modalItem.eventName}
                  </Text>
                </View>

                {!!modalItem.cena && modalItem.cena > 0 && (
                  <View style={[styles.detailRow, { marginTop: 10 }]}>
                    <Icon name="pricetag-outline" size={16} color={C.sky} style={{ marginRight: 6 }} />
                    <Text style={styles.detailText}>
                      {Number(modalItem.cena).toLocaleString('sr-RS')} RSD
                    </Text>
                  </View>
                )}

                {!!modalItem.opis && (
                  <View style={[styles.detailRow, { marginTop: 8 }]}>
                    <Icon name="information-circle-outline" size={16} color={C.sky} style={{ marginRight: 6 }} />
                    <Text style={[styles.detailText, { flex: 1 }]}>{modalItem.opis}</Text>
                  </View>
                )}

                {/* Ako želiš, možeš prikazati i RAW JSON usluge (debug):
                <ScrollView style={{ alignSelf:'stretch', marginTop: 8, maxHeight: 160 }}>
                  <Text style={{ fontSize: 12, color:'#6b7280' }}>
                    {JSON.stringify(modalItem._raw, null, 2)}
                  </Text>
                </ScrollView>
                */}
              </>
            )}
          </View>
        </View>
      </Modal>
    </SafeAreaWrapper>
  );
}

/* ---------------- Styles — preslikano iz MojeKarte ---------------- */
const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.bg },

  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: Platform.OS === 'ios' ? 8 : 6,
    paddingBottom: 10,
    paddingHorizontal: 14,
    backgroundColor: C.card,
    borderBottomWidth: 1,
    borderBottomColor: C.border,
  },
  backBtn: { padding: 4, borderRadius: 10 },
  filterBtn: { padding: 6, borderRadius: 10 },

  headerTitle: {
    fontSize: 21,
    color: C.primary,
    fontWeight: '700',
  },

  dateHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
    paddingHorizontal: 14,
  },
  dateHeaderText: {
    color: C.primary,
    fontWeight: '700',
    fontSize: 15,
    letterSpacing: 0.3,
  },

  card: {
    backgroundColor: C.card,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    borderWidth: 1,
    borderColor: '#EEF2F9',
    shadowColor: '#B0B6C8',
    shadowOpacity: 0.12,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 7,
    elevation: 2,
  },
  cardImg: {
    width: 62,
    height: 62,
    borderRadius: 10,
    backgroundColor: '#E7EFFF',
  },
  cardTitle: {
    color: C.text,
    fontSize: 16.2,
    fontWeight: '700',
    marginBottom: 6,
  },

  eventChip: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: C.chip,
    borderColor: '#e0e7ff',
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 9,
    marginBottom: 6,
  },
  eventChipText: {
    color: C.primary,
    fontWeight: '700',
    marginLeft: 6,
    fontSize: 12.8,
    maxWidth: 220,
  },

  row: { flexDirection: 'row', alignItems: 'center', marginTop: 1 },
  cardMeta: { color: C.subtext, fontSize: 13.5 },

  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(28,43,70,0.18)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 18,
  },

  filterBox: {
    backgroundColor: C.card,
    borderRadius: 16,
    width: '100%',
    maxWidth: 420,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e6ebf5',
    shadowColor: '#445084',
    shadowOpacity: 0.13,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 16,
    elevation: 6,
  },
  filterTopBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  filterTitle: { fontSize: 16.5, color: C.text, fontWeight: '700' },
  modalCloseBtn: {
    paddingVertical: 6,
    paddingHorizontal: 8,
    backgroundColor: C.soft,
    borderRadius: 12,
  },

  searchWrap: {
    marginTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F6FC',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#EDF1FA',
  },
  searchInput: {
    flex: 1,
    marginLeft: 8,
    color: C.text,
    fontSize: 15,
    paddingVertical: 0,
  },

  eventRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 11,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#ECF0F7',
    marginTop: 8,
  },
  radio: {
    width: 18,
    height: 18,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#B8C2DF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  radioActive: { borderColor: C.primary },
  radioDot: { width: 8, height: 8, borderRadius: 6, backgroundColor: C.primary },
  eventName: { color: C.text, fontSize: 15 },

  filterActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 14,
  },
  actionGhost: {
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 12,
    backgroundColor: C.soft,
  },
  actionGhostText: { color: C.primary, fontWeight: '700' },
  actionPrimary: {
    backgroundColor: C.primary,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 12,
  },
  actionPrimaryText: { color: '#fff', fontWeight: '700' },

  ticketBox: {
    backgroundColor: C.card,
    borderRadius: 18,
    width: '92%',
    maxWidth: 520,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e6ebf5',
    shadowColor: '#445084',
    shadowOpacity: 0.13,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 16,
    elevation: 7,
    alignItems: 'center',
    overflow: 'hidden',
  },
  modalTopBar: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  modalImg: {
    width: '100%',
    height: 170,
    borderRadius: 12,
    backgroundColor: '#E7EFFF',
    marginTop: 8,
  },
  modalEvent: {
    color: C.text,
    fontWeight: '700',
    fontSize: 18,
    marginTop: 12,
    textAlign: 'center',
  },
  kartaChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: C.chip,
    borderColor: '#e0e7ff',
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 9,
    marginTop: 8,
  },
  kartaChipText: {
    color: C.primary,
    fontWeight: '700',
    marginLeft: 6,
    fontSize: 13.5,
  },
  detailRow: { flexDirection: 'row', alignItems: 'center', marginTop: 6 },
  detailText: { color: C.subtext, fontSize: 15 },
});
