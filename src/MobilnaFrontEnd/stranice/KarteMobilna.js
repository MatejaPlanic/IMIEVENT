// MojeKarte.js
import React, { useEffect, useMemo, useState } from 'react';
import {
  SafeAreaView,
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

// ❗ Fiks: nema dinamičkog require-a, time izbegavamo "Requiring unknown module 'undefined'"
// Ako dodaš QR biblioteku, samo odkomentariši sledeća 2 reda i koristi <QRCodeSvg /> umesto fallback-a:
//
// import QRCodeSvg from 'react-native-qrcode-svg';

const API_URL = 'http://192.168.1.3:5167';

// Paleta iz tvoje app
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

// Default slika (remote placeholder da ne koristimo require() nad asset-om)
const DEFAULT_IMG = {
  uri: 'https://images.unsplash.com/photo-1464983953574-0892a716854b?auto=format&fit=crop&w=900&q=60',
};

// ---------- Helperi ----------
const pad2 = (n) => String(n).padStart(2, '0');
const parseDateSafe = (s) => {
  if (!s) return null;
  try {
    if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return new Date(s + 'T00:00:00');
    return new Date(s);
  } catch {
    return null;
  }
};
const fmtDDMMYYYY = (d) => (d ? `${pad2(d.getDate())}/${pad2(d.getMonth() + 1)}/${d.getFullYear()}` : '');
const getDateRange = (list = []) => {
  const dates = (list || []).map(parseDateSafe).filter(Boolean);
  if (!dates.length) return { label: 'N/A', key: '0000-00-00' };
  dates.sort((a, b) => a - b);
  const min = dates[0];
  const max = dates[dates.length - 1];
  const label = min.getTime() === max.getTime()
    ? fmtDDMMYYYY(min)
    : `${fmtDDMMYYYY(min)} – ${fmtDDMMYYYY(max)}`;
  const key = `${min.getFullYear()}-${pad2(min.getMonth() + 1)}-${pad2(min.getDate())}`;
  return { label, key, firstDate: min };
};

const normalizeTicket = (raw) => {
  if (!raw) return null;
  const datumOdrzavanja = raw.datumOdrzavanja || raw.DatumOdrzavanja || [];
  const vremeOdrzavanja = raw.vremeOdrzavanja || raw.VremeOdrzavanja || [];
  const { label: dateLabel, key: groupKey, firstDate } = getDateRange(datumOdrzavanja);

  let img = null;
  const b = raw.SlikaDogadjaja || raw.slikaDogadjaja;
  if (b && typeof b === 'string') {
    img = { uri: `data:image/jpeg;base64,${b}` };
  }

  return {
    id: raw.id || raw._id || raw.Id || raw.narudzbenica || '',
    nazivDogadjaja: raw.nazivDogadjaja || raw.NazivDogadjaja || 'Događaj',
    nazivKarte: raw.nazivKarte || raw.NazivKarte || 'Karta',
    lokacija: raw.lokacijaDogadjaja || raw.LokacijaDogadjaja || '',
    datumi: Array.isArray(datumOdrzavanja) ? datumOdrzavanja : [],
    vremena: Array.isArray(vremeOdrzavanja) ? vremeOdrzavanja : [],
    dateRangeLabel: dateLabel,
    groupKey,
    firstDate,
    narudzbenica: raw.narudzbenica || raw.Narudzbenica || raw.id || '',
    username: raw.username || raw.Username || '',
    slika: img,
    qrValue: (raw.narudzbenica || raw.id || '').toString(),
  };
};

const groupByDateAsc = (tickets) => {
  const map = new Map();
  tickets.forEach((t) => {
    const key = t.groupKey || '0000-00-00';
    if (!map.has(key)) map.set(key, []);
    map.get(key).push(t);
  });
  const orderedKeys = Array.from(map.keys()).sort(
    (a, b) => (parseDateSafe(a) || 0) - (parseDateSafe(b) || 0)
  );
  return orderedKeys.map((k) => ({
    key: k,
    label: k === '0000-00-00' ? 'Nepoznat datum' : fmtDDMMYYYY(parseDateSafe(k)),
    list: map.get(k).sort((a, b) => a.nazivDogadjaja.localeCompare(b.nazivDogadjaja)),
  }));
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

// ------------ Ekran -------------
export default function MojeKarte({ navigation }) {
  const [loading, setLoading] = useState(true);
  const [allTickets, setAllTickets] = useState([]);

  const [modalTicket, setModalTicket] = useState(null);
  const [showQR, setShowQR] = useState(false);

  const [filterOpen, setFilterOpen] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState('ALL');
  const [eventQuery, setEventQuery] = useState('');

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        setLoading(true);
        const token = await AsyncStorage.getItem('jwt_token');
        const res = await fetch(`${API_URL}/api/VratiKarte/Kupljene`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        if (!mounted) return;
        const normalized = (Array.isArray(data) ? data : [])
          .map(normalizeTicket)
          .filter(Boolean);
        setAllTickets(normalized);
      } catch (e) {
        Alert.alert('Greška', 'Neuspešno učitavanje karata.');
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
      allTickets.map((t) => ({ id: t.nazivDogadjaja, name: t.nazivDogadjaja })),
      (x) => x.id
    );
    return [{ id: 'ALL', name: 'Svi događaji' }, ...base];
  }, [allTickets]);

  const filteredTickets = useMemo(() => {
    let arr = allTickets;
    if (selectedEvent !== 'ALL') {
      arr = arr.filter((t) => t.nazivDogadjaja === selectedEvent);
    }
    if (eventQuery.trim()) {
      const q = eventQuery.trim().toLowerCase();
      arr = arr.filter((t) => t.nazivDogadjaja.toLowerCase().includes(q));
    }
    return arr;
  }, [allTickets, selectedEvent, eventQuery]);

  const grouped = useMemo(() => groupByDateAsc(filteredTickets), [filteredTickets]);

  const renderTicket = ({ item }) => (
    <TouchableOpacity
      style={styles.card}
      activeOpacity={0.85}
      onPress={() => {
        setModalTicket(item);
        setShowQR(false);
      }}
    >
      <Image
        source={item.slika ? item.slika : DEFAULT_IMG}
        style={styles.cardImg}
      />
      <View style={{ flex: 1, marginLeft: 12 }}>
        <Text style={styles.cardTitle} numberOfLines={1}>
          {item.nazivKarte}
        </Text>
        <Text style={styles.cardEvent} numberOfLines={1}>
          {item.nazivDogadjaja}
        </Text>

        <View style={styles.row}>
          <Icon name="calendar" size={15} color={C.sky} style={{ marginRight: 6 }} />
          <Text style={styles.cardMeta} numberOfLines={1}>
            {item.dateRangeLabel}
          </Text>
        </View>
        <View style={styles.row}>
          <Icon name="location-sharp" size={15} color={C.primary} style={{ marginRight: 6 }} />
          <Text style={styles.cardMeta} numberOfLines={1}>
            {item.lokacija || 'Lokacija nije navedena'}
          </Text>
        </View>
      </View>
      <Icon name="chevron-forward" size={20} color="#8aa0c3" />
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <SafeAreaView style={[styles.safe, { alignItems: 'center', justifyContent: 'center' }]}>
        <ActivityIndicator size="large" color={C.primary} />
        <Text style={{ marginTop: 8, color: C.primary }}>Učitavanje…</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      {/* HEADER */}
      <View style={styles.headerRow}>
        <TouchableOpacity onPress={() => navigation?.goBack?.()} style={styles.backBtn}>
          <Icon name="arrow-back" size={28} color={C.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Moje karte</Text>
        <TouchableOpacity onPress={() => setFilterOpen(true)} style={styles.filterBtn}>
          <Icon name="funnel-outline" size={22} color={C.primary} />
        </TouchableOpacity>
      </View>

      {/* LISTA GRUPISANO PO DATUMU */}
      {grouped.length === 0 ? (
        <View style={{ padding: 18 }}>
          <Text style={{ color: '#777', textAlign: 'center' }}>
            Nema karata za prikaz.
          </Text>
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
                keyExtractor={(it) => it.id || Math.random().toString()}
                renderItem={renderTicket}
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
                placeholder="Pretraži događaj…"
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
                      style={[
                        styles.eventRow,
                        active && { backgroundColor: C.chip, borderColor: C.primary },
                      ]}
                      activeOpacity={0.8}
                    >
                      <View style={[styles.radio, active && styles.radioActive]}>
                        {active && <View style={styles.radioDot} />}
                      </View>
                      <Text style={[styles.eventName, active && { color: C.primary, fontWeight: '700' }]}>{ev.name}</Text>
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
              <TouchableOpacity
                onPress={() => setFilterOpen(false)}
                style={styles.actionPrimary}
                activeOpacity={0.85}
              >
                <Text style={styles.actionPrimaryText}>Primeni</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* MODAL DETALJI KARTE */}
      <Modal
        visible={!!modalTicket}
        transparent
        animationType="fade"
        onRequestClose={() => setModalTicket(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.ticketBox}>
            {/* TOP BAR – X više ne preklapa sliku */}
            <View style={styles.modalTopBar}>
              <TouchableOpacity
                onPress={() => setModalTicket(null)}
                style={styles.modalCloseBtn}
                activeOpacity={0.8}
              >
                <Icon name="close" size={20} color={C.primary} />
              </TouchableOpacity>
            </View>

            {modalTicket && (
              <>
                <Image
                  source={modalTicket.slika ? modalTicket.slika : DEFAULT_IMG}
                  style={styles.modalImg}
                />
                <Text style={styles.modalEvent}>{modalTicket.nazivDogadjaja}</Text>
                <View style={styles.kartaChip}>
                  <Icon name="ticket-outline" size={14} color={C.primary} />
                  <Text style={styles.kartaChipText}>{modalTicket.nazivKarte}</Text>
                </View>

                <View style={{ width: '100%', marginTop: 10 }}>
                  <View style={styles.detailRow}>
                    <Icon name="calendar" size={16} color={C.sky} style={{ marginRight: 6 }} />
                    <Text style={styles.detailText}>{modalTicket.dateRangeLabel}</Text>
                  </View>
                  {modalTicket.vremena?.length > 0 && (
                    <View style={styles.detailRow}>
                      <Icon name="time-outline" size={16} color={C.sky} style={{ marginRight: 6 }} />
                      <Text style={styles.detailText}>
                        {modalTicket.vremena.join('  •  ')}
                      </Text>
                    </View>
                  )}
                  <View style={styles.detailRow}>
                    <Icon name="location-sharp" size={16} color={C.primary} style={{ marginRight: 6 }} />
                    <Text style={styles.detailText}>{modalTicket.lokacija || 'Lokacija nije navedena'}</Text>
                  </View>
                  {!!modalTicket.narudzbenica && (
                    <View style={styles.detailRow}>
                      <Icon name="document-text-outline" size={16} color={C.primary} style={{ marginRight: 6 }} />
                      <Text style={styles.detailText}>Narudžbenica: {modalTicket.narudzbenica}</Text>
                    </View>
                  )}
                </View>

                {/* QR i PDF dugmad */}
                <View style={styles.modalActions}>
                  <TouchableOpacity
                    onPress={() => setShowQR((s) => !s)}
                    style={styles.qrBtn}
                    activeOpacity={0.85}
                  >
                    <Icon name="qr-code-outline" size={18} color="#fff" />
                    <Text style={styles.qrBtnText}>{showQR ? 'Sakrij QR' : 'Prikaži QR'}</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    onPress={() => Alert.alert('Info', 'Sačuvaj kao PDF – u pripremi.')}
                    style={styles.pdfBtn}
                    activeOpacity={0.85}
                  >
                    <Icon name="download-outline" size={18} color={C.primary} />
                    <Text style={styles.pdfBtnText}>Sačuvaj kao PDF</Text>
                  </TouchableOpacity>
                </View>

                {/* QR prikaz */}
                {showQR && (
                  <View style={styles.qrWrap}>
                    {/* Ako dodaš biblioteku, koristi ovo: */}
                    {/* <QRCodeSvg value={modalTicket.qrValue || modalTicket.id || 'ticket'} size={180} /> */}
                    {/* Fallback bez biblioteke: */}
                    <View style={styles.qrFallback}>
                      <Icon name="qr-code-outline" size={26} color={C.primary} />
                      <Text style={{ color: C.primary, marginTop: 6, fontWeight: '700' }}>
                        QR modul nije instaliran
                      </Text>
                      <Text style={{ color: C.subtext, marginTop: 2, textAlign: 'center' }}>
                        ID: {modalTicket.qrValue || modalTicket.id || 'N/A'}
                      </Text>
                      <Text style={{ color: '#7b88aa', marginTop: 8, fontSize: 12 }}>
                        (npm i react-native-qrcode-svg)
                      </Text>
                    </View>
                  </View>
                )}
              </>
            )}
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

// --------------- STYLES ---------------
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
    marginBottom: 2,
  },
  cardEvent: {
    color: C.primary,
    fontSize: 14.2,
    marginBottom: 4,
  },
  row: { flexDirection: 'row', alignItems: 'center', marginTop: 1 },
  cardMeta: { color: C.subtext, fontSize: 13.5 },

  // Filter modal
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
  radioActive: {
    borderColor: C.primary,
  },
  radioDot: {
    width: 8,
    height: 8,
    borderRadius: 6,
    backgroundColor: C.primary,
  },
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
  actionGhostText: {
    color: C.primary,
    fontWeight: '700',
  },
  actionPrimary: {
    backgroundColor: C.primary,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 12,
  },
  actionPrimaryText: {
    color: '#fff',
    fontWeight: '700',
  },

  // Ticket modal
  ticketBox: {
    backgroundColor: C.card,
    borderRadius: 18,
    width: '92%',
    padding: 16,
    borderWidth: 1,
    borderColor: '#e6ebf5',
    shadowColor: '#445084',
    shadowOpacity: 0.13,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 16,
    elevation: 7,
    alignItems: 'center',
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
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 6,
  },
  detailText: {
    color: C.subtext,
    fontSize: 15,
  },
  modalActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 14,
  },
  qrBtn: {
    backgroundColor: C.primary,
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  qrBtnText: { color: '#fff', fontWeight: '700' },
  pdfBtn: {
    backgroundColor: C.soft,
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  pdfBtnText: { color: C.primary, fontWeight: '700' },

  qrWrap: {
    marginTop: 12,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#EDF1FA',
    borderRadius: 14,
    padding: 16,
  },
  qrFallback: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
});
