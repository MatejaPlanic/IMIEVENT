// screens/Pracenja.js
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
  Image,
  RefreshControl,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import { API_URL } from '../config';
import SafeAreaWrapper from '../komponente/SafeAreaWrapper';
/* Paleta */
const COLORS = {
  bg: '#F8FAFF',
  primary: '#4A628A',
  primarySoft: '#7BA7D7',
  text: '#22324D',
  subtext: '#47516F',
  white: '#fff',
  border: '#E6ECF6',
  chipBg: '#EEF3FF',
  danger: '#E95A5A',
  dangerBg: '#FFF1F1',
  dangerBr: '#FFD9D9',
};

/* Normalizuj polja iz API-ja u jedinstveni oblik */
const normalizeUser = (x) => ({
  id: x?.id || x?.Id || x?._id || '',
  username: x?.username || x?.Username || 'Korisnik',
  slika:
    x?.slikaBase64 ||
    x?.slikaUrl ||
    (x?.slika?.$binary?.base64 ? `data:image/jpeg;base64,${x.slika.$binary.base64}` : x?.slika) ||
    x?.Slika ||
    null,
});

/* Pretvori "slika" u RN <Image source> (url/data/base64/čist base64) */
const avatarSource = (user) => {
  const raw = user?.slika;
  const name = user?.username || 'Korisnik';

  if (!raw || typeof raw !== 'string') {
    return { uri: `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}` };
  }
  if (raw.startsWith('http') || raw.startsWith('data:')) {
    return { uri: raw };
  }
  return { uri: `data:image/jpeg;base64,${raw}` };
};

export default function Pracenja() {
  const navigation = useNavigation();
  const route = useRoute();

  // default tab: navigation.navigate('Pracenja', { defaultTab: 'Pratim' | 'Pratioci' })
  const initialTab = useMemo(() => {
    const t = route.params?.defaultTab;
    return t === 'Pratim' ? 'Pratim' : 'Pratioci';
  }, [route.params]);

  const [activeTab, setActiveTab] = useState(initialTab);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const [pratioci, setPratioci] = useState([]); // ko mene prati
  const [pratim, setPratim] = useState([]);     // koje ja pratim

  const followingSet = useMemo(() => new Set(pratim.map(x => x.id)), [pratim]);

  const withToken = useCallback(async (init = {}) => {
    const token = await AsyncStorage.getItem('jwt_token');
    return {
      ...init,
      headers: {
        'Content-Type': 'application/json',
        ...(init.headers || {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    };
  }, []);

  const fetchPratioci = useCallback(async () => {
    const res = await fetch(`${API_URL}/api/PracenjeKorisnikaKontroler/ListaPratilaca`, await withToken());
    if (!res.ok) throw new Error(`ListaPratilaca HTTP ${res.status}`);
    const arr = await res.json();
    setPratioci(Array.isArray(arr) ? arr.map(normalizeUser) : []);
  }, [withToken]);

  const fetchPratim = useCallback(async () => {
    const res = await fetch(`${API_URL}/api/PracenjeKorisnikaKontroler/ListaZapracenih`, await withToken());
    if (!res.ok) throw new Error(`ListaZapracenih HTTP ${res.status}`);
    const arr = await res.json();
    setPratim(Array.isArray(arr) ? arr.map(normalizeUser) : []);
  }, [withToken]);

  const refetchAll = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      await Promise.all([fetchPratioci(), fetchPratim()]);
    } catch (e) {
      setError('Greška pri učitavanju liste. Proveri token/API_URL.');
    } finally {
      setLoading(false);
    }
  }, [fetchPratioci, fetchPratim]);

  useEffect(() => {
    refetchAll();
  }, [refetchAll]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    setError('');
    try {
      await Promise.all([fetchPratioci(), fetchPratim()]);
    } catch (e) {
      setError('Greška pri osvežavanju.');
    } finally {
      setRefreshing(false);
    }
  }, [fetchPratioci, fetchPratim]);

  // Akcije
  const zaprati = useCallback(
    async (id) => {
      try {
        const res = await fetch(
          `${API_URL}/api/PracenjeKorisnikaKontroler/Zaprati?korisnikZaZapracivanjeId=${encodeURIComponent(id)}`,
          await withToken()
        );
        if (!res.ok) throw new Error(`Zaprati HTTP ${res.status}`);
        await Promise.all([fetchPratioci(), fetchPratim()]);
      } catch (e) {
        setError('Neuspešno praćenje korisnika.');
      }
    },
    [withToken, fetchPratioci, fetchPratim]
  );

  const otprati = useCallback(
    async (id) => {
      try {
        const res = await fetch(
          `${API_URL}/api/PracenjeKorisnikaKontroler/Otprati?korisnikId=${encodeURIComponent(id)}`,
          await withToken({ method: 'DELETE' })
        );
        if (!res.ok) throw new Error(`Otprati HTTP ${res.status}`);
        await Promise.all([fetchPratioci(), fetchPratim()]);
      } catch (e) {
        setError('Neuspešno otpraćivanje korisnika.');
      }
    },
    [withToken, fetchPratioci, fetchPratim]
  );

  const openPublicProfile = useCallback((user) => {
    if (!user?.id) return;
    // Registruj "ProfilJavni" u navigatoru i ovde prosledi ID (i username po želji)
    navigation.navigate('ProfilJavni', { id: user.id, username: user.username });
  }, [navigation]);

  /* ---------- UI ---------- */

  const TabHeader = (
    <View style={styles.tabsWrap}>
      <TouchableOpacity
        style={[styles.tabBtn, activeTab === 'Pratioci' && styles.tabActive]}
        onPress={() => setActiveTab('Pratioci')}
        activeOpacity={0.9}
      >
        <Ionicons name="people-outline" size={18} color={activeTab === 'Pratioci' ? COLORS.primary : COLORS.subtext} />
        <Text style={[styles.tabTxt, activeTab === 'Pratioci' && styles.tabTxtActive]}>Pratioci</Text>
        <View style={styles.badge}><Text style={styles.badgeTxt}>{pratioci.length}</Text></View>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.tabBtn, activeTab === 'Pratim' && styles.tabActive]}
        onPress={() => setActiveTab('Pratim')}
        activeOpacity={0.9}
      >
        <Ionicons name="person-outline" size={18} color={activeTab === 'Pratim' ? COLORS.primary : COLORS.subtext} />
        <Text style={[styles.tabTxt, activeTab === 'Pratim' && styles.tabTxtActive]}>Pratim</Text>
        <View style={styles.badge}><Text style={styles.badgeTxt}>{pratim.length}</Text></View>
      </TouchableOpacity>
    </View>
  );

  const Row = ({ item, inFollowersTab }) => {
    const [imgOk, setImgOk] = useState(true);
    const src = imgOk ? avatarSource(item) : null;
    const alreadyFollowing = followingSet.has(item.id);

    return (
      <View style={styles.rowCard}>
        {/* Klik na glavni deo reda → otvara ProfilJavni */}
        <TouchableOpacity
          style={styles.rowMain}
          onPress={() => openPublicProfile(item)}
          activeOpacity={0.85}
        >
          {imgOk ? (
            <Image source={src} style={styles.avatar} onError={() => setImgOk(false)} />
          ) : (
            <View style={[styles.avatar, styles.avatarFallback]}>
              <Ionicons name="person" size={22} color={COLORS.primarySoft} />
            </View>
          )}

          <View style={{ flex: 1, minWidth: 0 }}>
            <Text style={styles.uName} numberOfLines={1}>{item.username || 'Korisnik'}</Text>
            <View style={styles.metaRow}>
              <Ionicons
                name={inFollowersTab ? 'person' : 'checkmark-circle-outline'}
                size={14}
                color={inFollowersTab ? COLORS.primarySoft : COLORS.primary}
                style={{ marginRight: 4 }}
              />
              <Text style={styles.uSub}>{inFollowersTab ? 'Prati vas' : 'Zapraćen'}</Text>
            </View>
          </View>

          <Ionicons name="chevron-forward" size={18} color={COLORS.primarySoft} />
        </TouchableOpacity>

        {/* Akcije – čovečuljak (ne otvara profil, jer je zaseban touchable) */}
        {inFollowersTab ? (
          alreadyFollowing ? (
            <TouchableOpacity style={styles.ghostBtn} onPress={() => otprati(item.id)} activeOpacity={0.9}>
              <Ionicons name="person-remove-outline" size={18} color={COLORS.danger} />
            </TouchableOpacity>
          ) : (
            <TouchableOpacity style={styles.primaryBtn} onPress={() => zaprati(item.id)} activeOpacity={0.9}>
              <Ionicons name="person-add-outline" size={18} color="#fff" />
            </TouchableOpacity>
          )
        ) : (
          <TouchableOpacity style={styles.ghostBtn} onPress={() => otprati(item.id)} activeOpacity={0.9}>
            <Ionicons name="person-remove-outline" size={18} color={COLORS.danger} />
          </TouchableOpacity>
        )}
      </View>
    );
  };

  const data = activeTab === 'Pratioci' ? pratioci : pratim;
  const inFollowersTab = activeTab === 'Pratioci';

  return (
    <SafeAreaWrapper style={styles.safe}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn} activeOpacity={0.7}>
          <Ionicons name="chevron-back" size={26} color={COLORS.primary} />
        </TouchableOpacity>
        <Text style={styles.h1}>Pratioci i pratim</Text>
        <View style={{ width: 32 }} />
      </View>

      {TabHeader}

      {!!error && (
        <View style={styles.errorBar}>
          <Ionicons name="warning-outline" size={16} color={COLORS.danger} />
          <Text style={styles.errorTxt}>{error}</Text>
        </View>
      )}

      {loading ? (
        <View style={styles.loading}><ActivityIndicator color={COLORS.primary} size="large" /></View>
      ) : (
        <FlatList
          data={data}
          keyExtractor={(it, idx) => it.id || String(idx)}
          renderItem={({ item }) => <Row item={item} inFollowersTab={inFollowersTab} />}
          ItemSeparatorComponent={() => <View style={{ height: 8 }} />}
          style={{ flex: 1 }}
          contentContainerStyle={{ paddingHorizontal: 14, paddingBottom: 20, paddingTop: 6 }}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={COLORS.primary}
              colors={[COLORS.primary]}
            />
          }
          ListEmptyComponent={
            <View style={{ alignItems: 'center', marginTop: 24 }}>
              <Ionicons name="people-outline" size={26} color={COLORS.primarySoft} />
              <Text style={{ color: COLORS.subtext, marginTop: 6, fontWeight: '600' }}>
                {inFollowersTab ? 'Još uvek nemate pratioce.' : 'Ne pratite nijednog korisnika.'}
              </Text>
            </View>
          }
        />
      )}
    </SafeAreaWrapper>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bg },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: COLORS.bg,
  },
  backBtn: {
    width: 32, height: 32, borderRadius: 10,
    alignItems: 'center', justifyContent: 'center',
    backgroundColor: '#EAF0FF',
    borderWidth: 1, borderColor: '#DDE6FB',
  },
  h1: { flex: 1, textAlign: 'center', fontSize: 20, fontWeight: '900', color: COLORS.text },

  tabsWrap: {
    flexDirection: 'row',
    backgroundColor: COLORS.white,
    marginHorizontal: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: 'hidden',
    marginBottom: 10,
  },
  tabBtn: {
    flex: 1,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  tabActive: { backgroundColor: '#F4F7FF' },
  tabTxt: { color: COLORS.subtext, fontWeight: '800' },
  tabTxtActive: { color: COLORS.primary },

  badge: {
    minWidth: 22, height: 22, paddingHorizontal: 6,
    borderRadius: 11, alignItems: 'center', justifyContent: 'center',
    backgroundColor: COLORS.chipBg, borderWidth: 1, borderColor: COLORS.border
  },
  badgeTxt: { color: COLORS.primary, fontWeight: '900', fontSize: 12 },

  errorBar: {
    marginHorizontal: 14,
    marginBottom: 6,
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.dangerBr,
    backgroundColor: COLORS.dangerBg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  errorTxt: { color: COLORS.danger, fontWeight: '800' },

  loading: { flex: 1, alignItems: 'center', justifyContent: 'center' },

  rowCard: {
    backgroundColor: COLORS.white,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },

  /* Klikabilni glavni deo reda (avatar + ime + meta + strelica) */
  rowMain: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },

  avatar: { width: 48, height: 48, borderRadius: 12, backgroundColor: '#f0f3ff' },
  avatarFallback: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#EFF4FF',
    borderWidth: 1,
    borderColor: '#E3ECFF',
  },
  uName: { color: COLORS.text, fontWeight: '900', fontSize: 16 },
  metaRow: { flexDirection: 'row', alignItems: 'center', marginTop: 2 },
  uSub: { color: COLORS.subtext, fontWeight: '600', fontSize: 12 },

  primaryBtn: {
    width: 40, height: 40, borderRadius: 12,
    alignItems: 'center', justifyContent: 'center',
    backgroundColor: COLORS.primary,
  },
  ghostBtn: {
    width: 40, height: 40, borderRadius: 12,
    alignItems: 'center', justifyContent: 'center',
    backgroundColor: COLORS.dangerBg,
    borderWidth: 1, borderColor: COLORS.dangerBr
  },
});
