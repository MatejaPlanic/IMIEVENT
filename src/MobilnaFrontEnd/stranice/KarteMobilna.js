// MojeKarte.js
import React, { useEffect, useMemo, useRef, useState } from 'react';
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
  ScrollView,
  Animated,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_URL } from '../config';
import SafeAreaWrapper from '../komponente/SafeAreaWrapper';

import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { encode as btoa } from 'base-64';

const C = {
  bg: '#F8FAFF',
  card: '#FFFFFF',
  primary: '#4A628A',
  sky: '#7BA7D7',
  accent: '#FFC15E',
  border: '#E4E9F1',
  text: '#22324D',
  subtext: '#49558a',
  chip: '#EEF3FF',
  soft: '#EFF2F8',

  success: '#16a34a',
  successBg: '#EAF8EF',
  error: '#dc2626',
  errorBg: '#FBEAEA',
  shadow: '#445084',
};

const PDF_ROUTE = `${API_URL}/api/KupljenaKartaPdfKontroler`;

const DEFAULT_IMG = {
  uri: 'https://images.unsplash.com/photo-1464983953574-0892a716854b?auto=format&fit=crop&w=900&q=60',
};

/* ---------- Helpers ---------- */

const pad2 = (n) => String(n).padStart(2, '0');

const parseDateSafe = (s) => {
  if (!s || typeof s !== 'string') return null;
  try {
    const t = s.trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(t)) return new Date(`${t}T00:00:00`);
    if (/^\d{1,2}\.\d{1,2}\.\d{4}$/.test(t)) {
      const [dd, mm, yyyy] = t.split('.');
      return new Date(Number(yyyy), Number(mm) - 1, Number(dd));
    }
    const d = new Date(t);
    return isNaN(d.getTime()) ? null : d;
  } catch {
    return null;
  }
};

const fmtDDMMYYYY = (d) =>
  d ? `${pad2(d.getDate())}/${pad2(d.getMonth() + 1)}/${d.getFullYear()}` : '';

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
  return { label, key };
};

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

/* ---------- Normalizacija ---------- */

const normalizeTicket = (raw) => {
  if (!raw) return null;

  const datumOdrzavanja = raw.datumOdrzavanja || raw.DatumOdrzavanja || [];
  const vremeOdrzavanja = raw.vremeOdrzavanja || raw.VremeOdrzavanja || [];
  const sesije = raw.sesije || raw.Sesije || null;

  let dateLabel = 'N/A';
  let groupKey = '0000-00-00';
  let timeRangeLabel = '';

  // ovi nizovi će na kraju ići u objekat
  let datumi = Array.isArray(datumOdrzavanja) ? [...datumOdrzavanja] : [];
  let vremena = Array.isArray(vremeOdrzavanja) ? [...vremeOdrzavanja] : [];

  if (Array.isArray(datumOdrzavanja) && datumOdrzavanja.length) {
    const r = getDateRange(datumOdrzavanja);
    dateLabel = r.label;
    groupKey = r.key;

    if (vremena.length) {
      const times = vremena.filter(Boolean).map(String);
      timeRangeLabel = times.join('  •  ');
    }
  } else if (Array.isArray(sesije) && sesije.length) {
    const s0 = sesije[0] || {};
    const sk = sesije[sesije.length - 1] || {};

    // --- NOVO: iz sesija popuni datume/vremena ---
    if (s0?.datumPocetka) datumi.push(String(s0.datumPocetka));
    if (sk?.datumKraja && sk.datumKraja !== s0?.datumPocetka) {
      datumi.push(String(sk.datumKraja));
    }

    if (s0?.vremePocetka) vremena.push(String(s0.vremePocetka));
    if (sk?.vremeKraja && sk.vremeKraja !== s0?.vremePocetka) {
      vremena.push(String(sk.vremeKraja));
    }

    // label i grouping
    const dStart = parseDateSafe(s0?.datumPocetka);
    const dEnd   = parseDateSafe(sk?.datumKraja);
    if (dStart && dEnd) {
      dateLabel = dStart.getTime() === dEnd.getTime()
        ? fmtDDMMYYYY(dStart)
        : `${fmtDDMMYYYY(dStart)} – ${fmtDDMMYYYY(dEnd)}`;
      groupKey = `${dStart.getFullYear()}-${pad2(dStart.getMonth() + 1)}-${pad2(dStart.getDate())}`;
    } else if (dStart) {
      dateLabel = fmtDDMMYYYY(dStart);
      groupKey = `${dStart.getFullYear()}-${pad2(dStart.getMonth() + 1)}-${pad2(dStart.getDate())}`;
    }

    const tStart = (s0?.vremePocetka || '').trim();
    const tEnd   = (sk?.vremeKraja   || '').trim();
    if (tStart && tEnd && tStart !== tEnd) timeRangeLabel = `${tStart} – ${tEnd}`;
    else if (tStart) timeRangeLabel = tStart;
  }

  const picAny = raw.SlikaDogadjaja ?? raw.slikaDogadjaja ?? raw.Poster ?? raw.poster;
  const imgDataUri = toImageDataUri(picAny, 'image/jpeg');
  const img = imgDataUri ? { uri: imgDataUri } : null;

  const qrCode = raw.qrCode || raw.QrCode || raw.QRCode || '';
  const dbId = raw.id || raw.Id || raw._id || '';
  const narudzbenica = raw.narudzbenica || raw.Narudzbenica || '';
  const uiId = dbId || narudzbenica || '';

  return {
    id: uiId,
    dbId,
    nazivDogadjaja: raw.nazivDogadjaja || raw.NazivDogadjaja || 'Događaj',
    nazivKarte: raw.nazivKarte || raw.NazivKarte || 'Karta',
    lokacija: raw.lokacijaDogadjaja || raw.LokacijaDogadjaja || '',
    datumi,               // << sada postoji i kad imaš samo sesije
    vremena,              // << isto
    dateRangeLabel: dateLabel,
    timeRangeLabel,
    groupKey,
    narudzbenica,
    username: raw.username || raw.Username || '',
    slika: img,
    qrCode,
    qrValue: (narudzbenica || dbId || '').toString(),
    sesije: sesije || [], // može ti zatrebati kasnije
  };
};

/* ---------- Grupisanje ---------- */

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

/* ---------- PDF helper ---------- */

const arrayBufferToBase64 = (buffer) => {
  let binary = '';
  const bytes = new Uint8Array(buffer);
  for (let i = 0; i < bytes.byteLength; i++) binary += String.fromCharCode(bytes[i]);
  return btoa(binary);
};

const buildPreviewPayload = (t) => {
  // datumi/vremena iz polja
  let startDate = (t.datumi && t.datumi[0]) || '';
  let endDate   = (t.datumi && t.datumi.length > 1 && t.datumi[t.datumi.length - 1]) || '';

  let startTime = (t.vremena && t.vremena[0]) || '';
  let endTime   = (t.vremena && t.vremena.length > 1 && t.vremena[t.vremena.length - 1]) || '';

  // fallback: ako i dalje prazno, probaj da izvučeš iz sesije
  if ((!startDate || !endDate || !startTime || !endTime) && Array.isArray(t.sesije) && t.sesije.length) {
    const s0 = t.sesije[0] || {};
    const sk = t.sesije[t.sesije.length - 1] || {};
    startDate ||= s0?.datumPocetka || '';
    endDate   ||= sk?.datumKraja   || '';
    startTime ||= s0?.vremePocetka || '';
    endTime   ||= sk?.vremeKraja   || '';
  }

  // još jedan fallback za vreme (iz labela), čisto da bude robusno
  if (!startTime && t.timeRangeLabel) {
    const [a] = String(t.timeRangeLabel).split(' – ');
    if (a) startTime = a.trim();
  }
  if (!endTime && t.timeRangeLabel && t.timeRangeLabel.includes(' – ')) {
    const [, b] = String(t.timeRangeLabel).split(' – ');
    if (b) endTime = b.trim();
  }

  return {
    id: t.dbId || '',
    nazivDogadjaja: t.nazivDogadjaja || '',
    lokacijaDogadjaja: t.lokacija || '',
    nazivKarte: t.nazivKarte || '',
    username: t.username || '',
    narudzbenica: t.narudzbenica || '',
    idDogadjaja: '',
    qrCode: t.qrCode || '',
    sesije: [{ datumPocetka: startDate, vremePocetka: startTime, datumKraja: endDate, vremeKraja: endTime }],
  };
};

/* ---------- ANDROID SAF ---------- */

async function saveToDownloadsAndroid(srcFileUri, filename) {
  try {
    const SAF = FileSystem.StorageAccessFramework;
    const permissions = await SAF.requestDirectoryPermissionsAsync();
    if (!permissions.granted) {
      return { ok: false, reason: 'Folder nije izabran' };
    }
    const base64 = await FileSystem.readAsStringAsync(srcFileUri, {
      encoding: FileSystem.EncodingType.Base64,
    });
    const dest = await SAF.createFileAsync(permissions.directoryUri, filename, 'application/pdf');
    await FileSystem.writeAsStringAsync(dest, base64, { encoding: FileSystem.EncodingType.Base64 });
    return { ok: true, uri: dest };
  } catch (e) {
    return { ok: false, error: e?.message || 'SAF greška' };
  }
}

/* ========================================================= */

export default function MojeKarte({ navigation }) {
  const [loading, setLoading] = useState(true);
  const [allTickets, setAllTickets] = useState([]);

  const [modalTicket, setModalTicket] = useState(null);
  const [showQR, setShowQR] = useState(false);

  const [filterOpen, setFilterOpen] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState('ALL');
  const [eventQuery, setEventQuery] = useState('');

  const [savingPdf, setSavingPdf] = useState(false);
  const [isSharing, setIsSharing] = useState(false);
  const [isEmailing, setIsEmailing] = useState(false);

  /* --- Toast popup --- */
  const [toast, setToast] = useState({ visible: false, type: 'success', message: '' });
  const toastAnim = useRef(new Animated.Value(0)).current;

  const openToast = (message, type = 'success', duration = 2400) => {
    setToast({ visible: true, type, message });
    Animated.timing(toastAnim, { toValue: 1, duration: 220, useNativeDriver: true }).start(() => {
      setTimeout(() => {
        Animated.timing(toastAnim, { toValue: 0, duration: 220, useNativeDriver: true }).start(() => {
          setToast((t) => ({ ...t, visible: false }));
        });
      }, duration);
    });
  };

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

        const data = await safeJson(res);
        if (!mounted) return;

        const normalized = (Array.isArray(data) ? data : [])
          .map(normalizeTicket)
          .filter(Boolean);

        setAllTickets(normalized);
      } catch (e) {
        if (mounted) {
          setAllTickets([]);
          openToast(e?.message || 'Neuspešno učitavanje karata.', 'error', 3200);
        }
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => { mounted = false; };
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

  /* ---------- PDF ---------- */
  const saveTicketPdf = async (ticket) => {
    if (!ticket) return;

    const key =
      (ticket.dbId && String(ticket.dbId).trim()) ||
      (ticket.narudzbenica && String(ticket.narudzbenica).trim()) || '';

    const token = await AsyncStorage.getItem('jwt_token');
    const fileKey = key || 'preview';
    const fileName = `karta_${fileKey}.pdf`;
    const fileUri = `${FileSystem.documentDirectory}${fileName}`;

    try {
      setSavingPdf(true);
      let savedUri = null;

      if (key) {
        const url = `${PDF_ROUTE}/stampaj/${encodeURIComponent(key)}`;
        const res = await FileSystem.downloadAsync(url, fileUri, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.status === 200) {
          savedUri = res.uri;
        } else {
          const r = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
          if (r.status !== 404) {
            const txt = await r.text();
            throw new Error(txt || `Greška ${r.status}`);
          }
        }
      }

      if (!savedUri) {
        const payload = buildPreviewPayload(ticket);
        const r2 = await fetch(`${PDF_ROUTE}/preview`, {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        if (!r2.ok) {
          const txt = await r2.text();
          throw new Error(txt || `Greška ${r2.status}`);
        }
        const ab = await r2.arrayBuffer();
        const base64 = arrayBufferToBase64(ab);
        await FileSystem.writeAsStringAsync(fileUri, base64, { encoding: FileSystem.EncodingType.Base64 });
        savedUri = fileUri;
      }

      if (Platform.OS === 'android') {
        const res = await saveToDownloadsAndroid(savedUri, fileName);
        if (res.ok) openToast('PDF sačuvan u izabranom folderu.', 'success');
        else openToast('PDF sačuvan u aplikaciji (Files).', 'success');
      } else {
        openToast('PDF sačuvan u aplikaciji (Files).', 'success');
      }
    } catch (e) {
      openToast(e?.message || 'Neuspešno preuzimanje PDF-a.', 'error', 3200);
    } finally {
      setSavingPdf(false);
    }
  };

  /* ---------- Email (kao na webu: /posalji-sebi-preview) ---------- */
  const sendTicketEmail = async (ticket) => {
    if (!ticket) return;
    try {
      setIsEmailing(true);
      const token = await AsyncStorage.getItem('jwt_token');
      const payload = buildPreviewPayload(ticket);

      const res = await fetch(`${PDF_ROUTE}/posalji-sebi-preview`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const txt = await res.text().catch(() => '');
        throw new Error(txt || `Greška ${res.status}`);
      }

      const data = await res.json().catch(() => ({}));
      openToast(`Email poslat${data?.to ? ` na ${data.to}` : ''}.`, 'success');
    } catch (e) {
      openToast(e?.message || 'Neuspešno slanje emaila.', 'error', 3200);
    } finally {
      setIsEmailing(false);
    }
  };

  /* ---------- Share ---------- */
  const shareTicketPdf = async (ticket) => {
    if (!ticket) return;

    const key =
      (ticket.dbId && String(ticket.dbId).trim()) ||
      (ticket.narudzbenica && String(ticket.narudzbenica).trim()) || '';

    const token = await AsyncStorage.getItem('jwt_token');
    const fileKey = key || 'preview';
    const fileUri = `${FileSystem.cacheDirectory}karta_${fileKey}.pdf`;

    try {
      setIsSharing(true);
      let wrote = false;

      try {
        const payload = buildPreviewPayload(ticket);
        const res = await fetch(`${PDF_ROUTE}/preview`, {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        if (!res.ok) throw new Error(await res.text());
        const ab = await res.arrayBuffer();
        const base64 = arrayBufferToBase64(ab);
        await FileSystem.writeAsStringAsync(fileUri, base64, { encoding: FileSystem.EncodingType.Base64 });
        wrote = true;
      } catch (_) {
        if (key) {
          const url = `${PDF_ROUTE}/stampaj/${encodeURIComponent(key)}`;
          const d = await FileSystem.downloadAsync(url, fileUri, {
            headers: { Authorization: `Bearer ${token}` },
          });
          if (d.status !== 200) throw new Error(`Greška HTTP ${d.status}`);
          wrote = true;
        }
      }

      if (!wrote) throw new Error('Nije moguće pripremiti PDF za deljenje.');

      const canShare = await Sharing.isAvailableAsync();
      if (!canShare) {
        openToast('Deljenje nije dostupno. Sačuvaj pa podeli iz Files.', 'error', 3200);
        return;
      }

      await Sharing.shareAsync(fileUri, {
        UTI: 'com.adobe.pdf',
        mimeType: 'application/pdf',
        dialogTitle: 'Podeli kartu',
      });
    } catch (e) {
      openToast(e?.message || 'Neuspešno deljenje.', 'error', 3200);
    } finally {
      setIsSharing(false);
    }
  };

  /* ---------- UI ---------- */

  const renderTicket = ({ item }) => (
    <TouchableOpacity
      style={styles.card}
      activeOpacity={0.9}
      onPress={() => {
        setModalTicket(item);
        setShowQR(false);
      }}
    >
      <Image source={item.slika ? item.slika : DEFAULT_IMG} style={styles.cardImg} />
      <View style={{ flex: 1, marginLeft: 12 }}>
        <Text style={styles.cardTitle} numberOfLines={1}>{item.nazivKarte}</Text>
        <Text style={styles.cardEvent} numberOfLines={1}>{item.nazivDogadjaja}</Text>

        <View style={styles.row}>
          <Icon name="calendar" size={15} color={C.sky} style={{ marginRight: 6 }} />
          <Text style={styles.cardMeta} numberOfLines={1}>{item.dateRangeLabel}</Text>
        </View>

        {!!item.timeRangeLabel && (
          <View style={styles.row}>
            <Icon name="time-outline" size={15} color={C.sky} style={{ marginRight: 6 }} />
            <Text style={styles.cardMeta} numberOfLines={1}>{item.timeRangeLabel}</Text>
          </View>
        )}

        {!item.timeRangeLabel && item.vremena?.length > 0 && (
          <View style={styles.row}>
            <Icon name="time-outline" size={15} color={C.sky} style={{ marginRight: 6 }} />
            <Text style={styles.cardMeta} numberOfLines={1}>{item.vremena.join('  •  ')}</Text>
          </View>
        )}

        <View style={styles.row}>
          <Icon name="location-sharp" size={15} color={C.primary} style={{ marginRight: 6 }} />
          <Text style={styles.cardMeta} numberOfLines={1}>{item.lokacija || 'Lokacija nije navedena'}</Text>
        </View>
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

  const toastBg = toast.type === 'success' ? C.successBg : C.errorBg;
  const toastColor = toast.type === 'success' ? C.success : C.error;

  return (
    <SafeAreaWrapper style={styles.safe}>
      {/* HEADER */}
      <View style={styles.headerRow}>
        <TouchableOpacity onPress={() => navigation?.goBack?.()} style={styles.iconBtn}>
          <Icon name="arrow-back" size={26} color={C.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Moje karte</Text>
        <TouchableOpacity onPress={() => setFilterOpen(true)} style={styles.iconBtn}>
          <Icon name="funnel-outline" size={22} color={C.primary} />
        </TouchableOpacity>
      </View>

      {/* LISTA */}
      {grouped.length === 0 ? (
        <View style={{ padding: 18 }}>
          <Text style={{ color: '#777', textAlign: 'center' }}>Nema karata za prikaz.</Text>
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

      {/* MODAL FILTER */}
      <Modal visible={filterOpen} transparent animationType="fade" onRequestClose={() => setFilterOpen(false)}>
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
                      style={[styles.eventRow, active && { backgroundColor: C.chip, borderColor: C.primary }]}
                      activeOpacity={0.85}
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
                onPress={() => { setSelectedEvent('ALL'); setEventQuery(''); }}
                style={styles.actionGhost}
              >
                <Text style={styles.actionGhostText}>Reset</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => setFilterOpen(false)} style={styles.actionPrimary} activeOpacity={0.9}>
                <Text style={styles.actionPrimaryText}>Primeni</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* MODAL KARTA */}
      <Modal visible={!!modalTicket} transparent animationType="fade" onRequestClose={() => setModalTicket(null)}>
        <View style={styles.modalOverlay}>
          <View style={styles.ticketBox}>
            <View style={styles.modalTopBar}>
              <TouchableOpacity onPress={() => setModalTicket(null)} style={styles.modalCloseBtn} activeOpacity={0.9}>
                <Icon name="close" size={20} color={C.primary} />
              </TouchableOpacity>
            </View>

            {modalTicket && (
              <>
                <Image source={modalTicket.slika ? modalTicket.slika : DEFAULT_IMG} style={styles.modalImg} />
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

                  {!!modalTicket.timeRangeLabel && (
                    <View style={styles.detailRow}>
                      <Icon name="time-outline" size={16} color={C.sky} style={{ marginRight: 6 }} />
                      <Text style={styles.detailText}>{modalTicket.timeRangeLabel}</Text>
                    </View>
                  )}

                  {!modalTicket.timeRangeLabel && modalTicket.vremena?.length > 0 && (
                    <View style={styles.detailRow}>
                      <Icon name="time-outline" size={16} color={C.sky} style={{ marginRight: 6 }} />
                      <Text style={styles.detailText}>{modalTicket.vremena.join('  •  ')}</Text>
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

                {/* ACTIONS */}
                <View style={styles.modalActions}>
                  <View style={styles.actionsLeft}>
                    {/* QR */}
                    <TouchableOpacity
                      onPress={() => setShowQR((s) => !s)}
                      style={[
                        styles.actionBtn,
                        styles.actionSolid,
                        (savingPdf || isSharing || isEmailing) && { opacity: 0.7 },
                      ]}
                      activeOpacity={0.9}
                      disabled={savingPdf || isSharing || isEmailing}
                    >
                      <Icon name="qr-code-outline" size={18} color="#fff" />
                      <Text style={[styles.actionText, styles.actionTextSolid]}>
                        {showQR ? 'Sakrij QR' : 'QR'}
                      </Text>
                    </TouchableOpacity>

                    {/* PDF */}
                    <TouchableOpacity
                      onPress={() => saveTicketPdf(modalTicket)}
                      style={[
                        styles.actionBtn,
                        styles.actionOutline,
                        (savingPdf || isSharing || isEmailing) && { opacity: 0.7 },
                      ]}
                      activeOpacity={0.9}
                      disabled={savingPdf || isSharing || isEmailing}
                    >
                      {savingPdf ? (
                        <ActivityIndicator size="small" color={C.primary} />
                      ) : (
                        <Icon name="download-outline" size={18} color={C.primary} />
                      )}
                      <Text style={styles.actionText}>{savingPdf ? '...' : 'PDF'}</Text>
                    </TouchableOpacity>

                    {/* Email */}
                    <TouchableOpacity
                      onPress={() => sendTicketEmail(modalTicket)}
                      style={[
                        styles.actionBtn,
                        styles.actionOutline,
                        (savingPdf || isSharing || isEmailing) && { opacity: 0.7 },
                      ]}
                      activeOpacity={0.9}
                      disabled={savingPdf || isSharing || isEmailing}
                    >
                      {isEmailing ? (
                        <ActivityIndicator size="small" color={C.primary} />
                      ) : (
                        <Icon name="mail-outline" size={18} color={C.primary} />
                      )}
                      <Text style={styles.actionText}>{isEmailing ? '...' : 'Mail'}</Text>
                    </TouchableOpacity>
                  </View>

                  {/* Share */}
                  <TouchableOpacity
                    onPress={() => shareTicketPdf(modalTicket)}
                    style={[styles.shareIconBtn, isSharing && { opacity: 0.7 }]}
                    activeOpacity={0.9}
                    disabled={isSharing || savingPdf || isEmailing}
                    accessibilityRole="button"
                    accessibilityLabel="Podeli PDF karte"
                  >
                    {isSharing ? (
                      <ActivityIndicator size="small" color="#fff" />
                    ) : (
                      <Icon name="share-social-outline" size={20} color="#fff" />
                    )}
                  </TouchableOpacity>
                </View>

                {showQR && (
                  <View style={styles.qrWrap}>
                    {modalTicket.qrCode ? (
                      <Image source={{ uri: modalTicket.qrCode }} style={styles.qrImage} resizeMode="contain" />
                    ) : (
                      <View style={styles.qrFallback}>
                        <Icon name="qr-code-outline" size={26} color={C.primary} />
                        <Text style={{ color: C.primary, marginTop: 6, fontWeight: '700' }}>QR</Text>
                        <Text style={{ color: C.subtext, marginTop: 2, textAlign: 'center' }}>
                          ID: {modalTicket.qrValue || modalTicket.dbId || 'N/A'}
                        </Text>
                      </View>
                    )}
                  </View>
                )}
              </>
            )}
          </View>
        </View>
      </Modal>

      {/* TOAST POPUP */}
      {toast.visible && (
        <Animated.View
          pointerEvents="auto"
          style={[
            styles.toastWrap,
            {
              opacity: toastAnim,
              transform: [{ translateY: toastAnim.interpolate({ inputRange: [0, 1], outputRange: [40, 0] }) }],
            },
          ]}
        >
          <TouchableOpacity
            activeOpacity={0.9}
            onPress={() => {
              Animated.timing(toastAnim, { toValue: 0, duration: 200, useNativeDriver: true })
                .start(() => setToast((t) => ({ ...t, visible: false })));
            }}
            style={[styles.toastCard, { backgroundColor: toastBg, borderColor: toastColor }]}
          >
            <Icon
              name={toast.type === 'success' ? 'checkmark-circle' : 'alert-circle'}
              size={18}
              color={toastColor}
              style={{ marginRight: 8 }}
            />
            <Text style={[styles.toastText, { color: toastColor }]} numberOfLines={3}>
              {toast.message}
            </Text>
          </TouchableOpacity>
        </Animated.View>
      )}
    </SafeAreaWrapper>
  );
}

/* ---------- Styles ---------- */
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
  iconBtn: { padding: 6, borderRadius: 12 },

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
    shadowColor: C.shadow,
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
    width: 18, height: 18, borderRadius: 10, borderWidth: 2,
    borderColor: '#B8C2DF', alignItems: 'center', justifyContent: 'center', marginRight: 10,
  },
  radioActive: { borderColor: C.primary },
  radioDot: { width: 8, height: 8, borderRadius: 6, backgroundColor: C.primary },
  eventName: { color: C.text, fontSize: 15 },

  filterActions: {
    flexDirection: 'row', justifyContent: 'space-between', marginTop: 14,
  },
  actionGhost: {
    paddingVertical: 10, paddingHorizontal: 18, borderRadius: 12, backgroundColor: C.soft,
  },
  actionGhostText: { color: C.primary, fontWeight: '700' },
  actionPrimary: {
    backgroundColor: C.primary, paddingHorizontal: 20, paddingVertical: 10, borderRadius: 12,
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
    shadowColor: C.shadow,
    shadowOpacity: 0.13,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 16,
    elevation: 7,
    alignItems: 'center',
    overflow: 'hidden',
  },
  modalTopBar: { width: '100%', flexDirection: 'row', justifyContent: 'flex-end' },
  modalImg: {
    width: '100%', height: 170, borderRadius: 12, backgroundColor: '#E7EFFF', marginTop: 8,
  },
  modalEvent: { color: C.text, fontWeight: '700', fontSize: 18, marginTop: 12, textAlign: 'center' },
  kartaChip: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: C.chip, borderColor: '#e0e7ff', borderWidth: 1,
    paddingHorizontal: 10, paddingVertical: 6, borderRadius: 9, marginTop: 8,
  },
  kartaChipText: { color: C.primary, fontWeight: '700', marginLeft: 6, fontSize: 13.5 },
  detailRow: { flexDirection: 'row', alignItems: 'center', marginTop: 6 },
  detailText: { color: C.subtext, fontSize: 15 },

  /* ---- ACTIONS ---- */
  modalActions: {
    flexDirection: 'row', alignItems: 'center', alignSelf: 'stretch',
    justifyContent: 'space-between', marginTop: 14,
  },
  actionsLeft: { flexDirection: 'row', flex: 1.25, justifyContent: 'space-between', marginRight: 10 },

  actionBtn: {
    height: 44,
    borderRadius: 20,
    paddingHorizontal: 15,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
    marginRight: 10,
    borderWidth: 1,
    width: '31.5%',
  },
  actionSolid: {
    backgroundColor: C.primary,
    borderColor: C.primary,
    shadowColor: C.primary,
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 2,
  },
  actionOutline: {
    backgroundColor: C.soft,
    borderColor: '#e6ebf5',
  },
  actionText: { color: C.primary, fontWeight: '700', marginLeft: 8 },
  actionTextSolid: { color: '#fff' },

  shareIconBtn: {
    width: 40, height: 40, borderRadius: 22,
    backgroundColor: C.primary, alignItems: 'center', justifyContent: 'center',
    shadowColor: C.primary, shadowOpacity: 0.18, shadowRadius: 8, elevation: 3,
  },

  qrWrap: {
    marginTop: 12,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#EDF1FA',
    borderRadius: 14,
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qrImage: { width: 200, height: 200 },
  qrFallback: { alignItems: 'center', justifyContent: 'center', paddingHorizontal: 12, paddingVertical: 10 },

  /* ---- TOAST ---- */
  toastWrap: {
    position: 'absolute',
    left: 0, right: 0, bottom: 22,
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  toastCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderWidth: 1,
    maxWidth: 640,
    shadowColor: C.shadow,
    shadowOpacity: 0.14,
    shadowOffset: { width: 0, height: 3 },
    shadowRadius: 10,
    elevation: 4,
  },
  toastText: {
    fontSize: 14.5,
    fontWeight: '700',
  },
});
