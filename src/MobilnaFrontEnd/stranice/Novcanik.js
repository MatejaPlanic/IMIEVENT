import React, { useEffect, useState } from "react";
import {
  View, Text, TouchableOpacity, FlatList, Modal, TextInput, StyleSheet, SafeAreaView, Platform
} from "react-native";
import AsyncStorage from '@react-native-async-storage/async-storage';
import Icon from 'react-native-vector-icons/Ionicons';
import { useNavigation } from "@react-navigation/native";
import { api, API_URL } from '../config'; // Import API URL from config
import SafeAreaWrapper from '../komponente/SafeAreaWrapper';

/** ---------- Popup (stil stranice) ---------- */
function InfoPopup({ visible, title, message, onClose }) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.warnIconCircle}>
            <Icon name="alert-circle" size={28} color="#FFC15E" />
          </View>
          <Text style={styles.warnTitle}>{title}</Text>
          <Text style={styles.warnText}>{message}</Text>

          <TouchableOpacity style={styles.modalButton} onPress={onClose}>
            <Text style={{ color: '#fff', fontSize: 18 }}>U redu</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

export default function NovcanikScreen() {
  const navigation = useNavigation();
  const [popupOpen, setPopupOpen] = useState(false);
  const [iznos, setIznos] = useState("");
  const [korisnik, setKorisnik] = useState({ id: "", username: "", email: "", slika: null });
  const [transakcije, setTransakcije] = useState([]);
  const [ukupnoStanje, setUkupnoStanje] = useState(0);

  // Popup state (umesto Alert)
  const [infoOpen, setInfoOpen] = useState(false);
  const [infoTitle, setInfoTitle] = useState("");
  const [infoMessage, setInfoMessage] = useState("");
  const openInfo = (title, msg) => { setInfoTitle(title); setInfoMessage(msg); setInfoOpen(true); };

  useEffect(() => {
    async function fetchKorisnik() {
      try {
        const token = await AsyncStorage.getItem("jwt_token");
        if (!token) return;
        const res = await fetch(`${API_URL}/api/DajKorisnikaParcijalno`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        const data = await res.json();
        setKorisnik({
          id: data.id,
          username: data.username,
          email: data.email,
          slika: data.slika,
        });
      } catch (err) {
        // silent fail
      }
    }
    fetchKorisnik();
  }, []);

  useEffect(() => {
    if (!korisnik.id) return;
    async function fetchTransakcije() {
      try {
        const token = await AsyncStorage.getItem("jwt_token");
        if (!token) return;
        const res = await fetch(
          `${API_URL}/api/PosaljiSveTransakcije?IdKorisnika=${korisnik.id}`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        const data = await res.json();
        setTransakcije(data);
        setUkupnoStanje(data.reduce((acc, t) => acc + t.iznos, 0));
      } catch (err) { }
    }
    fetchTransakcije();
  }, [korisnik.id]);

  async function posaljiTransakciju() {
    const broj = parseFloat(iznos);

    if (isNaN(broj)) {
      openInfo("Neispravan unos", "Unesite broj (npr. 1200).");
      return;
    }

    // ✅ Minimalno 10 RSD
    if (broj < 10) {
      openInfo("Iznos je premali", "Minimalna pojedinačna uplata je 10 RSD.");
      return;
    }

    // ✅ Maksimalno 100.000 RSD (popup ako proba više)
    if (broj > 100000) {
      openInfo("Prevelik iznos", "Maksimalna pojedinačna uplata je 100.000 RSD.");
      return;
    }

    if (!korisnik?.id) {
      openInfo("Greška", "Korisnik nije učitan.");
      return;
    }

    const token = await AsyncStorage.getItem("jwt_token");
    const transakcija = {
      naziv: "Uplata na račun",
      iznos: broj,
      datum: new Date().toISOString(),
    };
    try {
      const res = await fetch(
        `${API_URL}/api/DodajTransakciju?korisnikId=${korisnik.id}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(transakcija),
        }
      );
      if (!res.ok) {
        const text = await res.text();
        throw new Error(text);
      }
      setPopupOpen(false);
      setTransakcije(prev => [...prev, transakcija]);
      setUkupnoStanje(prev => prev + broj);
      setIznos("");
    } catch (err) {
      openInfo("Greška", "Greška prilikom slanja transakcije.");
    }
  }

  return (
    <SafeAreaWrapper style={styles.safe}>
      {/* HEADER */}
      <View style={styles.headerRow}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Icon name="arrow-back" size={28} color="#4A628A" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Novčanik</Text>
        <View style={{ width: 28 }} />
      </View>

      {/* STANJE */}
      <View style={styles.balanceCard}>
        <Icon name="wallet-outline" size={38} color="#4A628A" style={{ marginRight: 10 }} />
        <View>
          <Text style={styles.balanceAmount}>{ukupnoStanje.toFixed(2)} RSD</Text>
          <Text style={styles.balanceLabel}>Ukupno stanje na računu</Text>
        </View>
        <TouchableOpacity style={styles.addMoneyButton} onPress={() => setPopupOpen(true)}>
          <Icon name="add-circle" size={38} color="#FFC15E" />
        </TouchableOpacity>
      </View>

      {/* SVE TRANSAKCIJE */}
      <Text style={styles.sectionTitle}>Sve transakcije</Text>
      <FlatList
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingHorizontal: 10, paddingBottom: 30 }}
        data={[...transakcije].reverse()}
        keyExtractor={(_, idx) => idx.toString()}
        ListEmptyComponent={
          <Text style={{ textAlign: 'center', color: '#888', marginTop: 20 }}>Nemate transakcija</Text>
        }
        renderItem={({ item }) => (
          <View style={[
            styles.transactionCard,
            { borderLeftColor: item.iznos > 0 ? "#51C175" : "#E05353" }
          ]}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Icon name={item.iznos > 0 ? "arrow-down" : "arrow-up"} size={24} color={item.iznos > 0 ? "#51C175" : "#E05353"} style={{ marginRight: 8 }} />
              <Text style={styles.transTitle}>{item.naziv}</Text>
            </View>
            <Text style={[
              styles.transAmount,
              { color: item.iznos > 0 ? "#51C175" : "#E05353" }
            ]}>
              {item.iznos > 0 ? "+" : "-"}{Math.abs(item.iznos).toFixed(2)} RSD
            </Text>
            <Text style={styles.transDate}>
              {new Date(item.datum).toLocaleDateString("sr-RS")}
            </Text>
          </View>
        )}
      />

      {/* MODAL ZA DODAVANJE NOVCA */}
      <Modal
        visible={popupOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setPopupOpen(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Dodaj novac na račun</Text>
            <TextInput
              style={styles.input}
              keyboardType="numeric"
              placeholder="Unesite iznos (10–100000)"
              value={iznos}
              onChangeText={setIznos}
              autoFocus
              onSubmitEditing={posaljiTransakciju}
            />
            <TouchableOpacity style={styles.modalButton} onPress={posaljiTransakciju}>
              <Text style={{ color: '#fff', fontSize: 18 }}>Nastavi</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.modalClose} onPress={() => setPopupOpen(false)}>
              <Icon name="close" size={32} color="#4A628A" />
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* INFO POPUP (umesto Alert) */}
      <InfoPopup
        visible={infoOpen}
        title={infoTitle}
        message={infoMessage}
        onClose={() => setInfoOpen(false)}
      />
    </SafeAreaWrapper>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F8FAFF' },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 18,
    paddingVertical: 18,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#e4e9f1"
  },
  backBtn: {
    padding: 3, borderRadius: 10,
  },
  headerTitle: {
    fontSize: 23,
    color: "#4A628A",
    fontWeight: "bold",
    letterSpacing: 0.4,
  },
  balanceCard: {
    backgroundColor: "#fff",
    margin: 15,
    borderRadius: 22,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: 'space-between',
    padding: 20,
    shadowColor: "#4A628A",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.10,
    shadowRadius: 10,
    elevation: 6,
  },
  balanceAmount: {
    fontSize: 28,
    color: "#4A628A",
    fontWeight: "bold",
  },
  balanceLabel: {
    fontSize: 15,
    color: "#888",
  },
  addMoneyButton: {
    marginLeft: 10,
  },
  sectionTitle: {
    fontSize: 19,
    color: "#4A628A",
    fontWeight: "600",
    marginLeft: 18,
    marginBottom: 7,
    marginTop: 7,
  },
  transactionCard: {
    backgroundColor: "#fff",
    marginVertical: 7,
    padding: 18,
    borderRadius: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
    borderLeftWidth: 6,
  },
  transTitle: {
    fontSize: 17,
    color: "#444",
    fontWeight: "bold",
  },
  transAmount: {
    fontSize: 18,
    fontWeight: "bold",
    marginTop: 5,
  },
  transDate: {
    fontSize: 14,
    color: "#8b8b8b",
    marginTop: 2,
  },

  /* Shared modal styles */
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.22)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContent: {
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 28,
    minWidth: 310,
    minHeight: 210,
    alignItems: "center",
    position: 'relative'
  },
  modalTitle: {
    fontSize: 21,
    color: "#4A628A",
    fontWeight: "bold",
    marginBottom: 18,
  },
  input: {
    borderWidth: 1.2,
    borderColor: "#4A628A",
    borderRadius: 12,
    width: 190,
    fontSize: 19,
    padding: 10,
    marginBottom: 18,
    textAlign: "center",
  },
  modalButton: {
    backgroundColor: "#4A628A",
    paddingVertical: 11,
    paddingHorizontal: 36,
    borderRadius: 14,
    marginTop: 6,
  },
  modalClose: {
    position: "absolute",
    top: 12,
    right: 12,
    padding: 2,
  },

  /* Info popup styles */
  warnIconCircle: {
    backgroundColor: "#FFF3D6",
    borderRadius: 999,
    padding: 10,
    marginBottom: 12,
  },
  warnTitle: {
    fontSize: 20,
    color: "#4A628A",
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 8,
  },
  warnText: {
    fontSize: 16,
    color: "#47516F",
    textAlign: "center",
    marginBottom: 14,
    lineHeight: 22,
  },
});
