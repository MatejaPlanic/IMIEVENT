// ProfilJavni.js
import React, { useCallback, useMemo, useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  ScrollView,
  RefreshControl,
  Animated,
  Easing,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
} from 'react-native';
import { useRoute, useFocusEffect, useNavigation } from '@react-navigation/native';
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

  useEffect(() => {
    Animated.timing(progress, {
      toValue: isFollowing ? 1 : 0,
      duration: 280,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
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

  const bg = progress.interpolate({ inputRange: [0, 1], outputRange: ['#4A628A', '#ffffff'] });
  const border = progress.interpolate({ inputRange: [0, 1], outputRange: ['rgba(0,0,0,0)', '#d8e3ff'] });
  const txtColor = progress.interpolate({ inputRange: [0, 1], outputRange: ['#ffffff', '#3B5CC6'] });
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
          { backgroundColor: bg, borderColor: border },
          busy && { opacity: 0.7 },
        ]}
        disabled={busy}
      >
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
            <Animated.View style={[styles.followBadge, { transform: [{ scale: badgeScale }], opacity: badgeOpacity }]}>
              <Ionicons name="checkmark" size={10} color="#fff" />
            </Animated.View>
          </Animated.View>
        </View>

        <Animated.Text style={[styles.followText, { color: txtColor }]}>
          {busy ? '...' : isFollowing ? 'Otprati' : 'Prati'}
        </Animated.Text>
      </AnimatedTouchable>
    </Animated.View>
  );
}

/* =========================
   Kartice kreiranih događaja — stil kao OmiljeniDogadjaji + zvezdica
   ========================= */
const COLORS = {
  bg: '#F8FAFF',
  primary: '#4A628A',
  primarySoft: '#7BA7D7',
  text: '#22324D',
  subtext: '#47516F',
  white: '#fff',
  border: '#E6ECF6',
  amberBg: '#FFF3D6',
  amberBorder: '#FFE0A6',
  greenBg: '#E9F8EF',
  greenBorder: '#CBEFDB',
  star: '#FFD93A',
};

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

const CreatedEventCard = ({ item, onPress, favActive, onToggleFavorite }) => {
  const [ok, setOk] = useState(true);
  const src = ok ? coverSrc(item) : require('../assets/default.png');
  const datum = dateRangeText(item);
  const price = priceInfo(item);

  return (
    <TouchableOpacity activeOpacity={0.9} style={createdStyles.card} onPress={onPress}>
      <Image source={src} style={createdStyles.cover} onError={() => setOk(false)} />

      {/* zvezdica */}
      <TouchableOpacity
        activeOpacity={0.85}
        style={createdStyles.favBtn}
        onPress={(e) => { e.stopPropagation?.(); onToggleFavorite && onToggleFavorite(!favActive); }}
      >
        <Ionicons
          name={favActive ? 'star' : 'star-outline'}
          size={20}
          color={favActive ? COLORS.star : COLORS.primary}
        />
      </TouchableOpacity>

      <Text style={createdStyles.title} numberOfLines={2}>{item.naziv || 'Događaj'}</Text>

      <View style={createdStyles.row}>
        <Ionicons name="calendar" size={16} color={COLORS.primary} style={createdStyles.rowIcon} />
        <Text style={createdStyles.rowText} numberOfLines={1}>{datum || 'Datum nije poznat'}</Text>
      </View>
      <View style={createdStyles.row}>
        <Ionicons name="location-sharp" size={16} color={COLORS.primary} style={createdStyles.rowIcon} />
        <Text style={createdStyles.rowText} numberOfLines={1}>{item.lokacija || 'Lokacija nije navedena'}</Text>
      </View>

      <View style={createdStyles.priceFooter}>
        {price.free ? (
          <View style={[createdStyles.pricePill, createdStyles.priceFree]}>
            <Text style={createdStyles.priceFreeText}>BESPLATNO</Text>
          </View>
        ) : (
          <View style={[createdStyles.pricePill, createdStyles.pricePaid]}>
            <Text style={createdStyles.priceLabel}>cena od</Text>
            <Text style={createdStyles.priceValue}>{price.text}</Text>
            <Text style={createdStyles.priceCurrency}>RSD</Text>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
};

const CreatedSkeleton = () => (
  <View style={[createdStyles.card, { padding: 12 }]}>
    <View style={{ height: 160, borderRadius: 12, backgroundColor: '#EEF3FF' }} />
    <View style={{ height: 14, width: '78%', marginTop: 12, borderRadius: 6, backgroundColor: '#EEF3FF' }} />
    <View style={{ height: 12, width: '60%', marginTop: 10, borderRadius: 6, backgroundColor: '#EEF3FF' }} />
    <View style={{ height: 26, width: 120, marginTop: 12, borderRadius: 12, backgroundColor: '#EEF3FF', alignSelf: 'flex-end' }} />
  </View>
);

/* =========================
   ProfilJavni Screen
   ========================= */
export default function ProfilJavni({ idkorisnika: idProp }) {
  const route = useRoute();
  const navigation = useNavigation();
  const idkorisnika = idProp ?? route.params?.id ?? route.params?.idkorisnika;

  const [ja, setJa] = useState(null);
  const [korisnik, setKorisnik] = useState(null);
  const [praceniIds, setPraceniIds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [busyFollow, setBusyFollow] = useState(false);

  // Kreirani događaji
  const [created, setCreated] = useState([]);
  const [evLoading, setEvLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [pageSize] = useState(6);
  const [hasNext, setHasNext] = useState(false);
  const [firstBatchLoaded, setFirstBatchLoaded] = useState(false);

  // Omiljeni (ID-jevi)
  const [omiljeniDogadjaji, setOmiljeniDogadjaji] = useState([]);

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

  // Omiljeni ID-jevi – koristi lakši endpoint koji vraća array ID-jeva
  const fetchFavIds = useCallback(async (token) => {
    try {
      const res = await fetch(`${API_URL}/api/OmiljeniDogadjaji/VratiOmiljene`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const ids = await res.json();
      if (Array.isArray(ids)) setOmiljeniDogadjaji(ids.map(String));
      else setOmiljeniDogadjaji([]);
    } catch {
      setOmiljeniDogadjaji([]);
    }
  }, []);

  const handleToggleOmiljeni = useCallback(async (dogadjajId, noviStatus) => {
    try {
      const token = await AsyncStorage.getItem('jwt_token');
      if (!token || !dogadjajId) return;

      if (noviStatus) {
        // Dodaj
        await fetch(`${API_URL}/api/OmiljeniDogadjaji/Dodaj?dogadjajId=${dogadjajId}`, {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` }
        });
        setOmiljeniDogadjaji(prev => prev.includes(dogadjajId) ? prev : [...prev, dogadjajId]);
      } else {
        // Ukloni
        await fetch(`${API_URL}/api/OmiljeniDogadjaji/UkloniOmiljeni?dogadjajId=${dogadjajId}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${token}` }
        });
        setOmiljeniDogadjaji(prev => prev.filter(id => id !== dogadjajId));
      }
    } catch {
      // noop – zadrži staro stanje; možeš dodati Alert ako želiš poruku
    }
  }, []);

  const loadData = useCallback(async () => {
    if (!idkorisnika) return;
    try {
      setLoading(true);
      const token = await AsyncStorage.getItem('jwt_token');
      await Promise.all([fetchJa(token), fetchKorisnik(token), fetchPraceni(token), fetchFavIds(token)]);
      await fetchCreatedEvents(1, true);
    } catch {
      // noop
    } finally {
      setLoading(false);
    }
  }, [idkorisnika, fetchJa, fetchKorisnik, fetchPraceni, fetchFavIds]);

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

  // Uvek povuci sveže stanje pre "Prati"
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

  /* ======== Kreirani događaji — fetch/paginacija ======== */
  const fetchCreatedEvents = useCallback(
    async (targetPage = 1, replace = false) => {
      if (!idkorisnika) return;
      try {
        setEvLoading(true);
        const token = await AsyncStorage.getItem('jwt_token');
        const res = await fetch(`${API_URL}/api/SaljiDogadjaje/filtrirani`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
          body: JSON.stringify({ korisnikId: idkorisnika, strana: targetPage, velicinaStrane: pageSize }),
        });
        const txt = await res.text();
        let data = {};
        try { data = JSON.parse(txt || '{}'); } catch { data = {}; }

        const items = Array.isArray(data.dogadjaji) ? data.dogadjaji : [];
        setCreated((prev) => (replace ? items : [...prev, ...items]));
        setHasNext(!!data.hasNextPage);
        setPage(targetPage);
        setFirstBatchLoaded(true);
      } catch {
        // noop
      } finally {
        setEvLoading(false);
      }
    },
    [idkorisnika, pageSize]
  );

  const loadMore = useCallback(() => {
    if (hasNext && !evLoading) fetchCreatedEvents(page + 1, false);
  }, [hasNext, evLoading, fetchCreatedEvents, page]);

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

        {/* ======= Lista kreiranih događaja (sa omiljenim) ======= */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Kreirani događaji</Text>

          {!firstBatchLoaded && (
            <View style={{ paddingVertical: 10 }}>
              {Array.from({ length: 3 }).map((_, i) => <CreatedSkeleton key={i} />)}
            </View>
          )}

          {firstBatchLoaded && created.length === 0 && !evLoading ? (
            <View style={{ alignItems: 'center', paddingVertical: 16 }}>
              <Ionicons name="calendar-outline" size={22} color={COLORS.primarySoft} />
              <Text style={{ marginTop: 6, color: '#6b7aa7' }}>Nema kreiranih događaja.</Text>
            </View>
          ) : null}

          {created.length > 0 && (
            <FlatList
              data={created}
              keyExtractor={(it, idx) => getId(it) || `${idx}`}
              renderItem={({ item }) => {
                const id = getId(item);
                const favActive = !!(id && Array.isArray(omiljeniDogadjaji) && omiljeniDogadjaji.includes(String(id)));
                return (
                  <CreatedEventCard
                    item={item}
                    favActive={favActive}
                    onToggleFavorite={(newState) => id && handleToggleOmiljeni(String(id), newState)}
                    onPress={() => { id && navigation.navigate('StranicaDogadjaj', { id, ...item }); }}
                  />
                );
              }}
              scrollEnabled={false}
              ItemSeparatorComponent={() => <View style={{ height: 8 }} />}
              contentContainerStyle={{ paddingTop: 6, paddingBottom: 4 }}
            />
          )}

          {hasNext ? (
            <TouchableOpacity
              onPress={loadMore}
              activeOpacity={0.85}
              style={[styles.loadMoreBtn, evLoading && { opacity: 0.7 }]}
              disabled={evLoading}
            >
              {evLoading ? (
                <ActivityIndicator size="small" color={COLORS.primary} />
              ) : (
                <>
                  <Ionicons name="chevron-down" size={18} color={COLORS.primary} />
                  <Text style={styles.loadMoreTxt}>Učitaj još</Text>
                </>
              )}
            </TouchableOpacity>
          ) : null}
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

  // Load more
  loadMoreBtn: {
    alignSelf: 'center',
    marginTop: 8,
    backgroundColor: '#EDF1FB',
    borderWidth: 1,
    borderColor: '#DDE7FF',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  loadMoreTxt: { color: COLORS.primary, fontWeight: '800' },
});

/* ===== kartice za kreirane događaje ===== */
const createdStyles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.white,
    marginHorizontal: 0,
    marginVertical: 10,
    borderRadius: 18,
    padding: 12,
    elevation: 2,
    shadowColor: '#7BA7D7',
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 3 },
    shadowRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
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
