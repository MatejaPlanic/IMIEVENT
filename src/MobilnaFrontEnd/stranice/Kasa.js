import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  SafeAreaView,
  Alert,
  Modal,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Icon from "react-native-vector-icons/Ionicons";
import { useNavigation } from "@react-navigation/native";
import { api, API_URL } from "../config"; // Import API URL and helper function

export default function Kasa() {
  const navigation = useNavigation();
  const [karte, setKarte] = useState([]);
  const [ukupno, setUkupno] = useState(0);
  const [greska, setGreska] = useState("");
  const [popupOpen, setPopupOpen] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = await AsyncStorage.getItem("jwt_token");
        const res = await fetch(`${API_URL}/api/VratiKarte/Kasa`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) throw new Error("Greška pri fetch-u događaja");
        const data = await res.json();
        const konvertovaneKarte = data.map((karta) => {
          const base64String = karta.slika
            ? `data:image/jpeg;base64,${karta.slika}`
            : null;
          return { ...karta, slikaBase64: base64String };
        });
        setKarte(konvertovaneKarte);
      } catch (err) {
        setGreska("Greška prilikom učitavanja korpe.");
      }
    };
    fetchData();
  }, []);
  useEffect(() => {
    const u = karte.reduce(
      (suma, karta) => suma + karta.karta.cena * karta.kolicina,
      0
    );
    setUkupno(u);
  }, [karte]);
  const azurirajKolicinu = async (id, novaKolicina) => {
    try {
      const token = await AsyncStorage.getItem("jwt_token");
      await fetch(`${API_URL}/api/IzbaciIzKase`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ idkarta: id, kolicina: novaKolicina }),
      });
    } catch (err) {
      setGreska("Greška prilikom ažuriranja količine.");
    }
  };

  const povecaj = (id) => {
    setKarte((prev) =>
      prev.map((karta) => {
        if (karta.id === id) {
          const novaKolicina = karta.kolicina + 1;
          if (novaKolicina > 5) {
            azurirajKolicinu(id, 5);
            return { ...karta, kolicina: 5 };
          } else {
            azurirajKolicinu(id, novaKolicina);
            return { ...karta, kolicina: novaKolicina };
          }
        }
        return karta;
      })
    );
  };

  const smanji = (id) => {
    setKarte((prev) =>
      prev
        .map((karta) => {
          if (karta.id === id) {
            const novaKolicina = karta.kolicina - 1;
            if (novaKolicina <= 0) {
              azurirajKolicinu(id, 0);
              return null;
            } else {
              azurirajKolicinu(id, novaKolicina);
              return { ...karta, kolicina: novaKolicina };
            }
          }
          return karta;
        })
        .filter((karta) => karta !== null)
    );
  };
  const plati = async () => {
    if (karte.length === 0) {
      setGreska("Nemate nijednu kartu u korpi.");
      setPopupOpen(false);
      return;
    }
    try {
      const token = await AsyncStorage.getItem("jwt_token");
      const res = await fetch(`${API_URL}/api/KupiKarte`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(ukupno),
      });
      if (!res.ok) {
        setGreska("Nemate dovoljno novca!!!");
        setPopupOpen(false);
        return;
      }
      setKarte([]);
      setUkupno(0);
      setGreska("");
      setPopupOpen(false);
      navigation.navigate("Pocetna");
    } catch (error) {
      setGreska("Greška prilikom plaćanja.");
      setPopupOpen(false);
    }
  };

  // Prikaz jedne karte
  const renderKarta = ({ item }) => (
    <View style={styles.card}>
      <Image
        source={
          item.slikaBase64
            ? { uri: item.slikaBase64 }
            : require("../assets/default.jpg")
        }
        style={styles.image}
      />
      <View style={{ flex: 1, marginLeft: 12 }}>
        <Text style={styles.nazivDogadjaja}>{item.nazivDogadjaja}</Text>
        <Text style={styles.nazivKarte}>{item.karta.naziv}</Text>
        <Text style={styles.cena}>{item.karta.cena} RSD</Text>
        <View style={styles.brojacContainer}>
          <TouchableOpacity
            style={styles.brojacBtn}
            onPress={() => smanji(item.id)}
          >
            <Icon name="remove-circle-outline" size={28} color="#4A628A" />
          </TouchableOpacity>
          <Text style={styles.broj}>{item.kolicina}</Text>
          <TouchableOpacity
            style={styles.brojacBtn}
            onPress={() => povecaj(item.id)}
          >
            <Icon name="add-circle-outline" size={28} color="#4A628A" />
          </TouchableOpacity>
        </View>
      </View>
      <Text style={styles.ukupnoKarta}>
        {item.kolicina * item.karta.cena} RSD
      </Text>
    </View>
  );

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#F8FAFF" }}>
      <View style={styles.headerRow}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Icon name="arrow-back" size={28} color="#4A628A" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Korpa</Text>
        <View style={{ width: 28 }} />
      </View>

      <FlatList
        data={karte}
        keyExtractor={(item) => item.id.toString()}
        renderItem={renderKarta}
        contentContainerStyle={
          karte.length
            ? { padding: 12 }
            : { flex: 1, justifyContent: "center", alignItems: "center" }
        }
        ListEmptyComponent={
          <Text style={{ fontSize: 19, color: "#7BA7D7", marginTop: 90 }}>
            Vaša korpa je prazna.
          </Text>
        }
      />

      {/* Ukupno i PLATI */}
      <View style={styles.ukupnoBlok}>
        <View style={{ flex: 1 }}>
          <Text style={styles.ukupnoTekst}>Ukupno za plaćanje:</Text>
          <Text style={styles.ukupnoCena}>{ukupno} RSD</Text>
        </View>
        <TouchableOpacity
          style={styles.platiBtn}
          onPress={() => setPopupOpen(true)}
        >
          <Text style={{ color: "#fff", fontWeight: "bold", fontSize: 18 }}>
            Plati
          </Text>
        </TouchableOpacity>
      </View>

      {/* POPUP ZA POTVRDU */}
      <Modal
        visible={popupOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setPopupOpen(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Icon
              name="alert-circle-outline"
              size={46}
              color="#FFC15E"
              style={{ marginBottom: 12 }}
            />
            <Text style={styles.modalTitle}>Potvrda kupovine</Text>
            <Text style={styles.modalText}>
              Da li ste sigurni da želite da platite iznos od
              {"\n"}
              <Text style={{ color: "#4A628A", fontWeight: "bold", fontSize: 18 }}>
                {ukupno} RSD
              </Text>
              ?
            </Text>
            <View style={styles.modalBtns}>
              <TouchableOpacity
                style={[styles.modalBtn, { backgroundColor: "#51C175" }]}
                onPress={plati}
              >
                <Text style={{ color: "#fff", fontWeight: "bold", fontSize: 17 }}>
                  Potvrdi
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalBtn, { backgroundColor: "#E05353" }]}
                onPress={() => setPopupOpen(false)}
              >
                <Text style={{ color: "#fff", fontWeight: "bold", fontSize: 17 }}>
                  Odustani
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {greska ? (
        <View style={styles.greskaBox}>
          <Text style={styles.greskaText}>{greska}</Text>
        </View>
      ) : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 18,
    paddingVertical: 16,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#e4e9f1",
  },
  headerTitle: {
    fontSize: 23,
    color: "#4A628A",
    fontWeight: "bold",
    letterSpacing: 0.4,
  },
  card: {
    backgroundColor: "#fff",
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 18,
    padding: 12,
    marginBottom: 14,
    elevation: 3,
    shadowColor: "#4A628A",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.10,
    shadowRadius: 9,
  },
  image: {
    width: 65,
    height: 65,
    borderRadius: 11,
    backgroundColor: "#eaeaea",
  },
  nazivDogadjaja: {
    fontSize: 15,
    fontWeight: "bold",
    color: "#22324D",
    marginBottom: 1,
  },
  nazivKarte: {
    fontSize: 13,
    color: "#7BA7D7",
    marginBottom: 3,
  },
  cena: {
    fontSize: 14,
    color: "#4A628A",
    fontWeight: "500",
    marginBottom: 4,
  },
  brojacContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 3,
    marginBottom: 3,
  },
  brojacBtn: {
    marginHorizontal: 5,
  },
  broj: {
    fontSize: 16,
    fontWeight: "bold",
    minWidth: 27,
    textAlign: "center",
    color: "#4A628A",
  },
  ukupnoKarta: {
    fontSize: 16,
    fontWeight: "bold",
    marginLeft: 8,
    color: "#51C175",
  },
  ukupnoBlok: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    paddingVertical: 14,
    paddingHorizontal: 22,
    borderTopWidth: 1,
    borderTopColor: "#e4e9f1",
    elevation: 6,
  },
  ukupnoTekst: {
    fontSize: 17,
    color: "#4A628A",
    marginBottom: 3,
    fontWeight: "500",
  },
  ukupnoCena: {
    fontSize: 21,
    color: "#4A628A",
    fontWeight: "bold",
    marginTop: 2,
  },
  platiBtn: {
    backgroundColor: "#4A628A",
    paddingVertical: 11,
    paddingHorizontal: 32,
    borderRadius: 14,
    marginLeft: 9,
  },
  greskaBox: {
    alignItems: "center",
    marginBottom: 15,
    marginTop: 8,
  },
  greskaText: {
    color: "#E05353",
    fontWeight: "bold",
    fontSize: 15,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(30,40,60,0.24)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContent: {
    backgroundColor: "#fff",
    borderRadius: 19,
    paddingVertical: 26,
    paddingHorizontal: 25,
    alignItems: "center",
    minWidth: 285,
    elevation: 15,
  },
  modalTitle: {
    fontSize: 22,
    color: "#4A628A",
    fontWeight: "bold",
    marginBottom: 10,
  },
  modalText: {
    fontSize: 17,
    color: "#222",
    marginBottom: 24,
    textAlign: "center",
  },
  modalBtns: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "100%",
    marginTop: 5,
    gap: 12,
  },
  modalBtn: {
    flex: 1,
    borderRadius: 14,
    paddingVertical: 10,
    marginHorizontal: 2,
    alignItems: "center",
  },
});
