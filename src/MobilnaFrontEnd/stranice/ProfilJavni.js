// ProfilJavni.js
import React, { useCallback, useMemo, useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  RefreshControl,
  Animated,
  Easing,
} from 'react-native';
import { useRoute, useFocusEffect } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import { API_URL } from '../config';
import SafeAreaWrapper from '../komponente/SafeAreaWrapper';
/* =========================
   Helpers
   ========================= */
const fmtDate = (iso) => {
  if (!iso) return '';
  const d = new Date(iso);
  if (isNaN(d)) return '';
  return d.toLocaleDateString('sr-RS');
};

const avatarSrc = (korisnik) => {
  if (korisnik?.slikaBase64) {
    return { uri: `data:image/jpeg;base64,${korisnik.slikaBase64}` };
  }
  const label = encodeURIComponent(korisnik?.ime || korisnik?.username || 'Korisnik');
  return { uri: `https://ui-avatars.com/api/?name=${label}` };
};

const normId = (v) => String(v ?? '').trim();

const extractId = (x) => {
  if (x == null) return '';
  if (typeof x !== 'object') return x;
  return (
    x.id ??
    x.Id ??
    x.korisnikId ??
    x.userId ??
    x.korisnikID ??
    Object.values(x)[0]?.id ??
    Object.keys(x)[0] ??
    ''
  );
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

/* =========================
   Follow Button (čovečuljak) + SMOOTH ANIMACIJE
   ========================= */
const AnimatedTouchable = Animated.createAnimatedComponent(require('react-native').TouchableOpacity);

function FollowButton({ isFollowing, onFollow, onUnfollow, busy }) {
  const pressScale = useRef(new Animated.Value(1)).current;
  const progress = useRef(new Animated.Value(isFollowing ? 1 : 0)).current; // 0=Prati, 1=Otprati

  // Kada se prop promeni (npr. posle API), glatko animiraj stanje
  useEffect(() => {
    Animated.timing(progress, {
      toValue: isFollowing ? 1 : 0,
      duration: 280,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false, // zbog boja
    }).start();
  }, [isFollowing, progress]);

  const onPressIn = () =>
    Animated.spring(pressScale, { toValue: 0.97, useNativeDriver: true, friction: 6 }).start();
  const onPressOut = () =>
    Animated.spring(pressScale, { toValue: 1, useNativeDriver: true, friction: 6 }).start();

  const handlePress = () => {
    if (busy) return;
    isFollowing ? onUnfollow() : onFollow();
  };

  // Interpolacije
  const bg = progress.interpolate({
    inputRange: [0, 1],
    outputRange: ['#4A628A', '#ffffff'],
  });
  const border = progress.interpolate({
    inputRange: [0, 1],
    outputRange: ['rgba(0,0,0,0)', '#d8e3ff'],
  });
  const txtColor = progress.interpolate({
    inputRange: [0, 1],
    outputRange: ['#ffffff', '#3B5CC6'],
  });
  const addIconOpacity = progress.interpolate({ inputRange: [0, 1], outputRange: [1, 0] });
  const addIconTranslate = progress.interpolate({ inputRange: [0, 1], outputRange: [0, -8] });
  const personIconOpacity = progress.interpolate({ inputRange: [0, 1], outputRange: [0, 1] });
  const personIconTranslate = progress.interpolate({ inputRange: [0, 1], outputRange: [8, 0] });
  const badgeScale = progress.interpolate({ inputRange: [0, 0.6, 1], outputRange: [0.01, 1.12, 1] });
  const badgeOpacity = progress.interpolate({ inputRange: [0, 0.4, 1], outputRange: [0, 0.6, 1] });

  return (
    <Animated.View style={{ transform: [{ scale: pressScale }] }}>
      <AnimatedTouchable
        activeOpacity={0.9}
        onPressIn={onPressIn}
        onPressOut={onPressOut}
        onPress={handlePress}
        style={[
          styles.followBtnBase,
          {
            backgroundColor: bg,
            borderColor: border,
          },
          busy && { opacity: 0.7 },
        ]}
        disabled={busy}
      >
        {/* Ikone preklopljene za crossfade/slide */}
        <View style={styles.followIconArea}>
          <Animated.View
            style={[
              styles.followIconLayer,
              { opacity: addIconOpacity, transform: [{ translateY: addIconTranslate }] },
            ]}
          >
            <Ionicons name="person-add-outline" size={18} color="#fff" />
          </Animated.View>

          <Animated.View
            style={[
              styles.followIconLayer,
              { opacity: personIconOpacity, transform: [{ translateY: personIconTranslate }] },
            ]}
          >
            <Ionicons name="person-outline" size={18} color="#3B5CC6" />
            <Animated.View
              style={[
                styles.followBadge,
                { transform: [{ scale: badgeScale }], opacity: badgeOpacity },
              ]}
            >
              <Ionicons name="checkmark" size={10} color="#fff" />
            </Animated.View>
          </Animated.View>
        </View>

        {/* Labela sa cross-color animacijom */}
        <Animated.Text style={[styles.followText, { color: txtColor }]}>
          {busy ? '...' : isFollowing ? 'Otprati' : 'Prati'}
        </Animated.Text>
      </AnimatedTouchable>
    </Animated.View>
  );
}

/* =========================
   ProfilJavni Screen
   ========================= */
export default function ProfilJavni({ idkorisnika: idProp }) {
  const route = useRoute();
  const idkorisnika = idProp ?? route.params?.id ?? route.params?.idkorisnika;

  const [ja, setJa] = useState(null);
  const [korisnik, setKorisnik] = useState(null);
  const [praceniIds, setPraceniIds] = useState([]); // niz string ID-jeva
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [busyFollow, setBusyFollow] = useState(false);

  // Animacija brojaca pratilaca (bounce)
  const followersScale = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    if (korisnik?.brojPratioca != null) {
      Animated.sequence([
        Animated.timing(followersScale, { toValue: 1.08, duration: 120, useNativeDriver: true }),
        Animated.spring(followersScale, { toValue: 1, friction: 5, useNativeDriver: true }),
      ]).start();
    }
  }, [korisnik?.brojPratioca, followersScale]);

  const prati = useMemo(() => {
    if (!korisnik) return false;
    return praceniIds.includes(normId(idkorisnika));
  }, [praceniIds, korisnik, idkorisnika]);

  const fetchJa = useCallback(async (token) => {
    const meRes = await fetch(`${API_URL}/api/DajKorisnika`, {
      headers: { Authorization: `Bearer ${token}` },
    }).catch(() => null);
    if (meRes?.ok) setJa(await parseJsonSafe(meRes));
    else setJa(null);
  }, []);

  const fetchKorisnik = useCallback(
    async (token) => {
      const kRes = await fetch(`${API_URL}/api/DajKorisnika/po-id/${idkorisnika}`, {
        headers: { Authorization: `Bearer ${token}` },
      }).catch(() => null);
      if (kRes?.ok) setKorisnik(await parseJsonSafe(kRes));
      else setKorisnik(null);
    },
    [idkorisnika]
  );

  const getPraceniIds = useCallback(async (token) => {
    const pRes = await fetch(`${API_URL}/api/PracenjeKorisnikaKontroler/ListaZapracenih`, {
      headers: { Authorization: `Bearer ${token}` },
    }).catch(() => null);

    if (!pRes?.ok) return [];
    const raw = (await parseJsonSafe(pRes)) || [];
    const ids = Array.isArray(raw) ? raw.map((x) => normId(extractId(x))) : [];
    return ids.filter(Boolean);
  }, []);

  const fetchPraceni = useCallback(
    async (token) => {
      const ids = await getPraceniIds(token);
      setPraceniIds(ids);
    },
    [getPraceniIds]
  );

  const loadData = useCallback(async () => {
    if (!idkorisnika) return;
    try {
      setLoading(true);
      const token = await AsyncStorage.getItem('jwt_token');
      await Promise.all([fetchJa(token), fetchKorisnik(token), fetchPraceni(token)]);
    } catch {
      // noop
    } finally {
      setLoading(false);
    }
  }, [idkorisnika, fetchJa, fetchKorisnik, fetchPraceni]);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData])
  );

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  }, [loadData]);

  // Uvek povuci sveže stanje pre "Prati" (da ne dupliramo ako je već sa weba)
  const ensureLatestFollowState = useCallback(async () => {
    const token = await AsyncStorage.getItem('jwt_token');
    const ids = await getPraceniIds(token);
    setPraceniIds(ids);
    return ids.includes(normId(idkorisnika));
  }, [getPraceniIds, idkorisnika]);

  const handleFollow = useCallback(async () => {
    if (busyFollow) return;
    try {
      setBusyFollow(true);

      const already = await ensureLatestFollowState();
      if (already) {
        setBusyFollow(false);
        return;
      }

      const token = await AsyncStorage.getItem('jwt_token');
      await fetch(
        `${API_URL}/api/PracenjeKorisnikaKontroler/Zaprati?korisnikZaZapracivanjeId=${idkorisnika}`,
        { headers: { Authorization: `Bearer ${token}` } }
      ).then((r) => r.text());

      const ids = await getPraceniIds(token);
      setPraceniIds(ids);
      setKorisnik((prev) => (prev ? { ...prev, brojPratioca: (prev.brojPratioca || 0) + 1 } : prev));
    } catch {
      // noop
    } finally {
      setBusyFollow(false);
    }
  }, [idkorisnika, ensureLatestFollowState, getPraceniIds, busyFollow]);

  const handleUnfollow = useCallback(async () => {
    if (busyFollow) return;
    try {
      setBusyFollow(true);
      const token = await AsyncStorage.getItem('jwt_token');
      await fetch(
        `${API_URL}/api/PracenjeKorisnikaKontroler/Otprati?korisnikId=${idkorisnika}`,
        { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } }
      ).then((r) => r.text());

      const ids = await getPraceniIds(token);
      setPraceniIds(ids);
      setKorisnik((prev) =>
        prev ? { ...prev, brojPratioca: Math.max(0, (prev.brojPratioca || 0) - 1) } : prev
      );
    } catch {
      // noop
    } finally {
      setBusyFollow(false);
    }
  }, [idkorisnika, getPraceniIds, busyFollow]);

  if (loading || !korisnik) {
    return (
      <SafeAreaWrapper style={styles.safe}>
        <View style={styles.center}>
          <Text style={styles.loadingTxt}>Učitavanje profila…</Text>
        </View>
      </SafeAreaWrapper>
    );
  }

  const isMe = normId(ja?.id) === normId(idkorisnika);
  const datum = fmtDate(korisnik.datumRodjenja);

  return (
    <SafeAreaWrapper style={styles.safe}>
      <ScrollView
        contentContainerStyle={{ paddingBottom: 28 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        {/* Header */}
        <View style={styles.headerCard}>
          <View style={styles.headerTop}>
            <Image source={avatarSrc(korisnik)} style={styles.avatar} />
            <View style={{ flex: 1, marginLeft: 14 }}>
              <Text style={styles.name}>
                {korisnik?.ime} {korisnik?.prezime}
              </Text>
              {korisnik?.username ? <Text style={styles.username}>@{korisnik.username}</Text> : null}

              {!isMe ? (
                <View style={styles.actionsRow}>
                  <FollowButton
                    isFollowing={prati}
                    onFollow={handleFollow}
                    onUnfollow={handleUnfollow}
                    busy={busyFollow}
                  />
                </View>
              ) : null}
            </View>
          </View>

          {/* Statistike */}
          <View style={styles.statsRow}>
            <View style={styles.statCard}>
              <Text style={styles.statLabel}>Prati</Text>
              <Text style={styles.statValue}>{korisnik?.brojPracenih ?? 0}</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statLabel}>Pratioci</Text>
              <Animated.Text style={[styles.statValue, { transform: [{ scale: followersScale }] }]}>
                {korisnik?.brojPratioca ?? 0}
              </Animated.Text>
            </View>
          </View>
        </View>

        {/* O meni */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>O meni</Text>
          <View style={styles.box}>
            <Text style={styles.paragraph}>{korisnik?.omeni || 'Ovaj korisnik još nema opis.'}</Text>
          </View>
        </View>

        {/* Osnovne informacije */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Osnovne informacije</Text>
          <View style={styles.infoGrid}>
            <View style={styles.infoItem}>
              <Ionicons name="calendar-outline" size={18} color="#7BA7D7" />
              <Text style={styles.infoText}>
                Rođen/a: <Text style={styles.infoStrong}>{datum || '—'}</Text>
              </Text>
            </View>
            <View style={styles.infoItem}>
              <Ionicons name="briefcase-outline" size={18} color="#7BA7D7" />
              <Text style={styles.infoText}>
                Zanimanje: <Text style={styles.infoStrong}>{korisnik?.zanimanje || '—'}</Text>
              </Text>
            </View>
          </View>
        </View>

        {/* Interesovanja */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Interesovanja</Text>
          <View style={styles.box}>
            {Array.isArray(korisnik?.interesovanja) && korisnik.interesovanja.length > 0 ? (
              korisnik.interesovanja.map((it, idx) => (
                <View key={idx} style={{ marginBottom: 10 }}>
                  <Text style={styles.interCat}>{it.kategorija}</Text>
                  <View style={styles.tagWrap}>
                    {Array.isArray(it.tagovi) && it.tagovi.length > 0 ? (
                      it.tagovi.map((t, i) => (
                        <View key={`${idx}-${i}`} style={styles.tag}>
                          <Text style={styles.tagTxt}>{t}</Text>
                        </View>
                      ))
                    ) : (
                      <Text style={styles.noTags}>Nema tagova.</Text>
                    )}
                  </View>
                </View>
              ))
            ) : (
              <Text style={styles.paragraph}>Korisnik još nije dodao interesovanja.</Text>
            )}
          </View>
        </View>

        {/* Brojači kreiranih */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Aktivnosti</Text>
          <View style={styles.cards2}>
            <View style={styles.kpiCard}>
              <Ionicons name="ticket-outline" size={22} color="#4A628A" />
              <Text style={styles.kpiLabel}>Kreirani događaji</Text>
              <Text style={styles.kpiValue}>{korisnik?.brojKreiranihDogadjaja ?? 0}</Text>
            </View>
            <View style={styles.kpiCard}>
              <Ionicons name="pin-outline" size={22} color="#4A628A" />
              <Text style={styles.kpiLabel}>Kreirani resursi</Text>
              <Text style={styles.kpiValue}>{korisnik?.brojKreiranihResursa ?? 0}</Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaWrapper>
  );
}

/* =========================
   Styles
   ========================= */
const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F8FAFF' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  loadingTxt: { fontSize: 16, color: '#4A628A' },

  headerCard: {
    backgroundColor: '#fff',
    marginTop: 8,
    marginHorizontal: 16,
    borderRadius: 16,
    padding: 14,
    elevation: 2,
  },
  headerTop: { flexDirection: 'row', alignItems: 'center' },
  avatar: { width: 76, height: 76, borderRadius: 40, backgroundColor: '#eef3ff' },
  name: { fontSize: 18, fontWeight: '800', color: '#22324D' },
  username: { marginTop: 2, color: '#6b7aa7' },

  actionsRow: { flexDirection: 'row', marginTop: 10 },

  // Follow button base
  followBtnBase: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 999,
    borderWidth: 1,
    // senka
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
  },
  followIconArea: { width: 22, height: 18, justifyContent: 'center' },
  followIconLayer: { position: 'absolute', width: 22, height: 18, alignItems: 'center', justifyContent: 'center' },
  followBadge: {
    position: 'absolute',
    right: -6,
    bottom: -5,
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: '#38C172',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: '#fff',
  },
  followText: { fontWeight: '800', fontSize: 15 },

  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-evenly',
    marginTop: 12,
  },
  statCard: {
    backgroundColor: '#F3F6FF',
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 16,
    minWidth: 130,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e5ecff',
  },
  statLabel: { color: '#6b7aa7', fontWeight: '700' },
  statValue: { color: '#22324D', fontSize: 18, fontWeight: '900', marginTop: 2 },

  section: { paddingHorizontal: 16, marginTop: 18 },
  sectionTitle: { fontSize: 16, fontWeight: 'bold', color: '#4A628A', marginBottom: 6 },
  box: { backgroundColor: '#fff', borderRadius: 12, padding: 12, elevation: 1 },
  paragraph: { color: '#445070', lineHeight: 20, fontSize: 15 },

  infoGrid: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 12,
    elevation: 1,
  },
  infoItem: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  infoText: { marginLeft: 8, color: '#45517a', fontSize: 15 },
  infoStrong: { fontWeight: '700', color: '#22324D' },

  interCat: { fontWeight: '700', color: '#22324D', marginBottom: 6 },
  tagWrap: { flexDirection: 'row', flexWrap: 'wrap' },
  tag: {
    backgroundColor: '#EEF3FF',
    borderColor: '#dce6ff',
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    marginRight: 6,
    marginBottom: 6,
  },
  tagTxt: { color: '#566795', fontWeight: '600' },
  noTags: { color: 'gray' },

  cards2: { flexDirection: 'row', gap: 10 },
  kpiCard: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 12,
    elevation: 1,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#eaf0ff',
  },
  kpiLabel: { color: '#6b7aa7', fontWeight: '700', marginTop: 4 },
  kpiValue: { color: '#22324D', fontSize: 20, fontWeight: '900', marginTop: 2 },
});
