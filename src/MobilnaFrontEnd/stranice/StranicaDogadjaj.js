// StranicaDogadjaj.js
// NOTE: mapa je preko Leaflet-a unutar WebView-a (radi u APK-u), bez react-native-maps.
// Flow za karte: izbor resursa -> potvrda -> success popup.
// Na zahtev: u payload šaljemo CELU uslugu (sa slikom i svim poljima).

import React, { useEffect, useState, useRef, useCallback, useMemo } from 'react';
import {
  View, Text, Image, StyleSheet, ScrollView, TouchableOpacity,
  FlatList, Dimensions, Modal, Animated, Easing
} from 'react-native';
import { WebView } from 'react-native-webview';
import { Ionicons } from '@expo/vector-icons';
import { useRoute, useFocusEffect, useNavigation } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_URL } from '../config';
import SafeAreaWrapper from '../komponente/SafeAreaWrapper';

const { width } = Dimensions.get('window');

/* ----------------------- Helpers ----------------------- */
const pad2 = (n) => String(n).padStart(2,'0');
const formatDatumLat = (dt) => {
  if (!dt) return '';
  const d = new Date(dt);
  return `${pad2(d.getDate())}.${pad2(d.getMonth() + 1)}.${d.getFullYear()}`;
};
const formatVreme = (v) => (!v ? '' : (String(v).length > 5 ? String(v).substring(0, 5) : String(v)));
const formatRSD = (n) => `${(Number(n) || 0).toLocaleString('sr-RS')} RSD`;

function sesijePeriod(sesije) {
  if (!sesije?.length) return '';
  const datumi = sesije.map((s) => new Date(s.datumPocetka));
  const min = new Date(Math.min(...datumi));
  const max = new Date(Math.max(...datumi));
  if (min.getTime() === max.getTime()) return formatDatumLat(min);
  return `${formatDatumLat(min)} - ${formatDatumLat(max)}`;
}
function brojDana(sesije) {
  if (!sesije?.length) return 1;
  const datumi = sesije.map((s) => new Date(s.datumPocetka));
  const min = new Date(Math.min(...datumi));
  const max = new Date(Math.max(...datumi));
  return Math.max(1, Math.round((max - min) / (1000 * 60 * 60 * 24)) + 1);
}
const minCenaKarta = (karte) => {
  if (!karte?.length) return null;
  return Math.min(...karte.map((k) => +k.cena || 0));
};
function toLatLng(point) {
  if (Array.isArray(point) && point.length === 2) {
    return { latitude: Number(point[0]), longitude: Number(point[1]) };
  }
  return {
    latitude: Number(point?.latitude ?? point?.Latitude ?? 0),
    longitude: Number(point?.longitude ?? point?.Longitude ?? 0),
  };
}
const normId = (v) => String(v ?? '').trim();
const extractId = (x) => {
  if (x == null) return '';
  if (typeof x !== 'object') return x;
  return (x.id ?? x.Id ?? x.korisnikId ?? x.userId ?? x.korisnikID ?? Object.values(x)[0]?.id ?? Object.keys(x)[0] ?? '');
};
const parseJsonSafe = async (res) => {
  try {
    const txt = await res.text();
    if (!txt) return null;
    return JSON.parse(txt);
  } catch {
    return null;
  }
};

// Normalize YYYY-MM-DD key from "pocetanDatum"
const dayKeyFromString = (s) => {
  if (!s) return '';
  const t = String(s);
  if (t.includes('-')) return t.slice(0, 10);
  if (t.includes('.')) {
    const [dd, mm, yyyy] = t.split('.').map(x => x.trim()).filter(Boolean);
    if (yyyy && mm && dd) return `${yyyy}-${pad2(+mm)}-${pad2(+dd)}`;
  }
  return t;
};
const timeToSortVal = (hhmm) => {
  if (!hhmm) return 999999;
  const [h, m] = hhmm.split(':').map(x => parseInt(x, 10));
  if (isNaN(h)) return 999999;
  return h * 60 + (isNaN(m) ? 0 : m);
};

/* --- helpers za sesije (karata ostaje “light”) --- */
const lightSesija = (s) => ({
  id: s?.id ?? s?.Id ?? undefined,
  datumPocetka: s?.datumPocetka ?? s?.pocetanDatum ?? undefined,
  datumKraja:   s?.datumKraja   ?? s?.krajnjeDatum ?? undefined,
  vremePocetka: s?.vremePocetka ?? s?.pocetnoVreme ?? undefined,
  vremeKraja:   s?.vremeKraja   ?? s?.krajnjeVreme ?? undefined,
});

/* --------- Jedan modal (preview → resources → confirm) --------- */
const AnimatedTouchable = Animated.createAnimatedComponent(TouchableOpacity);

function TicketModal({
  visible,
  mode,
  karta,
  slikaDogadjaja,
  qty,
  setQty,
  ukupno,
  setMode,
  onClose,
  onPotvrdi,
  busy,
  rezultat,
  // resursi
  resursi,
  odabraneUsluge,
  setOdabraneUsluge,
  openInfo, // <<< za poruke umesto Alert.alert
}) {
  const scale = useRef(new Animated.Value(0.94)).current;
  const fade  = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.timing(scale, { toValue: 1, duration: 160, useNativeDriver: true, easing: Easing.out(Easing.cubic) }),
        Animated.timing(fade,  { toValue: 1, duration: 160, useNativeDriver: true }),
      ]).start();
    } else {
      scale.setValue(0.94);
      fade.setValue(0);
    }
  }, [visible]);

  if (!visible || !karta) return null;

  const sesije = karta.sveSesije || karta.sesije || [];
  const datumi = sesije.map(s => new Date(s?.datumPocetka)).filter(d => !isNaN(d));
  const minD = datumi.length ? new Date(Math.min(...datumi)) : null;
  const maxD = datumi.length ? new Date(Math.max(...datumi)) : null;

  const dec = () => setQty(Math.max(1, Number(qty) - 1));

  // ⬇️ LIMIT: max 4 karte po transakciji (+ poštuj dostupneKarte)
  const inc = () => {
    const maxDozvoljeno = Math.min(
      4,
      karta?.dostupneKarte != null ? Number(karta.dostupneKarte) : Infinity
    );
    const current = Number(qty) || 1;
    if (current >= maxDozvoljeno) {
      openInfo?.('Ograničenje', 'Maksimalno 4 karte možete kupiti po transakciji.');
      return;
    }
    setQty(Math.min(maxDozvoljeno, current + 1));
  };

  const imageSource = slikaDogadjaja
    ? (String(slikaDogadjaja).startsWith('data:')
        ? { uri: slikaDogadjaja }
        : { uri: slikaDogadjaja })
    : null;

  const imaResurse = Array.isArray(resursi) && resursi.length > 0;

  const toggleUsluga = (usluga) => {
    setOdabraneUsluge((prev) => {
      const exists = prev?.some((u) => (u?.id ?? u?.Id) === (usluga?.id ?? usluga?.Id) || u?.naziv === usluga?.naziv);
      if (exists) return prev.filter((u) => ((u?.id ?? u?.Id) !== (usluga?.id ?? usluga?.Id)) && (u?.naziv !== usluga?.naziv));
      return [...(prev || []), usluga];
    });
  };

  return (
    <Modal visible transparent animationType="fade" onRequestClose={onClose}>
      <View style={modalStyles.overlay}>
        <Animated.View style={[modalStyles.box, { opacity: fade, transform: [{ scale }] }]}>
          {/* Header */}
          <View style={modalStyles.header}>
            <View style={modalStyles.badge}>
              <Ionicons name="ticket-outline" size={20} color="#3B5CC6" />
            </View>
            <TouchableOpacity onPress={onClose} style={modalStyles.close}>
              <Ionicons name="close" size={22} color="#5b6b94" />
            </TouchableOpacity>
          </View>

          {/* Slika */}
          {imageSource ? <Image source={imageSource} style={modalStyles.hero} resizeMode="cover" /> : null}

          {/* Info */}
          <Text style={modalStyles.title}>{karta.naziv}</Text>
          {karta.tip ? <Text style={modalStyles.subtitle}>{karta.tip}</Text> : null}
          <View style={modalStyles.row}>
            <Ionicons name="pricetag-outline" size={18} color="#7BA7D7" />
            <Text style={modalStyles.price}>{formatRSD(karta.cena)}</Text>
            {karta?.dostupneKarte != null && (
              <Text style={modalStyles.stock}>• Dostupno: {karta.dostupneKarte}</Text>
            )}
          </View>
          {minD && (
            <View style={[modalStyles.row, { marginTop: 6 }]}>
              <Ionicons name="calendar-outline" size={18} color="#7BA7D7" />
              {minD.getTime() === maxD.getTime() ? (
                <Text style={modalStyles.dimText}>
                  {formatDatumLat(minD)} • Start {formatVreme(sesije?.[0]?.vremePocetka)}
                </Text>
              ) : (
                <Text style={modalStyles.dimText}>
                  Važi: {formatDatumLat(minD)} – {formatDatumLat(maxD)} • Start {formatVreme(sesije?.[0]?.vremePocetka)}
                </Text>
              )}
            </View>
          )}

          {/* PREVIEW */}
          {mode === 'preview' && (
            <>
              <View style={{ marginTop: 14 }}>
                <Text style={modalStyles.qtyLabel}>Količina</Text>
                <View style={modalStyles.qtyPill}>
                  <TouchableOpacity onPress={dec} style={[modalStyles.qtyBtn, modalStyles.qtyBtnLeft]}>
                    <Ionicons name="remove" size={18} color="#3E5186" />
                  </TouchableOpacity>

                  <View style={modalStyles.qtyCenter}>
                    <Text style={modalStyles.qtyValue}>{qty}</Text>
                  </View>

                  <TouchableOpacity onPress={inc} style={[modalStyles.qtyBtn, modalStyles.qtyBtnRight]}>
                    <Ionicons name="add" size={18} color="#3E5186" />
                  </TouchableOpacity>
                </View>
                <Text style={{ marginTop: 6, color: '#6b7aa7', fontSize: 12 }}>
                  Maksimalno 4 karte po kupovini.
                </Text>
              </View>

              <View style={[modalStyles.row, { justifyContent: 'space-between', marginTop: 12 }]}>
                <Text style={modalStyles.totalLbl}>Ukupno</Text>
                <Text style={modalStyles.totalVal}>{formatRSD( (Number(karta.cena)||0) * (Number(qty)||1) )}</Text>
              </View>

              <View style={modalStyles.actions}>
                <TouchableOpacity onPress={onClose} style={modalStyles.secondaryBtn}>
                  <Text style={modalStyles.secondaryTxt}>Zatvori</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => setMode(imaResurse ? 'resources' : 'confirm')}
                  style={modalStyles.primaryBtn}
                >
                  <Ionicons name="cash-outline" size={18} color="#fff" />
                  <Text style={modalStyles.primaryTxt}>Kupi</Text>
                </TouchableOpacity>
              </View>
            </>
          )}

          {/* RESOURCES */}
          {mode === 'resources' && (
            <>
              <View style={{ marginTop: 10 }}>
                <Text style={{ color: '#556395', fontWeight: '700', marginBottom: 8 }}>
                  Dodatne usluge (opciono)
                </Text>
                <View style={{ maxHeight: 180 }}>
                  <ScrollView>
                    {resursi?.length ? resursi.map((u, idx) => {
                      const checked = odabraneUsluge?.some((x) =>
                        ((x?.id ?? x?.Id) === (u?.id ?? u?.Id)) || (x?.naziv === u?.naziv)
                      );
                      return (
                        <TouchableOpacity
                          key={idx}
                          onPress={() => toggleUsluga(u)}
                          style={{
                            flexDirection: 'row',
                            alignItems: 'center',
                            paddingVertical: 8,
                            borderBottomColor: '#EFF3FF',
                            borderBottomWidth: 1
                          }}
                          activeOpacity={0.8}
                        >
                          <View style={{
                            width: 22, height: 22, borderRadius: 6, borderWidth: 1.5,
                            borderColor: checked ? '#3B5CC6' : '#c6d4ff',
                            alignItems: 'center', justifyContent: 'center', backgroundColor: checked ? '#3B5CC6' : '#fff'
                          }}>
                            {checked ? <Ionicons name="checkmark" size={14} color="#fff" /> : null}
                          </View>
                          <Text style={{ marginLeft: 10, color: '#22324D', fontWeight: '600' }}>
                            {u?.naziv || 'Usluga'}
                          </Text>
                        </TouchableOpacity>
                      );
                    }) : (
                      <Text style={{ color: '#6b7aa7' }}>Nema dodatnih usluga za ovu kartu.</Text>
                    )}
                  </ScrollView>
                </View>
                {!!odabraneUsluge?.length && (
                  <Text style={{ marginTop: 8, color: '#516089' }}>
                    Odabrano: {odabraneUsluge.length}
                  </Text>
                )}
              </View>

              <View style={modalStyles.actions}>
                <TouchableOpacity onPress={() => setMode('preview')} style={modalStyles.secondaryBtn}>
                  <Text style={modalStyles.secondaryTxt}>Nazad</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => setMode('confirm')} style={modalStyles.primaryBtn}>
                  <Text style={modalStyles.primaryTxt}>Dalje</Text>
                </TouchableOpacity>
              </View>
            </>
          )}

          {/* CONFIRM */}
          {mode === 'confirm' && (
            <>
              <View style={{ marginTop: 12 }}>
                <View style={modalStyles.lineItem}>
                  <Text style={modalStyles.label}>Količina</Text>
                  <Text style={modalStyles.value}>{qty}</Text>
                </View>

                {!!odabraneUsluge?.length && (
                  <View style={[modalStyles.lineItem, { marginTop: 6, alignItems: 'flex-start' }]}>
                    <Text style={modalStyles.label}>Usluge</Text>
                    <View style={{ flex: 1, marginLeft: 10 }}>
                      {odabraneUsluge.map((u, idx) => (
                        <Text key={idx} style={{ color: '#22324D' }}>• {u?.naziv ?? 'Usluga'}</Text>
                      ))}
                    </View>
                  </View>
                )}

                <View style={[modalStyles.lineItem, { marginTop: 6 }]}>
                  <Text style={modalStyles.totalLbl}>Ukupno za naplatu</Text>
                  <Text style={modalStyles.totalVal}>{formatRSD( (Number(karta.cena)||0) * (Number(qty)||1) )}</Text>
                </View>
              </View>

              <View style={modalStyles.actions}>
                <TouchableOpacity
                  onPress={() => (busy ? null : setMode( (resursi?.length ? 'resources' : 'preview') ))}
                  style={modalStyles.secondaryBtn}
                >
                  <Text style={modalStyles.secondaryTxt}>Nazad</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={onPotvrdi}
                  style={[modalStyles.primaryBtn, busy && { opacity: 0.7 }]}
                  disabled={busy}
                >
                  {busy
                    ? <Text style={modalStyles.primaryTxt}>Obrada…</Text>
                    : <Text style={modalStyles.primaryTxt}>Potvrdi</Text>}
                </TouchableOpacity>
              </View>

              {rezultat === 'nedovoljno' && (
                <Text style={{ marginTop: 8, color: '#E53E3E' }}>
                  Nema dovoljno sredstava ili karata.
                </Text>
              )}
              {rezultat === 'greska' && (
                <Text style={{ marginTop: 8, color: '#E53E3E' }}>
                  Došlo je do greške. Pokušajte ponovo.
                </Text>
              )}
            </>
          )}
        </Animated.View>
      </View>
    </Modal>
  );
}

const modalStyles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(44,60,92,0.25)', alignItems: 'center', justifyContent: 'center' },
  box: { width: '88%', backgroundColor: '#fff', borderRadius: 18, padding: 16, elevation: 10 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  badge: { backgroundColor: '#E9F0FF', width: 34, height: 34, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  close: { padding: 8, marginRight: -4 },
  hero: { width: '100%', height: 140, borderRadius: 12, marginTop: 12, marginBottom: 10, backgroundColor: '#eef3ff' },
  title: { fontSize: 18, fontWeight: 'bold', color: '#22324D' },
  subtitle: { marginTop: 2, fontSize: 14, color: '#6b7aa7' },
  row: { flexDirection: 'row', alignItems: 'center', marginTop: 6 },
  price: { marginLeft: 8, color: '#4A628A', fontWeight: 'bold', fontSize: 16 },
  stock: { marginLeft: 8, color: '#6b7aa7' },
  dimText: { marginLeft: 8, color: '#516089', fontSize: 14 },

  qtyLabel: { color: '#556395', fontWeight: '700', marginBottom: 6, marginLeft: 2 },
  qtyPill: {
    flexDirection: 'row',
    alignSelf: 'flex-start',
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#d0d6ec',
    backgroundColor: '#f6f8ff',
    overflow: 'hidden',
  },
  qtyBtn: { width: 44, height: 40, alignItems: 'center', justifyContent: 'center', backgroundColor: '#eaf0ff' },
  qtyBtnLeft: { borderTopLeftRadius: 999, borderBottomLeftRadius: 999 },
  qtyBtnRight: { borderTopRightRadius: 999, borderBottomRightRadius: 999 },
  qtyCenter: { minWidth: 56, paddingHorizontal: 10, alignItems: 'center', justifyContent: 'center' },
  qtyValue: { fontSize: 18, fontWeight: '800', color: '#22324D' },

  totalLbl: { color: '#6b7aa7', fontWeight: '700' },
  totalVal: { color: '#22324D', fontWeight: '900', fontSize: 18 },

  lineItem: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 6 },
  label: { color: '#6b7aa7' },
  value: { color: '#22324D', fontWeight: '600' },

  actions: { flexDirection: 'row', justifyContent: 'flex-end', marginTop: 14, gap: 10 },
  secondaryBtn: { paddingVertical: 10, paddingHorizontal: 16, borderRadius: 10, backgroundColor: '#eef3ff' },
  secondaryTxt: { color: '#3B5CC6', fontWeight: '700' },
  primaryBtn: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 12, paddingHorizontal: 18, borderRadius: 10, backgroundColor: '#4A628A' },
  primaryTxt: { color: '#fff', fontWeight: '800' },
});

/* ---------- Icon-only Follow dugme ---------- */
function IconFollowButton({ isFollowing, onFollow, onUnfollow, busy }) {
  const press = useRef(new Animated.Value(1)).current;
  const stateProg  = useRef(new Animated.Value(isFollowing ? 1 : 0)).current;
  const ring = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(stateProg, {
      toValue: isFollowing ? 1 : 0,
      duration: 220,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start();

    ring.setValue(0);
    Animated.timing(ring, {
      toValue: 1,
      duration: 420,
      easing: Easing.out(Easing.quad),
      useNativeDriver: true,
    }).start();
  }, [isFollowing]);

  const onPressIn  = () => Animated.spring(press, { toValue: 0.95, useNativeDriver: true, friction: 6 }).start();
  const onPressOut = () => Animated.spring(press, { toValue: 1,    useNativeDriver: true, friction: 6 }).start();
  const handle     = () => (busy ? null : (isFollowing ? onUnfollow() : onFollow()));

  const badgeBg   = stateProg.interpolate({ inputRange: [0, 1], outputRange: ['#3B82F6', '#E53E3E'] });
  const plusOp    = stateProg.interpolate({ inputRange: [0, 1], outputRange: [1, 0] });
  const minusOp   = stateProg.interpolate({ inputRange: [0, 1], outputRange: [0, 1] });

  const ringScale = ring.interpolate({ inputRange: [0, 1], outputRange: [0, 1.8] });
  const ringOp    = ring.interpolate({ inputRange: [0, 1], outputRange: [0.35, 0] });

  const ringBorderColor = isFollowing ? '#E53E3E' : '#3B82F6';

  return (
    <Animated.View style={{ transform: [{ scale: press }], width: 44, height: 44 }}>
      <Animated.View
        pointerEvents="none"
        style={[
          styles.followRing,
          { borderColor: ringBorderColor, opacity: ringOp, transform: [{ scale: ringScale }] },
        ]}
      />
      <AnimatedTouchable
        onPressIn={onPressIn}
        onPressOut={onPressOut}
        onPress={handle}
        activeOpacity={0.9}
        disabled={busy}
        hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
        style={styles.followIconBtn}
      >
        <Ionicons name="person-outline" size={20} color="#3B5CC6" />
        <Animated.View style={[styles.followBadge, { backgroundColor: badgeBg }]}>
          <Animated.View style={[StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: 'center', opacity: plusOp }]}>
            <Ionicons name="add" size={12} color="#fff" />
          </Animated.View>
          <Animated.View style={[StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: 'center', opacity: minusOp }]}>
            <Ionicons name="remove" size={12} color="#fff" />
          </Animated.View>
        </Animated.View>
      </AnimatedTouchable>
    </Animated.View>
  );
}

/* ----------------- AGENDA MODAL ----------------- */
function AgendaModal({ visible, onClose, podDogadjaji }) {
  const allRows = useMemo(() => {
    const pods = Array.isArray(podDogadjaji) ? podDogadjaji : [];
    const out = [];
    pods.forEach((p, idx) => {
      const sesije = Array.isArray(p?.Sesije) ? p.Sesije : (Array.isArray(p?.sesije) ? p.sesije : []);
      sesije.forEach((s, jdx) => {
        const dateKey = dayKeyFromString(s?.pocetanDatum);
        const timeStart = formatVreme(s?.pocetnoVreme);
        const timeEnd   = formatVreme(s?.krajnjeVreme);
        const name = p?.Naziv || p?.naziv || `Poddogađaj ${idx+1}`;
        const imgRaw = p?.Slika || p?.slika || null;
        const image = imgRaw
          ? (String(imgRaw).startsWith('data:')
              ? { uri: imgRaw }
              : { uri: `data:image/jpeg;base64,${imgRaw}` })
          : null;
        out.push({
          key: `${idx}_${jdx}_${dateKey}_${timeStart}`,
          name,
          image,
          dateKey,
          dateLabel: dateKey ? formatDatumLat(dateKey) : '',
          timeStart,
          timeEnd,
          timeSort: timeToSortVal(timeStart),
        });
      });
    });
    return out;
  }, [podDogadjaji]);

  const uniqueDays = useMemo(() => {
    const set = new Set();
    allRows.forEach(r => r.dateKey && set.add(r.dateKey));
    return Array.from(set).sort();
  }, [allRows]);

  const [selectedDay, setSelectedDay] = useState('');
  useEffect(() => { if (!visible) setSelectedDay(''); }, [visible]);

  const filtered = useMemo(() => {
    const rows = selectedDay ? allRows.filter(r => r.dateKey === selectedDay) : [...allRows];
    rows.sort((a, b) => {
      if (!selectedDay) {
        if (a.dateKey < b.dateKey) return -1;
        if (a.dateKey > b.dateKey) return 1;
      }
      return a.timeSort - b.timeSort;
    });
    return rows;
  }, [allRows, selectedDay]);

  if (!visible) return null;

  return (
    <Modal visible transparent animationType="fade" onRequestClose={onClose}>
      <View style={agendaStyles.overlay}>
        <View style={agendaStyles.sheet}>
          <View style={agendaStyles.header}>
            <View style={agendaStyles.hLeft}>
              <View style={agendaStyles.hBadge}><Ionicons name="list-outline" size={18} color="#3B5CC6" /></View>
              <Text style={agendaStyles.hTitle}>Agenda</Text>
            </View>
            <TouchableOpacity onPress={onClose} style={agendaStyles.hClose}>
              <Ionicons name="close" size={22} color="#5b6b94" />
            </TouchableOpacity>
          </View>

          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 8 }}>
            <TouchableOpacity
              onPress={() => setSelectedDay('')}
              style={[agendaStyles.chip, selectedDay === '' && agendaStyles.chipActive]}
              activeOpacity={0.85}
            >
              <Text style={[agendaStyles.chipTxt, selectedDay === '' && agendaStyles.chipTxtActive]}>Svi dani</Text>
            </TouchableOpacity>
            {uniqueDays.map(dk => (
              <TouchableOpacity
                key={dk}
                onPress={() => setSelectedDay(dk)}
                style={[agendaStyles.chip, selectedDay === dk && agendaStyles.chipActive]}
                activeOpacity={0.85}
              >
                <Text style={[agendaStyles.chipTxt, selectedDay === dk && agendaStyles.chipTxtActive]}>{formatDatumLat(dk)}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          <ScrollView style={{ marginTop: 10 }} contentContainerStyle={{ paddingBottom: 10 }}>
            {filtered.length === 0 ? (
              <Text style={agendaStyles.empty}>Nema poddogađaja za izabrani dan.</Text>
            ) : (
              filtered.map((row, idx) => (
                <View key={row.key || idx} style={agendaStyles.item}>
                  <View style={agendaStyles.itemLeft}>
                    {row.image
                      ? <Image source={row.image} style={agendaStyles.itemImg} />
                      : <View style={[agendaStyles.itemImg, { backgroundColor: '#eef2ff', alignItems:'center', justifyContent:'center' }]}>
                          <Ionicons name="image-outline" size={20} color="#9fb0de" />
                        </View>
                    }
                  </View>
                  <View style={agendaStyles.itemBody}>
                    <Text style={agendaStyles.itemTitle} numberOfLines={2}>{row.name}</Text>
                    <View style={{ flexDirection:'row', alignItems:'center', marginTop: 2 }}>
                      <Ionicons name="time-outline" size={14} color="#7BA7D7" />
                      <Text style={agendaStyles.itemTime}>
                        {row.timeStart || '?'}{row.timeEnd ? ` - ${row.timeEnd}` : ''}
                        {!selectedDay && row.dateLabel ? `   •   ${row.dateLabel}` : ''}
                      </Text>
                    </View>
                  </View>
                </View>
              ))
            )}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

/* ---------- Leaflet HTML builder (WebView) ---------- */
function buildLeafletHtml(payload) {
  const safeJson = JSON.stringify(payload).replace(/<\/(script)/gi, '<\\/$1'); // safety
  return `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no" />
<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
<style>
  html, body, #map { height: 100%; margin: 0; padding: 0; }
  .leaflet-container { background: #dfe5f3; }
  .emojiMarker { border: 0; background: transparent; }
  .emojiMarker .em { font-size: 22px; line-height: 22px; }
</style>
</head>
<body>
<div id="map"></div>
<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
<script>
(function(){
  function send(m){ try{ window.ReactNativeWebView && window.ReactNativeWebView.postMessage(m); }catch(e){} }
  const DATA = ${safeJson};
  const center = (DATA.center && isFinite(DATA.center.latitude) && isFinite(DATA.center.longitude))
    ? [Number(DATA.center.latitude), Number(DATA.center.longitude)]
    : [44.0128, 20.9110];

  const isSat = DATA.mapType === 'satellite';
  var map = L.map('map', { zoomControl: false });

  var osm  = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; OpenStreetMap'
  });
  var esri = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
    attribution: 'Tiles &copy; Esri'
  });

  (isSat ? esri : osm).addTo(map);

  var bounds = L.latLngBounds([]);

  // Pins
  (DATA.pins || []).forEach(function(p){
    var icon = L.divIcon({
      className:'emojiMarker',
      html:'<div class="em">'+ (p.emoji || '📍') +'</div>',
      iconSize:[24,24],
      iconAnchor:[12,12]
    });
    var lat = Number(p.lat), lng = Number(p.lng);
    if (!isFinite(lat) || !isFinite(lng)) return;
    var m = L.marker([lat, lng], { icon }).addTo(map);
    var title = p.title || p.tip || 'Pin';
    var desc  = p.desc  || '';
    if (title || desc) {
      m.bindPopup('<b>' + (title||'') + '</b>' + (desc ? '<br/>' + desc : ''));
    }
    bounds.extend([lat, lng]);
  });

  // Poligoni (zone)
  (DATA.zones || []).forEach(function(z){
    var coords = (z.coords || []).map(function(c){ return [Number(c[0]), Number(c[1])]; });
    if (!coords.length) return;
    var poly = L.polygon(coords, {
      color: z.stroke || '#2196f3',
      weight: 2,
      fillColor: z.fill || z.stroke || '#2196f3',
      fillOpacity: 0.25
    }).addTo(map);
    if (z.desc) poly.bindPopup(z.desc);
    try { bounds.extend(poly.getBounds()); } catch(e){}
  });

  if (bounds.isValid()) {
    map.fitBounds(bounds, { padding: [20,20] });
  } else {
    map.setView(center, 15);
  }

  L.control.zoom({ position: 'topright' }).addTo(map);

  // interakcija → RN
  var mapEl = document.getElementById('map');
  if (mapEl) {
    ['touchstart','pointerdown','mousedown'].forEach(ev => mapEl.addEventListener(ev, function(){ send('MAP_TOUCH_START'); }, {passive:true}));
    ['touchend','touchcancel','pointerup','pointercancel','mouseup','mouseleave'].forEach(ev => mapEl.addEventListener(ev, function(){ send('MAP_TOUCH_END'); }, {passive:true}));
  }
  map.on('dragstart zoomstart movestart', function(){ send('MAP_TOUCH_START'); });
  map.on('dragend zoomend moveend', function(){ send('MAP_TOUCH_END'); });
})();
</script>
</body>
</html>`;
}

/* ----------------------- Glavna stranica ----------------------- */
export default function StranicaDogadjaj() {
  const route = useRoute();
  const navigation = useNavigation();
  const id = route.params?.id;

  const [dogadjaj, setDogadjaj] = useState(null);
  const [org, setOrg] = useState(null);
  const [me, setMe] = useState(null);

  const [loading, setLoading] = useState(true);

  const galerijaRef = useRef();
  const [slikaIdx, setSlikaIdx] = useState(0);
  const [mapType, setMapType] = useState('standard'); // 'standard' | 'satellite'
  const [omiljen, setOmiljen] = useState(false);

  // UPRAVLJANJE SCROLL-om STRANICE dok se mapa pomera
  const [pageScrollEnabled, setPageScrollEnabled] = useState(true);

  // Follow state za organizatora
  const [praceniIds, setPraceniIds] = useState([]);
  const [busyFollowOrg, setBusyFollowOrg] = useState(false);

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState('preview'); // preview | resources | confirm
  const [modalKarta, setModalKarta] = useState(null);
  const [qty, _setQty] = useState(1);
  const [busy, setBusy] = useState(false);
  const [rezultat, setRezultat] = useState(null);

  // usluge selekcija + success popup
  const [odabraneUsluge, setOdabraneUsluge] = useState([]);
  const [successOpen, setSuccessOpen] = useState(false);

  // AGENDA modal
  const [agendaOpen, setAgendaOpen] = useState(false);

  // ⚠️ Nedovoljno sredstava popup
  const [insufficientOpen, setInsufficientOpen] = useState(false);

  // ℹ️ Info modal state (univerzalni)
  const [info, setInfo] = useState({
    open: false,
    title: '',
    message: '',
    primary: 'U redu',
    secondary: null,
    onPrimary: null,
    onSecondary: null,
  });
  const openInfo = (title, message, opts = {}) => {
    setInfo({
      open: true,
      title,
      message,
      primary: opts.primary ?? 'U redu',
      secondary: opts.secondary ?? null,
      onPrimary: opts.onPrimary ?? null,
      onSecondary: opts.onSecondary ?? null,
    });
  };
  const closeInfo = () => setInfo(i => ({ ...i, open: false }));

  const setQtyClamped = (val) => {
    let v = Number(val);
    if (!Number.isFinite(v)) v = 1;
    v = Math.floor(v);
    if (v < 1) v = 1;
    if (modalKarta?.dostupneKarte != null) v = Math.min(v, modalKarta.dostupneKarte);
    v = Math.min(v, 4); // ⬅️ globalni hard-limit 4
    _setQty(v);
  };

  const setModeSafe = (m) => {
    const allowed = ['preview', 'resources', 'confirm'];
    setModalMode(allowed.includes(m) ? m : 'preview');
  };

  // Omiljeni (fetch)
  useFocusEffect(
    useCallback(() => {
      const fetchOmiljen = async () => {
        try {
          const token = await AsyncStorage.getItem('jwt_token');
          if (!token || !id) return;
          const res = await fetch(`${API_URL}/api/OmiljeniDogadjaji/VratiOmiljene`, {
            headers: { Authorization: `Bearer ${token}` }
          });
          const ids = await res.json();
          setOmiljen(ids.includes(id));
        } catch {}
      };
      fetchOmiljen();
    }, [id])
  );

  // toggle omiljenih
  const handleToggleOmiljeni = useCallback(async () => {
    try {
      const token = await AsyncStorage.getItem('jwt_token');
      if (!token || !id) return;
      if (!omiljen) {
        await fetch(`${API_URL}/api/OmiljeniDogadjaji/Dodaj?dogadjajId=${id}`, {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` }
        });
        setOmiljen(true);
      } else {
        await fetch(`${API_URL}/api/OmiljeniDogadjaji/UkloniOmiljeni?dogadjajId=${id}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${token}` }
        });
        setOmiljen(false);
      }
    } catch {}
  }, [id, omiljen]);

  // Učitavanje dogadjaja, organizatora i "me"
  useEffect(() => {
    if (!id) return;
    (async () => {
      setLoading(true);
      try {
        const res = await fetch(`${API_URL}/api/VratiDogadjajId/${id}`);
        const data = await res.json();
        setDogadjaj(data);

        const token = await AsyncStorage.getItem('jwt_token');

        const meRes = await fetch(`${API_URL}/api/DajKorisnika`, {
          headers: { Authorization: "Bearer " + token }
        }).catch(() => null);
        if (meRes?.ok) setMe(await parseJsonSafe(meRes));

        const orgRes = await fetch(`${API_URL}/api/DajKorisnika/po-id/${data.korisnikId}`, {
          headers: { Authorization: "Bearer " + token }
        });
        if (orgRes.status === 200) {
          const orgTxt = await orgRes.text();
          setOrg(orgTxt ? JSON.parse(orgTxt) : null);
        } else {
          setOrg(null);
        }
      } catch { setOrg(null); }
      setLoading(false);
    })();
  }, [id]);

  // Povuci listu zapraćenih (za follow dugme)
  const refreshPraceni = useCallback(async () => {
    try {
      const token = await AsyncStorage.getItem('jwt_token');
      if (!token) return;
      const pRes = await fetch(`${API_URL}/api/PracenjeKorisnikaKontroler/ListaZapracenih`, {
        headers: { Authorization: `Bearer ${token}` },
      }).catch(() => null);
      if (!pRes?.ok) { setPraceniIds([]); return; }
      const raw = await pRes.json().catch(() => []);
      const ids = Array.isArray(raw) ? raw.map((x) => normId(extractId(x))) : [];
      setPraceniIds(ids.filter(Boolean));
    } catch {}
  }, []);

  useFocusEffect(
    useCallback(() => {
      refreshPraceni();
    }, [refreshPraceni, org?.id, dogadjaj?.korisnikId])
  );

  const idOrg = normId(org?.id ?? org?.Id ?? dogadjaj?.korisnikId);
  const isMeOrg = normId(me?.id) === idOrg;
  const pratiOrg = idOrg ? praceniIds.includes(idOrg) : false;

  const handleFollowOrg = useCallback(async () => {
    if (busyFollowOrg || !idOrg) return;
    try {
      setBusyFollowOrg(true);
      const token = await AsyncStorage.getItem('jwt_token');
      await fetch(`${API_URL}/api/PracenjeKorisnikaKontroler/Zaprati?korisnikZaZapracivanjeId=${idOrg}`, {
        headers: { Authorization: `Bearer ${token}` }
      }).then(r => r.text());
      await refreshPraceni();
    } catch {} finally {
      setBusyFollowOrg(false);
    }
  }, [busyFollowOrg, idOrg, refreshPraceni]);

  const handleUnfollowOrg = useCallback(async () => {
    if (busyFollowOrg || !idOrg) return;
    try {
      setBusyFollowOrg(true);
      const token = await AsyncStorage.getItem('jwt_token');
      await fetch(`${API_URL}/api/PracenjeKorisnikaKontroler/Otprati?korisnikId=${idOrg}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      }).then(r => r.text());
      await refreshPraceni();
    } catch {} finally {
      setBusyFollowOrg(false);
    }
  }, [busyFollowOrg, idOrg, refreshPraceni]);

  // Auto-scroll galerije
  useEffect(() => {
    if (!dogadjaj?.slike?.length) return;
    const timer = setInterval(() => {
      setSlikaIdx(idx => {
        let next = idx + 1;
        if (next >= dogadjaj.slike.length) next = 0;
        galerijaRef.current?.scrollToIndex({ index: next, animated: true });
        return next;
      });
    }, 3400);
    return () => clearInterval(timer);
  }, [dogadjaj?.slike]);

  // Otvaranje modala
  const openPreview = (karta) => {
    const sveSesije = karta.sesije?.length ? karta.sesije : dogadjaj.sesije;
    const card = { ...karta, sveSesije };
    setModalKarta(card);
    setQtyClamped(1);
    setRezultat(null);
    setOdabraneUsluge([]); // reset usluga
    setModalMode('preview');
    setModalOpen(true);
  };

  // Zatvori modal
  const closeModal = () => {
    if (busy) return;
    setModalOpen(false);
    setModalKarta(null);
    setRezultat(null);
    setModalMode('preview');
    setOdabraneUsluge([]);
  };

  // Potvrdi kupovinu — sada šaljemo CELE usluge (sa slikama i svim poljima)
  const potvrdiKupovinu = async () => {
    if (!modalKarta) return;
    try {
      setBusy(true);
      setRezultat(null);

      const token = await AsyncStorage.getItem('jwt_token');
      if (!token) {
        setBusy(false);
        setRezultat('greska');
        openInfo('Kupovina nije uspela', 'Niste prijavljeni.');
        return;
      }

      const sesijeSrc   = (modalKarta?.sesije?.length ? modalKarta.sesije : (dogadjaj?.sesije || []));
      const sesijeLight = (sesijeSrc || []).map(lightSesija);

      let kolicina = qty;
      if (modalKarta.dostupneKarte != null) {
        kolicina = Math.min(kolicina, modalKarta.dostupneKarte);
      }
      kolicina = Math.min(kolicina, 4); // ⬅️ max 4

      const uslugeFull = odabraneUsluge || [];
      const kartaId  = modalKarta?.id ?? modalKarta?.Id ?? modalKarta?._id ?? modalKarta?.kartaId ?? modalKarta?.KartaId ?? null;
      const ukupnoPara = (Number(modalKarta?.cena) || 0) * (Number(kolicina) || 1);

      const kartaPayload = {
        idDogadjaja: String(id),
        nazivKarte: modalKarta?.naziv ?? '',
        nazivDogadjaja: dogadjaj?.naziv ?? '',
        lokacijadogadjaja: dogadjaj?.lokacija ?? '',
        kartaId: kartaId ?? undefined,
        sesije: sesijeLight,
        rezervisaneUsluge: uslugeFull,
      };

      const payload = {
        ukupnoPara,
        kolicina,
        karta: kartaPayload,
        dostupno: modalKarta?.dostupneKarte ?? -1,
        // kompat kopije
        UkupnoPara: ukupnoPara,
        Kolicina: kolicina,
        Karta: kartaPayload,
      };

      const res = await fetch(`${API_URL}/api/KupiKarte`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(payload),
      });

      if (res.status === 413) {
        setBusy(false);
        setRezultat('greska');
        openInfo('Kupovina nije uspela', 'HTTP 413 (payload prevelik). Payload sada sadrži cele usluge sa slikama.');
        return;
      }

      const data = await parseJsonSafe(res);
      const poruka = (data?.poruka || data?.message || '').toString();
      const txtLower = poruka.normalize('NFKD').toLowerCase();

      // backend poruka signalizuje grešku iako je HTTP 200
      const izBackGreska =
        txtLower.includes('greš') || txtLower.includes('gres') || txtLower.includes('nedovoljno');

      if (res.ok && !izBackGreska) {
        // ✅ SUCCESS
        if (Array.isArray(dogadjaj?.karte)) {
          const azurirane = dogadjaj.karte.map(k =>
            k.naziv === modalKarta.naziv
              ? { ...k, dostupneKarte: k.dostupneKarte != null ? Math.max(0, (k.dostupneKarte || 0) - kolicina) : k.dostupneKarte }
              : k
          );
          setDogadjaj(prev => ({ ...prev, karte: azurirane }));
        }
        setBusy(false);
        setModalOpen(false);
        setSuccessOpen(true);
        setOdabraneUsluge([]);
      } else {
        // ❌ ERROR – bilo pravi HTTP error ili "200 + poruka o grešci"
        const isNedovoljno = txtLower.includes('nedovoljno') || res.status === 402;

        setRezultat(isNedovoljno ? 'nedovoljno' : 'greska');
        setBusy(false);

        if (isNedovoljno) {
          // otvori modal sa dugmetom ka novčaniku
          setInsufficientOpen(true);
        } else {
          // ako je 200 ali je greska u poruci → NEMOJ da prikazuješ "HTTP 200"
          const statusTxt = res.ok ? '' : `HTTP ${res.status}\n`;
          const bodyTxt = poruka || 'Došlo je do greške. Pokušajte ponovo.';
          openInfo('Kupovina nije uspela', `${statusTxt}${bodyTxt}`);
        }
      }
    } catch {
      setBusy(false);
      setRezultat('greska');
      openInfo('Greška', 'Došlo je do greške prilikom kupovine.');
    }
  };

  if (loading || !dogadjaj)
    return (
      <SafeAreaWrapper style={{ flex: 1, backgroundColor: '#F8FAFF', justifyContent: 'center', alignItems: 'center' }}>
        <Text style={{ fontSize: 18, color: '#4A628A' }}>Učitavanje...</Text>
      </SafeAreaWrapper>
    );

  const slike = dogadjaj.slike?.length
    ? dogadjaj.slike.map((s) =>
        typeof s === 'string' && s.startsWith('data:')
          ? { uri: s }
          : { uri: `data:image/jpeg;base64,${s.$binary?.base64 || s}` }
      )
    : [{ uri: 'https://images.unsplash.com/photo-1464983953574-0892a716854b?auto=format&fit=cover&w=900&q=80' }];

  const mapa = dogadjaj.mapa || {};
  const pinovi = mapa.pinovi || mapa.Pinovi || [];
  const zone = mapa.zone || mapa.Zone || [];
  const tipovi = mapa.tipovi || mapa.Tipovi || [];
  let centar = mapa.centar || mapa.Centar;
  if (!centar) {
    centar = pinovi.length > 0 ? (pinovi[0].Pozicija || pinovi[0].pozicija) : [44.0128, 20.9110];
  }

  // PREPROCESS map data for WebView/Leaflet
  const centerLL = toLatLng(centar);

  const tipoviById = {};
  tipovi.forEach(t => {
    const key = String(t.Id ?? t.id ?? '');
    if (key) tipoviById[key] = t;
  });

  const pinsProcessed = (pinovi || []).map((pin) => {
    const pos = toLatLng(pin.Pozicija || pin.pozicija);
    if (!isFinite(pos.latitude) || !isFinite(pos.longitude)) return null;
    const tip = tipoviById[String(pin.TipId ?? pin.tipId ?? '')] || {};
    const emoji = tip.Emoji || tip.emoji || '📍';
    const title = tip.Naziv || tip.naziv || 'Pin';
    const desc = pin.Opis || pin.opis || '';
    return { lat: pos.latitude, lng: pos.longitude, emoji, title, desc, tip: title };
  }).filter(Boolean);

  const zonesProcessed = (zone || []).map((z) => {
    const coords = (z.Tacke || z.tacke || []).map(toLatLng).map(c => [c.latitude, c.longitude]);
    if (!coords.length) return null;
    const stroke = z.Boja || z.boja || '#2196f3';
    const fill   = stroke;
    const desc   = z.Opis || z.opis || '';
    return { coords, stroke, fill, desc };
  }).filter(Boolean);

  const leafletHtml = buildLeafletHtml({
    center: centerLL,
    pins: pinsProcessed,
    zones: zonesProcessed,
    mapType,
  });

  const podDogadjaji = dogadjaj.podDogadjaji || dogadjaj.PodDogadjaji || dogadjaj.poddogadjaji || [];

  // Success modal
  const SuccessModal = ({ visible, onClose }) => {
    if (!visible) return null;
    return (
      <Modal visible transparent animationType="fade" onRequestClose={onClose}>
        <View style={successStyles.overlay}>
          <View style={successStyles.card}>
            <View style={successStyles.iconWrap}>
              <Ionicons name="checkmark-circle" size={64} color="#22c55e" />
            </View>
            <Text style={successStyles.title}>Uspešno!</Text>
            <Text style={successStyles.text}>Uspešno ste kupili karte.</Text>
            <TouchableOpacity onPress={onClose} style={successStyles.btn}>
              <Text style={successStyles.btnTxt}>U redu</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    );
  };

  // ⚠️ Insufficient funds modal
  const InsufficientFundsModal = ({ visible, onClose, onAddFunds }) => {
    if (!visible) return null;
    return (
      <Modal visible transparent animationType="fade" onRequestClose={onClose}>
        <View style={successStyles.overlay}>
          <View style={[successStyles.card, { alignItems: 'stretch' }]}>
            <View style={{ alignItems: 'center' }}>
              <View style={[successStyles.iconWrap, { marginBottom: 4 }]}>
                <Ionicons name="alert-circle" size={56} color="#f59e0b" />
              </View>
              <Text style={[successStyles.title, { color: '#111827' }]}>Nedovoljno sredstava</Text>
              <Text style={[successStyles.text, { color: '#374151' }]}>
                Na vašem novčaniku nema dovoljno sredstava za ovu kupovinu.
              </Text>
            </View>

            <View style={{ flexDirection:'row', justifyContent:'flex-end', marginTop: 14 }}>
              <TouchableOpacity onPress={onClose} style={[successStyles.btn, { backgroundColor:'#e5e7eb', marginRight:8 }]}>
                <Text style={[successStyles.btnTxt, { color:'#111827' }]}>U redu</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={onAddFunds} style={[successStyles.btn, { backgroundColor:'#4A628A' }]}>
                <Text style={successStyles.btnTxt}>Dodaj sredstva</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    );
  };

  // ℹ️ Reusable info modal (umesto Alert.alert)
  const InfoModal = ({ visible, title, message, primary, secondary, onPrimary, onSecondary, onClose }) => {
    if (!visible) return null;
    return (
      <Modal visible transparent animationType="fade" onRequestClose={onClose}>
        <View style={successStyles.overlay}>
          <View style={[successStyles.card, { alignItems: 'stretch' }]}>
            <View style={{ alignItems:'center' }}>
              <View style={[successStyles.iconWrap, { marginBottom: 4 }]}>
                <Ionicons name="information-circle" size={56} color="#4A628A" />
              </View>
              <Text style={[successStyles.title, { color:'#111827', textAlign:'center' }]}>{title}</Text>
              <Text style={[successStyles.text, { color:'#374151', marginTop: 4, textAlign:'center' }]}>{message}</Text>
            </View>

            <View style={{ flexDirection:'row', justifyContent:'flex-end', marginTop: 14 }}>
              {secondary && (
                <TouchableOpacity
                  onPress={onSecondary || onClose}
                  style={[successStyles.btn, { backgroundColor:'#e5e7eb', marginRight:8 }]}
                >
                  <Text style={[successStyles.btnTxt, { color:'#111827' }]}>{secondary}</Text>
                </TouchableOpacity>
              )}
              <TouchableOpacity
                onPress={onPrimary || onClose}
                style={[successStyles.btn, { backgroundColor:'#4A628A' }]}
              >
                <Text style={successStyles.btnTxt}>{primary || 'U redu'}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    );
  };

  return (
    <SafeAreaWrapper style={styles.safe}>
      <ScrollView contentContainerStyle={{ paddingBottom: 30 }} scrollEnabled={pageScrollEnabled}>
        {/* Galerija */}
        <View>
          <FlatList
            data={slike}
            ref={galerijaRef}
            keyExtractor={(_, i) => i + ''}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            style={styles.galerija}
            onMomentumScrollEnd={(ev) => setSlikaIdx(Math.round(ev.nativeEvent.contentOffset.x / width))}
            renderItem={({ item }) => (<Image source={item} style={styles.heroImage} resizeMode="cover" />)}
          />
          <View style={styles.dotsWrap}>
            {slike.map((_, i) => (<View key={i} style={[styles.dot, slikaIdx === i && styles.dotActive]} />))}
          </View>
        </View>

        {/* Info */}
        <View style={styles.infoCard}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <View style={{ flex: 1, paddingRight: 8 }}>
              <Text
                style={styles.title}
                numberOfLines={2}
                ellipsizeMode="tail"
              >
                {dogadjaj.naziv}
                <Text style={styles.trajanje}>  • {brojDana(dogadjaj.sesije)} {brojDana(dogadjaj.sesije) === 1 ? "dan" : "dana"}</Text>
              </Text>
            </View>
            <TouchableOpacity onPress={handleToggleOmiljeni} style={styles.starBtn}>
              <Ionicons name={omiljen ? "star" : "star-outline"} size={26} color={omiljen ? "#FFD93A" : "#A0AEC0"} />
            </TouchableOpacity>
          </View>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 7, marginBottom: 6 }}>
            {dogadjaj.kategorija?.map((k, i) => (<Text key={i} style={styles.kat}>{k}</Text>))}
          </View>
          <View style={styles.infoRow}><Ionicons name="location-sharp" size={16} color="#7BA7D7" /><Text style={styles.infoText}>{dogadjaj.lokacija}</Text></View>
          <View style={styles.infoRow}><Ionicons name="calendar" size={16} color="#7BA7D7" /><Text style={styles.infoText}>{sesijePeriod(dogadjaj.sesije)}</Text></View>
        </View>

        {/* Opis */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Opis događaja</Text>
          <View style={styles.sectionBox}><Text style={styles.paragraph}>{dogadjaj.opis || 'Nema opisa.'}</Text></View>
        </View>

        {/* Termini + Agenda dugme */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Termini</Text>
            {!!podDogadjaji?.length && (
              <TouchableOpacity onPress={() => setAgendaOpen(true)} style={styles.agendaBtn} activeOpacity={0.85}>
                <Ionicons name="list-outline" size={18} color="#486BA2" />
                <Text style={styles.agendaBtnTxt}>Agenda</Text>
              </TouchableOpacity>
            )}
          </View>
          <View style={styles.sectionBox}>
            {dogadjaj.sesije?.length ? (
              <View style={styles.sesijeBlock}>
                {dogadjaj.sesije.map((s, i) => (
                  <View key={i} style={styles.sesijaRow}>
                    <Ionicons name="time-outline" size={16} color="#9eb3dc" />
                    <Text style={styles.sesijaText}>
                      {`${formatDatumLat(s.datumPocetka)} : ${formatVreme(s.vremePocetka)} | ${formatDatumLat(s.datumKraja)} : ${formatVreme(s.vremeKraja)}`}
                    </Text>
                  </View>
                ))}
              </View>
            ) : <Text style={styles.sesijaRow}>Nema sesija.</Text>}
          </View>
        </View>

        {/* Mapa (Leaflet u WebView) */}
        <View style={styles.section}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <Text style={styles.sectionTitle}>Mapa događaja</Text>
            <TouchableOpacity
              onPress={() => setMapType(t => t === 'standard' ? 'satellite' : 'standard')}
              style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: '#E9F0FF', borderRadius: 9, paddingHorizontal: 11, paddingVertical: 6 }}>
              <Ionicons name={mapType === 'standard' ? "map" : "earth"} size={18} color="#486BA2" />
              <Text style={{ marginLeft: 5, color: '#486BA2', fontWeight: 'bold', fontSize: 15 }}>{mapType === 'standard' ? "Satelit" : "Mapa"}</Text>
            </TouchableOpacity>
          </View>

          {(pinsProcessed.length === 0 && zonesProcessed.length === 0) ? (
            <Text style={styles.paragraph}>Nema mape za ovaj događaj.</Text>
          ) : (
            <View style={{ width: '100%', height: 220, borderRadius: 15, overflow: 'hidden', marginTop: 10, backgroundColor: "#dfe5f3" }}>
              <WebView
                originWhitelist={['*']}
                style={{ flex: 1 }}
                source={{ html: leafletHtml }}
                javaScriptEnabled
                domStorageEnabled
                automaticallyAdjustContentInsets={false}
                scrollEnabled={false}
                onMessage={(e) => {
                  const msg = String(e.nativeEvent.data || '');
                  if (msg === 'MAP_TOUCH_START') setPageScrollEnabled(false);
                  if (msg === 'MAP_TOUCH_END')   setPageScrollEnabled(true);
                }}
              />
            </View>
          )}

          {/* Legenda */}
          <View style={styles.legenda}>
            {tipovi.length > 0 && (
              <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
                <Text style={styles.legendaTitle}>PINOVI: </Text>
                {tipovi.map((t, i) => (<Text key={i} style={styles.legendaPin}><Text style={styles.legendaEmoji}>{t.Emoji || t.emoji}</Text> {t.Naziv || t.naziv} </Text>))}
              </View>
            )}
            {zonesProcessed.length > 0 && (
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 3 }}>
                {zone.map((z, i) => (
                  <View key={i} style={{ flexDirection: 'row', alignItems: 'center', marginRight: 10 }}>
                    <View style={[styles.zoneColor, { backgroundColor: z.Boja || z.boja }]} />
                    <Text style={{ fontSize: 15, color: '#374968' }}>{z.Opis || z.opis}</Text>
                  </View>
                ))}
              </View>
            )}
          </View>
        </View>

        {/* Karte */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Karte</Text>
          <View style={styles.sectionBox}>
            {(!dogadjaj.karte || minCenaKarta(dogadjaj.karte) === 0) ? (
              <Text style={styles.paragraph}>Ovaj događaj je <Text style={{ fontWeight: 'bold' }}>besplatan</Text>.</Text>
            ) : (
              dogadjaj.karte.map((karta, i) => {
                const sveSesije = karta.sesije?.length ? karta.sesije : dogadjaj.sesije;
                const datumi = sveSesije.map(s => new Date(s.datumPocetka));
                const minDatum = new Date(Math.min(...datumi));
                const maxDatum = new Date(Math.max(...datumi));
                const soldOut = karta.dostupneKarte != null && karta.dostupneKarte <= 0;

                return (
                  <TouchableOpacity
                    key={i}
                    activeOpacity={0.9}
                    onPress={() => (soldOut ? null : openPreview(karta))}
                    disabled={soldOut}
                    style={[styles.kartaCardBeautiful, soldOut && { opacity: 0.5 }]}
                  >
                    <View style={{ flex: 1 }}>
                      <Text style={styles.kartaNazivBeautiful}>{karta.naziv}</Text>
                      <Text style={styles.kartaTipBeautiful}>{karta.tip}</Text>
                      <Text style={styles.kartaCenaBeautiful}>{karta.cena} RSD</Text>
                      {minDatum.getTime() === maxDatum.getTime() ? (
                        <>
                          <Text style={styles.kartaDatumBeautiful}>{formatDatumLat(minDatum)}</Text>
                          <Text style={styles.kartaDatumBeautiful}>Start: {formatVreme(sveSesije[0]?.vremePocetka)}</Text>
                        </>
                      ) : (
                        <>
                          <Text style={styles.kartaDatumBeautiful}>Važi: {formatDatumLat(minDatum)} – {formatDatumLat(maxDatum)}</Text>
                          <Text style={styles.kartaDatumBeautiful}>Start: {formatVreme(sveSesije[0]?.vremePocetka)}</Text>
                        </>
                      )}
                      {karta.dostupneKarte != null ? <Text style={[styles.kartaDatumBeautiful, { marginTop: 4 }]}>Dostupno: {karta.dostupneKarte}</Text> : null}
                    </View>
                    <View style={styles.kartaIconBtn}>
                      <Ionicons name="cash-outline" size={26} color="#4A628A" />
                    </View>
                  </TouchableOpacity>
                );
              })
            )}
          </View>
        </View>

        {/* Organizator */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Organizator</Text>
          <View style={styles.sectionBox}>
            {org ? (
              <View style={styles.orgCard}>
                <TouchableOpacity
                  activeOpacity={0.85}
                  onPress={() => {
                    const idOrg = normId(org?.id ?? org?.Id ?? dogadjaj?.korisnikId);
                    if (idOrg) navigation.navigate('ProfilJavni', { id: String(idOrg) });
                  }}
                  style={styles.orgTapArea}
                >
                  <Image
                    source={
                      org.slikaBase64
                        ? { uri: `data:image/jpeg;base64,${org.slikaBase64}` }
                        : { uri: "https://ui-avatars.com/api/?name=" + encodeURIComponent(org.ime || org.username || "Korisnik") }
                    }
                    style={styles.orgImg}
                  />
                  <View style={styles.orgInfo}>
                    <Text style={styles.orgIme}>{org.ime} {org.prezime}</Text>
                    <Text style={styles.orgUsername}>@{org.username}</Text>
                    <Text style={styles.orgZanimanje}>{org.zanimanje}</Text>
                    <Text style={styles.orgEmail}>{org.email}</Text>
                  </View>
                </TouchableOpacity>

                {!isMeOrg && (
                  <IconFollowButton
                    isFollowing={pratiOrg}
                    onFollow={handleFollowOrg}
                    onUnfollow={handleUnfollowOrg}
                    busy={busyFollowOrg}
                  />
                )}
              </View>
            ) : <Text style={styles.orgBlank}>Organizator nije pronađen ili nemate pristup.</Text>}
          </View>
        </View>
      </ScrollView>

      {/* KUPI KARTE modal */}
      <TicketModal
        visible={modalOpen}
        mode={modalMode}
        karta={modalKarta}
        slikaDogadjaja={
          dogadjaj.slike?.[0]
            ? (typeof dogadjaj.slike[0] === 'string' && dogadjaj.slike[0].startsWith('data:')
                ? dogadjaj.slike[0]
                : `data:image/jpeg;base64,${dogadjaj.slike[0].$binary?.base64 || dogadjaj.slike[0]}`)
            : null
        }
        qty={qty}
        setQty={setQtyClamped}
        ukupno={(Number(modalKarta?.cena) || 0) * (Number(qty) || 1)}
        setMode={setModeSafe}
        onClose={closeModal}
        onPotvrdi={potvrdiKupovinu}
        busy={busy}
        rezultat={rezultat}
        // resursi + izbor
        resursi={modalKarta?.usluge || []}
        odabraneUsluge={odabraneUsluge}
        setOdabraneUsluge={setOdabraneUsluge}
        openInfo={openInfo}
      />

      {/* AGENDA modal */}
      <AgendaModal
        visible={agendaOpen}
        onClose={() => setAgendaOpen(false)}
        podDogadjaji={podDogadjaji}
      />

      {/* SUCCESS popup */}
      <SuccessModal
        visible={successOpen}
        onClose={() => setSuccessOpen(false)}
      />

      {/* ⚠️ Nedovoljno sredstava popup */}
      <InsufficientFundsModal
        visible={insufficientOpen}
        onClose={() => setInsufficientOpen(false)}
        onAddFunds={() => {
          setInsufficientOpen(false);
          navigation.navigate('Novcanik'); // ← zameni imenom tvoje rute ako je drugačije
        }}
      />

      {/* ℹ️ Info modal (umesto Alert.alert) */}
      <InfoModal
        visible={info.open}
        title={info.title}
        message={info.message}
        primary={info.primary}
        secondary={info.secondary}
        onPrimary={() => { info.onPrimary?.(); closeInfo(); }}
        onSecondary={() => { info.onSecondary?.(); closeInfo(); }}
        onClose={closeInfo}
      />
    </SafeAreaWrapper>
  );
}

/* ----------------------- Styles ----------------------- */
const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F8FAFF' },
  galerija: { width: '100%', height: 260 },
  heroImage: { width, height: 260 },
  dotsWrap: { flexDirection: 'row', justifyContent: 'center', marginTop: -18, marginBottom: 8 },
  dot: { width: 8, height: 8, borderRadius: 4, margin: 3, backgroundColor: '#e5e7eb' },
  dotActive: { backgroundColor: '#4A628A' },

  infoCard: { backgroundColor: '#fff', padding: 18, marginHorizontal: 16, borderRadius: 17, marginTop: -35, elevation: 4 },
  title: { fontSize: 23, fontWeight: 'bold', color: '#22324D', marginBottom: 3 },
  trajanje: { fontSize: 14, color: '#7BA7D7', fontWeight: '700' },
  starBtn: { padding: 6, alignSelf: 'flex-start' }, // drži zvezdicu u okviru i kad je naslov višeredni
  kat: { fontSize: 14, color: '#566795', backgroundColor: '#EEF3FF', borderRadius: 7, paddingHorizontal: 9, paddingVertical: 2, marginRight: 4, marginTop: 2 },
  infoRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 6 },
  infoText: { marginLeft: 9, color: '#45517a', fontSize: 16 },

  section: { paddingHorizontal: 18, marginTop: 21 },
  sectionTitle: { fontSize: 17, fontWeight: 'bold', marginBottom: 6, color: '#4A628A' },
  sectionBox: { backgroundColor: '#fff', borderRadius: 11, padding: 12, elevation: 2, marginBottom: 6 },
  paragraph: { color: '#4c546d', lineHeight: 20, fontSize: 15 },

  sesijeBlock: { marginTop: 2 },
  sesijaRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 5 },
  sesijaText: { color: '#49558a', fontSize: 15, marginLeft: 8 },

  legenda: { marginTop: 9, marginLeft: 2 },
  legendaTitle: { fontWeight: 'bold', color: '#22324D' },
  legendaPin: { fontSize: 15, marginRight: 8 },
  legendaEmoji: { fontSize: 16 },
  zoneColor: { width: 16, height: 16, borderRadius: 4, marginRight: 3, borderWidth: 1, borderColor: '#e5e7eb', marginBottom: 1 },

  kartaCardBeautiful: { backgroundColor: '#EEF3FF', borderRadius: 12, padding: 16, marginVertical: 8, flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: "#e0e7ff" },
  kartaNazivBeautiful: { color: '#22324D', fontWeight: 'bold', fontSize: 17, marginBottom: 2 },
  kartaTipBeautiful: { color: '#7BA7D7', fontWeight: '500', fontSize: 14, marginBottom: 2 },
  kartaCenaBeautiful: { color: '#4A628A', fontWeight: 'bold', fontSize: 17, marginTop: 2 },
  kartaDatumBeautiful: { color: '#49558a', fontSize: 13, marginTop: 1 },
  kartaIconBtn: { padding: 9, borderRadius: 100, backgroundColor: '#eaf0ff', alignItems: 'center', justifyContent: 'center' },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  // Organizator
  orgCard: { backgroundColor: '#f7faff', borderRadius: 12, alignItems: 'center', padding: 12, marginTop: 4, flexDirection: 'row', justifyContent: 'space-between' },
  orgTapArea: { flexDirection: 'row', alignItems: 'center', gap: 13, flex: 1, paddingRight: 12 },
  orgImg: { width: 64, height: 64, borderRadius: 33, backgroundColor: '#f4f7ff' },
  orgInfo: { flex: 1, minWidth: 50 },
  orgIme: { fontWeight: 'bold', color: '#22324D', fontSize: 16 },
  orgUsername: { color: '#7BA7D7', fontSize: 14, marginBottom: 2 },
  orgZanimanje: { color: '#445', fontSize: 14, marginBottom: 2 },
  orgOmeni: { color: '#445', fontSize: 14, marginTop: 2 },
  orgEmail: { color: '#324060', fontSize: 13, marginTop: 4 },
  orgBlank: { color: '#445070', fontSize: 15 },

  // Follow icon-only
  followIconBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#EEF3FF',
    borderWidth: 1,
    borderColor: '#d8e3ff',
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    overflow: 'visible',
  },
  followBadge: {
    position: 'absolute',
    right: 4,
    bottom: 4,
    width: 16,
    height: 16,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.2,
    borderColor: '#fff',
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 2,
    shadowOffset: { width: 0, height: 1 },
    elevation: 2,
  },
  followRing: {
    position: 'absolute',
    left: 0, top: 0,
    width: 44, height: 44, borderRadius: 22,
    borderWidth: 2,
  },

  // Agenda button
  agendaBtn: { flexDirection:'row', alignItems:'center', backgroundColor:'#E9F0FF', borderRadius:9, paddingHorizontal:11, paddingVertical:6 },
  agendaBtnTxt: { marginLeft: 6, color:'#486BA2', fontWeight:'bold', fontSize:15 },
});

const agendaStyles = StyleSheet.create({
  overlay: { flex:1, backgroundColor:'rgba(0,0,0,0.25)', alignItems:'center', justifyContent:'center' },
  sheet: { width:'92%', maxHeight:'80%', backgroundColor:'#fff', borderRadius:16, padding:14, elevation:12 },
  header: { flexDirection:'row', alignItems:'center', justifyContent:'space-between' },
  hLeft: { flexDirection:'row', alignItems:'center' },
  hBadge: { width:32, height:32, borderRadius:10, backgroundColor:'#E9F0FF', alignItems:'center', justifyContent:'center', marginRight:8 },
  hTitle: { fontSize:18, fontWeight:'bold', color:'#22324D' },
  hClose: { padding:8 },

  chip: { backgroundColor:'#EDF4FF', borderWidth:1, borderColor:'#D7E6FF', paddingHorizontal:12, paddingVertical:7, borderRadius:10, marginRight:8 },
  chipActive: { backgroundColor:'#EAF1FF', borderColor:'#CFE0FF' },
  chipTxt: { color:'#4A628A', fontWeight:'800', fontSize:13 },
  chipTxtActive: { color:'#3B5CC6' },

  empty: { textAlign:'center', color:'#6c7aa7', marginTop:16 },

  item: { flexDirection:'row', alignItems:'center', paddingVertical:8, borderBottomWidth:1, borderBottomColor:'#F0F3FA' },
  itemLeft: { marginRight:10 },
  itemImg: { width:56, height:56, borderRadius:8, backgroundColor: '#f1f5ff' },
  itemBody: { flex:1 },
  itemTitle: { color:'#22324D', fontWeight:'800', fontSize:15.5 },
  itemTime: { color:'#53608f', marginLeft:6, fontSize:13.5 },
});

const successStyles = StyleSheet.create({
  overlay: { flex:1, backgroundColor:'rgba(0,0,0,0.25)', alignItems:'center', justifyContent:'center' },
  card: { width:'80%', backgroundColor:'#fff', borderRadius:16, padding:18, alignItems:'center' },
  iconWrap: { marginBottom: 8 },
  title: { fontSize:20, fontWeight:'800', color:'#0f172a', marginBottom: 4 },
  text: { fontSize:15, color:'#334155', textAlign:'center' },
  btn: { marginTop:14, backgroundColor:'#22c55e', borderRadius:10, paddingVertical:10, paddingHorizontal:18 },
  btnTxt: { color:'#fff', fontWeight:'800' }
});
