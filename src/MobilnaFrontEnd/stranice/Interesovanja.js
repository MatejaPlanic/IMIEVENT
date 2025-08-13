// interesovanja.js
import React, { useEffect, useMemo, useState } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Platform,
  Alert,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';
import {api, API_URL} from '../config';

// Paleta – boje kao u tvojoj aplikaciji
const C = {
  bg: '#F8FAFF',
  card: '#fff',
  primary: '#4A628A',
  sky: '#7BA7D7',
  accent: '#FFC15E',
  border: '#E4E9F1',
  text: '#22324D',
  sub: '#49558a',
  chipBg: '#EEF3FF',
  chipBorder: '#E0E7FF',
};

// Osnovne grupe/tagovi (kao na webu)
const PRESET_INTERESOVANJA = {
  'Kulturni i umetnički': [
    'Koncerti',
    'Predstave',
    'Izložbe',
    'Filmske projekcije',
    'Festival',
  ],
  Edukativni: ['Radionice', 'Konferencije', 'Predavanja', 'Kursevi', 'Meetupi'],
  'Društveni i aktivistički': [
    'Protesti',
    'Volontiranje',
    'Eko akcije',
    'Humanitarni događaji',
    'Marševi',
  ],
  'Zdravlje i rekreacija': [
    'Joga u parku',
    'Sportski turniri',
    'Planinarenje',
    'Fitness događaji',
  ],
  'Komercijalni i zabavni': ['Sajmovi', 'Žurke', 'Modne revije', 'Degustacije'],
};

export default function Interesovanja() {
  const navigation = useNavigation();
  const [selektovani, setSelektovani] = useState([]); // niz tagova (stringova)
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Lista grupa/tagova za prikaz — prioritet su podaci sa servera ako postoje
  const [grupe, setGrupe] = useState(PRESET_INTERESOVANJA);

  // Dohvati prethodno sačuvana interesovanja
  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        const token = await AsyncStorage.getItem('jwt_token');
        const res = await fetch(`${API_URL}/api/VratiInteresovanje`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (res.ok) {
          const data = await res.json(); // očekivano: [{ kategorija, tagovi: [] }, ...]
          // ako server vrati prazno, ne diramo PRESET_INTERESOVANJA
          if (Array.isArray(data) && data.length > 0) {
            // napravi mapu { [kategorija]: [tagovi] }
            const m = {};
            data.forEach((g) => {
              if (g?.kategorija && Array.isArray(g.tagovi)) {
                m[g.kategorija] = g.tagovi;
              }
            });
            // Ako neka kategorija ne postoji u predefinisanim, ipak je prikaži
            setGrupe((prev) => ({ ...prev, ...m }));

            // selektovani = skupi sve tagove
            const sviTagovi = data.flatMap((g) => g.tagovi || []);
            setSelektovani(sviTagovi);
          }
        }
      } catch (e) {
        // tiho — zadrži predefinisano
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const ukupnoSelektovanih = selektovani.length;

  const toggleTag = (tag) => {
    setSelektovani((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const toggleKategorija = (kategorija) => {
    const tagovi = grupe[kategorija] || [];
    const sviSelektovani = tagovi.every((t) => selektovani.includes(t));
    if (sviSelektovani) {
      // skini sve iz te grupe
      setSelektovani((prev) => prev.filter((t) => !tagovi.includes(t)));
    } else {
      // dodaj sve koji nedostaju
      setSelektovani((prev) => [...prev, ...tagovi.filter((t) => !prev.includes(t))]);
    }
  };

  const kategorijeSort = useMemo(() => Object.keys(grupe), [grupe]);

  const handleSacuvaj = async () => {
    try {
      setSaving(true);
      // Grupisanje selektovanih kao na webu
      const strukturirani = kategorijeSort
        .map((kategorija) => {
          const tagovi = (grupe[kategorija] || []).filter((t) => selektovani.includes(t));
          return tagovi.length ? { kategorija, tagovi } : null;
        })
        .filter(Boolean);

      const token = await AsyncStorage.getItem('jwt_token');

      // Backend sa weba prima { interesovanja: [...] } — ostavi isto ime polja
      const body = { interesovanja: strukturirani };

      const res = await fetch(`${API_URL}/api/UpdateKorisnika`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(body),
      });

      if (!res.ok) throw new Error('Greška na serveru');
      Alert.alert('Sačuvano', 'Vaša interesovanja su ažurirana.');
      navigation.goBack();
    } catch (e) {
      Alert.alert('Greška', 'Nije moguće sačuvati interesovanja. Pokušajte ponovo.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={[styles.safe, { alignItems: 'center', justifyContent: 'center' }]}>
        <ActivityIndicator size="large" color={C.primary} />
        <Text style={{ color: C.sub, marginTop: 10 }}>Učitavanje…</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      {/* HEADER */}
      <View style={styles.headerRow}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn} activeOpacity={0.7}>
          <Icon name="arrow-back" size={28} color={C.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Interesovanja</Text>
        <View style={{ width: 28 }} />
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ padding: 16, paddingBottom: 110 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Intro kartica */}
        <View style={styles.introCard}>
          <Text style={styles.introTitle}>Podelite vaša interesovanja sa nama</Text>
          <Text style={styles.introDesc}>
            Izaberite interesovanja kako bismo vam bolje preporučivali buduće događaje.
          </Text>
          <View style={styles.counterPill}>
            <Icon name="sparkles" size={16} color={C.accent} />
            <Text style={styles.counterText}>Izabrano: {ukupnoSelektovanih}</Text>
          </View>
        </View>

        {/* Grupe + tagovi */}
        {kategorijeSort.map((kategorija) => {
          const tagovi = grupe[kategorija] || [];
          const sviSelektovani = tagovi.length > 0 && tagovi.every((t) => selektovani.includes(t));
          const brojSelektovanih = tagovi.filter((t) => selektovani.includes(t)).length;

          return (
            <View key={kategorija} style={styles.groupCard}>
              <View style={styles.groupHeader}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.groupTitle}>{kategorija}</Text>
                  <Text style={styles.groupSub}>
                    {brojSelektovanih}/{tagovi.length} izabrano
                  </Text>
                </View>
                <TouchableOpacity
                  onPress={() => toggleKategorija(kategorija)}
                  style={[styles.selectAllBtn, sviSelektovani && { backgroundColor: C.primary }]}
                  activeOpacity={0.8}
                >
                  <Icon
                    name={sviSelektovani ? 'checkmark-done' : 'add'}
                    size={18}
                    color={sviSelektovani ? '#fff' : C.primary}
                  />
                  <Text
                    style={[
                      styles.selectAllText,
                      sviSelektovani && { color: '#fff', fontWeight: '700' },
                    ]}
                  >
                    {sviSelektovani ? 'Sve izabrano' : 'Izaberi sve'}
                  </Text>
                </TouchableOpacity>
              </View>

              <View style={styles.tagsWrap}>
                {tagovi.map((tag) => {
                  const active = selektovani.includes(tag);
                  return (
                    <TouchableOpacity
                      key={tag}
                      onPress={() => toggleTag(tag)}
                      style={[
                        styles.tagChip,
                        active && { backgroundColor: C.primary, borderColor: C.primary },
                      ]}
                      activeOpacity={0.8}
                    >
                      <Text style={[styles.tagText, active && { color: '#fff', fontWeight: '700' }]}>
                        {tag}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          );
        })}
      </ScrollView>

      {/* Fiksirano dugme za čuvanje */}
      <View style={styles.bottomBar}>
        <TouchableOpacity
          style={[styles.saveBtn, (saving || ukupnoSelektovanih === 0) && { opacity: 0.7 }]}
          onPress={handleSacuvaj}
          disabled={saving || ukupnoSelektovanih === 0}
          activeOpacity={0.85}
        >
          {saving ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <>
              <Icon name="save-outline" size={20} color="#fff" />
              <Text style={styles.saveText}>Sačuvaj</Text>
            </>
          )}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.bg },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: Platform.OS === 'ios' ? 16 : 12,
    backgroundColor: C.card,
    borderBottomWidth: 1,
    borderBottomColor: C.border,
  },
  backBtn: { padding: 4, borderRadius: 10 },
  headerTitle: { fontSize: 21, color: C.primary, fontWeight: 'bold' },

  introCard: {
    backgroundColor: C.card,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: C.border,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 6,
    elevation: 2,
  },
  introTitle: { color: C.text, fontSize: 18, fontWeight: '700', marginBottom: 6 },
  introDesc: { color: C.sub, fontSize: 15, lineHeight: 20 },
  counterPill: {
    marginTop: 12,
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FFF5E1',
    borderWidth: 1,
    borderColor: '#FFE3A7',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
  },
  counterText: { color: '#AD7A00', fontWeight: '700', fontSize: 13.5 },

  groupCard: {
    backgroundColor: C.card,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: C.border,
    marginBottom: 12,
  },
  groupHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  groupTitle: { color: C.text, fontSize: 17, fontWeight: '700' },
  groupSub: { color: C.sub, fontSize: 13, marginTop: 2 },
  selectAllBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: C.primary,
    backgroundColor: '#fff',
  },
  selectAllText: { color: C.primary, fontWeight: '700' },

  tagsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  tagChip: {
    backgroundColor: C.chipBg,
    borderColor: C.chipBorder,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
  },
  tagText: { color: C.text, fontSize: 14.5 },

  bottomBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: C.card,
    borderTopWidth: 1,
    borderTopColor: C.border,
    padding: 12,
    paddingBottom: Platform.OS === 'ios' ? 18 : 12,
  },
  saveBtn: {
    backgroundColor: C.primary,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  saveText: { color: '#fff', fontSize: 16.5, fontWeight: '700' },
});
