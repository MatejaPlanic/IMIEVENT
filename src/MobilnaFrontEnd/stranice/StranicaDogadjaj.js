import React, { useEffect, useState, useRef, useCallback } from 'react';
import {
  View, Text, Image, StyleSheet, ScrollView, TouchableOpacity,
  FlatList, TextInput, Dimensions, SafeAreaView
} from 'react-native';
import MapView, { Marker, Polygon, PROVIDER_GOOGLE } from 'react-native-maps';
import { Ionicons } from '@expo/vector-icons';
import { useRoute, useFocusEffect } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { api, API_URL } from '../config';

const { width } = Dimensions.get('window');

// Format datuma: DD/MM/YYYY
function formatDatumLat(dt) {
  if (!dt) return '';
  const d = new Date(dt);
  const dan = String(d.getDate()).padStart(2, '0');
  const mesec = String(d.getMonth() + 1).padStart(2, '0');
  const godina = d.getFullYear();
  return `${dan}.${mesec}.${godina}`;
}

function formatVreme(vreme) {
  if (!vreme) return '';
  if (vreme.length > 5) return vreme.substring(0, 5);
  return vreme;
}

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
  let min = Math.min(...karte.map((k) => +k.cena || 0));
  return min;
};

function toLatLng(point) {
  if (Array.isArray(point) && point.length === 2) {
    return { latitude: point[0], longitude: point[1] };
  }
  return {
    latitude: point.latitude ?? point.Latitude ?? 0,
    longitude: point.longitude ?? point.Longitude ?? 0,
  };
}

export default function StranicaDogadjaj({ navigation }) {
  const route = useRoute();
  const id = route.params?.id;
  const [dogadjaj, setDogadjaj] = useState(null);
  const [org, setOrg] = useState(null);
  const [loading, setLoading] = useState(true);
  const [kolicine, setKolicine] = useState({});
  const [popupKarta, setPopupKarta] = useState(null);
  const [dodato, setDodato] = useState({});
  const [popupCheck, setPopupCheck] = useState(false);
  const galerijaRef = useRef();
  const [slikaIdx, setSlikaIdx] = useState(0);
  const [mapType, setMapType] = useState('standard');
  const [omiljen, setOmiljen] = useState(false);

  // Provera da li je događaj omiljen
  useFocusEffect(
    useCallback(() => {
      const fetchOmiljen = async () => {
        try {
          const token = await AsyncStorage.getItem('jwt_token');
          if (!token || !id) return;
          const res = await fetch(`${API_URL}/api/OmiljeniDogadjajiKontroler/VratiOmiljene`, {
            headers: { Authorization: `Bearer ${token}` }
          });
          const ids = await res.json();
          setOmiljen(ids.includes(id));
        } catch (e) {}
      };
      fetchOmiljen();
    }, [id])
  );

  const handleToggleOmiljeni = async () => {
    try {
      const token = await AsyncStorage.getItem('jwt_token');
      if (!token) return;
      if (!omiljen) {
        await fetch(`${API_URL}/api/OmiljeniDogadjajiKontroler/Dodaj?dogadjajId=${id}`, {
          method: "POST",
          headers: { Authorization: `Bearer ${token}` }
        });
        setOmiljen(true);
      } else {
        await fetch(`${API_URL}/api/OmiljeniDogadjajiKontroler/UkloniOmiljeni?dogadjajId=${id}`, {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` }
        });
        setOmiljen(false);
      }
    } catch (e) {}
  };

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

  useEffect(() => {
    if (!id) return;
    (async () => {
      setLoading(true);
      try {
        const res = await fetch(`${API_URL}/api/VratiDogadjajId/${id}`);
        const data = await res.json();
        setDogadjaj(data);

        const token = await AsyncStorage.getItem('jwt_token');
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

  const handleKolicina = (id, v) => {
    let val = v.replace(/[^0-9]/g, '');
    setKolicine({ ...kolicine, [id]: val });
  };

  const openPopup = (karta) => {
    setPopupKarta(karta);
    setPopupCheck(false);
  };

  const closePopup = () => {
    setPopupKarta(null);
    setPopupCheck(false);
  };

  const dodajUKasu = async (karta) => {
    const kolicina = parseInt(kolicine[karta.naziv]) || 1;
    if (kolicina < 1) return;
    const rezervisana = {
      idDogadjaja: id,
      nazivDogadjaja: dogadjaj.naziv,
      lokacijaDogadjaja: dogadjaj.lokacija,
      karta: karta,
      kolicina: kolicina,
      slika: dogadjaj.slike?.[0] || "",
    };
    const token = await AsyncStorage.getItem('jwt_token');
    await fetch(`${API_URL}/api/DodajKasu`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: "Bearer " + token },
      body: JSON.stringify(rezervisana),
    });
    setDodato((d) => ({ ...d, [karta.naziv]: true }));
    setPopupCheck(true);
    setTimeout(() => {
      setPopupKarta(null);
      setPopupCheck(false);
      setDodato((d) => ({ ...d, [karta.naziv]: false }));
      setKolicine((prev) => ({ ...prev, [karta.naziv]: "" }));
    }, 1000);
  };

  if (loading || !dogadjaj)
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: '#F8FAFF', justifyContent: 'center', alignItems: 'center' }}>
        <Text style={{ fontSize: 18, color: '#4A628A' }}>Učitavanje...</Text>
      </SafeAreaView>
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
    if (pinovi.length > 0) {
      centar = pinovi[0].Pozicija || pinovi[0].pozicija;
    } else {
      centar = [44.0128, 20.9110];
    }
  }
  const initialRegion = {
    ...toLatLng(centar),
    latitudeDelta: 0.021,
    longitudeDelta: 0.021,
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={{ paddingBottom: 30 }}>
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
            onMomentumScrollEnd={(ev) =>
              setSlikaIdx(Math.round(ev.nativeEvent.contentOffset.x / width))
            }
            renderItem={({ item }) => (
              <Image source={item} style={styles.heroImage} resizeMode="cover" />
            )}
          />
          <View style={styles.dotsWrap}>
            {slike.map((_, i) => (
              <View key={i} style={[styles.dot, slikaIdx === i && styles.dotActive]} />
            ))}
          </View>
        </View>

        {/* Info */}
        <View style={styles.infoCard}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Text style={styles.title}>
              {dogadjaj.naziv}
              <Text style={styles.trajanje}>  • {brojDana(dogadjaj.sesije)} {brojDana(dogadjaj.sesije) === 1 ? "dan" : "dana"}</Text>
            </Text>
            <TouchableOpacity onPress={handleToggleOmiljeni} style={{ padding: 6 }}>
              <Ionicons
                name={omiljen ? "star" : "star-outline"}
                size={26}
                color={omiljen ? "#FFD93A" : "#A0AEC0"}
              />
            </TouchableOpacity>
          </View>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 7, marginBottom: 6 }}>
            {dogadjaj.kategorija?.map((k, i) => (
              <Text key={i} style={styles.kat}>{k}</Text>
            ))}
          </View>
          <View style={styles.infoRow}>
            <Ionicons name="location-sharp" size={16} color="#7BA7D7" />
            <Text style={styles.infoText}>{dogadjaj.lokacija}</Text>
          </View>
          <View style={styles.infoRow}>
            <Ionicons name="calendar" size={16} color="#7BA7D7" />
            <Text style={styles.infoText}>{sesijePeriod(dogadjaj.sesije)}</Text>
          </View>
        </View>

        {/* Opis */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Opis događaja</Text>
          <View style={styles.sectionBox}>
            <Text style={styles.paragraph}>{dogadjaj.opis || 'Nema opisa.'}</Text>
          </View>
        </View>

        {/* Termini */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Termini</Text>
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
            ) : (
              <Text style={styles.sesijaRow}>Nema sesija.</Text>
            )}
          </View>
        </View>

        {/* Mapa događaja */}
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
          {(pinovi.length === 0 && zone.length === 0) ? (
            <Text style={styles.paragraph}>Nema mape za ovaj događaj.</Text>
          ) : (
            <View style={{ width: '100%', height: 220, borderRadius: 15, overflow: 'hidden', marginTop: 10, backgroundColor: "#dfe5f3" }}>
              <MapView
                style={{ flex: 1 }}
                provider={PROVIDER_GOOGLE}
                initialRegion={initialRegion}
                mapType={mapType}
                minZoomLevel={6}
                maxZoomLevel={19}
              >
                {zone.map((zona, i) => (
                  <Polygon
                    key={zona.Id || zona.id || i}
                    coordinates={(zona.Tacke || zona.tacke).map(toLatLng)}
                    strokeColor={zona.Boja || zona.boja || '#2196f3'}
                    fillColor={(zona.Boja || zona.boja || '#2196f3') + '44'}
                    strokeWidth={2}
                  />
                ))}
                {pinovi.map((pin, i) => {
                  const tip = tipovi.find((t) =>
                    (t.Id || t.id) === (pin.TipId || pin.tipId)) || {};
                  const emoji = tip.Emoji || tip.emoji || '📍';
                  let poz = pin.Pozicija || pin.pozicija;
                  poz = toLatLng(poz);
                  if (!poz || poz.latitude === undefined || poz.longitude === undefined)
                    return null;
                  return (
                    <Marker
                      key={pin.Id || pin.id || i}
                      coordinate={poz}
                      title={tip.Naziv || tip.naziv || 'Pin'}
                      description={pin.Opis || pin.opis}
                    >
                      <Text style={{ fontSize: 16 }}>{emoji}</Text>
                    </Marker>
                  );
                })}
              </MapView>
            </View>
          )}
          {/* Legenda */}
          <View style={styles.legenda}>
            {tipovi.length > 0 && (
              <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
                <Text style={styles.legendaTitle}>PINOVI: </Text>
                {tipovi.map((t, i) => (
                  <Text key={i} style={styles.legendaPin}>
                    <Text style={styles.legendaEmoji}>{t.Emoji || t.emoji}</Text> {t.Naziv || t.naziv}{" "}
                  </Text>
                ))}
              </View>
            )}
            {zone.length > 0 && (
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 3 }}>
                <Text style={styles.legendaTitle}>ZONE: </Text>
                {zone.map((z, i) => (
                  <View key={i} style={{ flexDirection: 'row', alignItems: 'center', marginRight: 10 }}>
                    <View style={[styles.zoneColor, { backgroundColor: z.Boja || z.boja }]} />
                    <Text style={{ fontSize: 15, color: '#374968' }}>
                      {z.Opis || z.opis}
                    </Text>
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
              <Text style={styles.paragraph}>
                Ovaj događaj je <Text style={{ fontWeight: 'bold' }}>besplatan</Text>.
              </Text>
            ) : (
              dogadjaj.karte.map((karta, i) => {
                let sveSesije = karta.sesije?.length ? karta.sesije : dogadjaj.sesije;
                const datumi = sveSesije.map(s => new Date(s.datumPocetka));
                const minDatum = new Date(Math.min(...datumi));
                const maxDatum = new Date(Math.max(...datumi));
                return (
                  <View key={i} style={styles.kartaCardBeautiful}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.kartaNazivBeautiful}>{karta.naziv}</Text>
                      <Text style={styles.kartaTipBeautiful}>{karta.tip}</Text>
                      <Text style={styles.kartaCenaBeautiful}>{karta.cena} RSD</Text>
                      {minDatum.getTime() === maxDatum.getTime() ? (
                        <>
                          <Text style={styles.kartaDatumBeautiful}>
                            {formatDatumLat(minDatum)}
                          </Text>
                          <Text style={styles.kartaDatumBeautiful}>
                            Start: {formatVreme(sveSesije[0]?.vremePocetka)}
                          </Text>
                        </>
                      ) : (
                        <>
                          <Text style={styles.kartaDatumBeautiful}>
                            Važi: {formatDatumLat(minDatum)} – {formatDatumLat(maxDatum)}
                          </Text>
                          <Text style={styles.kartaDatumBeautiful}>
                            Start: {formatVreme(sveSesije[0]?.vremePocetka)}
                          </Text>
                        </>
                      )}
                    </View>
                    <TouchableOpacity
                      onPress={() => openPopup({ ...karta, sveSesije })}
                      style={styles.kartaIconBtn}
                      activeOpacity={0.7}
                    >
                      <Ionicons name="add-circle-outline" size={28} color="#4A628A" />
                    </TouchableOpacity>
                  </View>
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
                  {org.omeni ? <Text style={styles.orgOmeni}>{org.omeni}</Text> : null}
                  <Text style={styles.orgEmail}>{org.email}</Text>
                </View>
              </View>
            ) : (
              <Text style={styles.orgBlank}>Organizator nije pronađen ili nemate pristup.</Text>
            )}
          </View>
        </View>
      </ScrollView>

      {/* Modal za kupovinu karte */}
      {popupKarta && (
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <TouchableOpacity style={styles.modalClose} onPress={closePopup}>
              <Ionicons name="close" size={24} color="#566795" />
            </TouchableOpacity>
            <Text style={{ fontWeight: 'bold', fontSize: 18, color: '#22324D', marginBottom: 10 }}>
              Dodaj kartu u kasu
            </Text>
            <Text style={{ color: '#4A628A', fontSize: 16, marginBottom: 7 }}>{popupKarta.naziv}</Text>
            <Text style={{ color: '#7BA7D7', fontSize: 14, marginBottom: 2 }}>{popupKarta.tip}</Text>
            <Text style={{ color: '#49558a', fontSize: 14, marginBottom: 4 }}>
              Cena: <Text style={{ fontWeight: 'bold' }}>{popupKarta.cena} RSD</Text>
            </Text>
            {popupKarta.sveSesije && popupKarta.sveSesije.length > 0 && (
              (() => {
                const datumi = popupKarta.sveSesije.map(s => new Date(s.datumPocetka));
                const minDatum = new Date(Math.min(...datumi));
                const maxDatum = new Date(Math.max(...datumi));
                if (minDatum.getTime() === maxDatum.getTime()) {
                  return (
                    <>
                      <Text style={styles.kartaDatumBeautiful}>
                        {formatDatumLat(minDatum)}
                      </Text>
                      <Text style={styles.kartaDatumBeautiful}>
                        Start: {formatVreme(popupKarta.sveSesije[0]?.vremePocetka)}
                      </Text>
                    </>
                  );
                } else {
                  return (
                    <>
                      <Text style={styles.kartaDatumBeautiful}>
                        Važi: {formatDatumLat(minDatum)} – {formatDatumLat(maxDatum)}
                      </Text>
                      <Text style={styles.kartaDatumBeautiful}>
                        Start: {formatVreme(popupKarta.sveSesije[0]?.vremePocetka)}
                      </Text>
                    </>
                  );
                }
              })()
            )}
            <TextInput
              style={styles.modalInput}
              placeholder="Količina"
              keyboardType="numeric"
              value={kolicine[popupKarta.naziv] ?? ""}
              onChangeText={v => handleKolicina(popupKarta.naziv, v)}
              inputMode="numeric"
            />
            <TouchableOpacity
              style={[styles.modalBtn, popupCheck && { backgroundColor: '#38C172' }]}
              onPress={() => dodajUKasu(popupKarta)}
              disabled={popupCheck}
            >
              {popupCheck ? (
                <Ionicons name="checkmark-circle" size={23} color="#fff" />
              ) : (
                <Text style={{ color: '#fff', fontWeight: 'bold', fontSize: 16 }}>
                  Dodaj
                </Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      )}
    </SafeAreaView>
  );
}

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
  kartaIconBtn: { padding: 7, borderRadius: 100, backgroundColor: '#eaf0ff', alignItems: 'center', justifyContent: 'center' },
  orgCard: { backgroundColor: '#f7faff', borderRadius: 12, flexDirection: 'row', gap: 13, alignItems: 'center', padding: 12, marginTop: 4 },
  orgImg: { width: 64, height: 64, borderRadius: 33, backgroundColor: '#f4f7ff' },
  orgInfo: { flex: 1, minWidth: 50 },
  orgIme: { fontWeight: 'bold', color: '#22324D', fontSize: 16 },
  orgUsername: { color: '#7BA7D7', fontSize: 14, marginBottom: 2 },
  orgZanimanje: { color: '#445', fontSize: 14, marginBottom: 2 },
  orgOmeni: { color: '#445', fontSize: 14, marginTop: 2 },
  orgEmail: { color: '#324060', fontSize: 13, marginTop: 4 },
  orgBlank: { color: '#a66', fontSize: 15, marginTop: 8 },
  modalOverlay: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(44,60,92,0.18)', alignItems: 'center', justifyContent: 'center', zIndex: 15 },
  modalBox: { backgroundColor: '#fff', borderRadius: 16, padding: 27, width: '86%', elevation: 9, alignItems: 'center', position: 'relative' },
  modalInput: { borderRadius: 8, borderWidth: 1, borderColor: '#d0d6ec', width: 95, fontSize: 18, padding: 8, marginBottom: 17, textAlign: 'center', backgroundColor: '#f6f7fa' },
  modalBtn: { backgroundColor: '#4A628A', borderRadius: 7, paddingVertical: 12, paddingHorizontal: 33, fontSize: 17, fontWeight: '700', alignItems: 'center', marginTop: 7 },
  modalClose: { position: 'absolute', right: 15, top: 12, zIndex: 2, padding: 7 }
});
