import React, { useState, useEffect } from "react";
import {
  SafeAreaView,
  View,
  Text,
  TextInput,
  Button,
  FlatList,
  Alert,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from "react-native";

const API_URL = "http://192.168.1.3:5149/api/utakmice";

export default function App() {
  const [utakmice, setUtakmice] = useState([]);
  const [loading, setLoading] = useState(false);

  const [domacin, setDomacin] = useState("");
  const [gost, setGost] = useState("");
  const [rezultat, setRezultat] = useState("");

  const [editingUtakmica, setEditingUtakmica] = useState(null);

  useEffect(() => {
    fetchUtakmice();
  }, []);

  const fetchUtakmice = async () => {
    setLoading(true);
    try {
      const res = await fetch(API_URL);
      console.log("Fetch status:", res.status);
      if (!res.ok) throw new Error("Greška pri učitavanju utakmica");
      const data = await res.json();
      console.log("Utakmice:", data);
      setUtakmice(data);
    } catch (error) {
      Alert.alert("Greška", error.message);
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setDomacin("");
    setGost("");
    setRezultat("");
    setEditingUtakmica(null);
  };

  const handleSave = async () => {
    if (!domacin.trim() || !gost.trim() || !rezultat.trim()) {
      Alert.alert("Greška", "Molimo popunite sva polja.");
      return;
    }

    const payload = { domacin, gost, rezultat };

    try {
      let res;
      if (editingUtakmica) {
        res = await fetch(`${API_URL}/${editingUtakmica.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (!res.ok) throw new Error("Greška pri ažuriranju utakmice");
      } else {
        res = await fetch(API_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (!res.ok) throw new Error("Greška pri dodavanju utakmice");
      }

      await fetchUtakmice();
      resetForm();
      Alert.alert("Uspeh", editingUtakmica ? "Utakmica ažurirana" : "Utakmica dodata");
    } catch (error) {
      Alert.alert("Greška", error.message);
    }
  };

  const handleEdit = (item) => {
    setDomacin(item.domacin);
    setGost(item.gost);
    setRezultat(item.rezultat);
    setEditingUtakmica(item);
  };

  const handleDelete = (id) => {
    Alert.alert(
      "Potvrda",
      "Da li ste sigurni da želite da obrišete ovu utakmicu?",
      [
        { text: "Otkaži", style: "cancel" },
        {
          text: "Obriši",
          style: "destructive",
          onPress: async () => {
            try {
              const res = await fetch(`${API_URL}/${id}`, { method: "DELETE" });
              if (!res.ok) throw new Error("Greška pri brisanju utakmice");
              await fetchUtakmice();
              Alert.alert("Uspeh", "Utakmica obrisana");
            } catch (error) {
              Alert.alert("Greška", error.message);
            }
          },
        },
      ]
    );
  };

  const renderItem = ({ item }) => (
    <View style={styles.utakmica}>
      <View style={{ flex: 1 }}>
        <Text style={styles.utakmicaText}>
          {item.domacin} vs {item.gost}
        </Text>
        <Text style={styles.utakmicaText}>Rezultat: {item.rezultat}</Text>
      </View>
      <View style={styles.buttons}>
        <Button title="Ažuriraj" onPress={() => handleEdit(item)} />
        <View style={{ height: 5 }} />
        <Button title="Obriši" color="red" onPress={() => handleDelete(item.id)} />
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : null}
        style={{ flex: 1 }}
      >
        <Text style={styles.title}>Utakmice CRUD</Text>

        <View style={styles.form}>
          <TextInput
            placeholder="Domaćin"
            style={styles.input}
            value={domacin}
            onChangeText={setDomacin}
          />
          <TextInput
            placeholder="Gost"
            style={styles.input}
            value={gost}
            onChangeText={setGost}
          />
          <TextInput
            placeholder="Rezultat (npr. 2:1)"
            style={styles.input}
            value={rezultat}
            onChangeText={setRezultat}
          />

          <Button
            title={editingUtakmica ? "Potvrdi izmene" : "Dodaj utakmicu"}
            onPress={handleSave}
          />

          {editingUtakmica && (
            <TouchableOpacity onPress={resetForm} style={{ marginTop: 10 }}>
              <Text style={{ color: "blue", textAlign: "center" }}>Otkaži ažuriranje</Text>
            </TouchableOpacity>
          )}
        </View>

        {loading ? (
          <ActivityIndicator size="large" color="#0000ff" />
        ) : (
          <FlatList
            data={utakmice}
            keyExtractor={(item) => item.id.toString()}
            renderItem={renderItem}
            contentContainerStyle={{ paddingBottom: 50 }}
          />
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff", padding: 20 },
  title: { fontSize: 24, fontWeight: "bold", marginBottom: 15, textAlign: "center" },
  form: { marginBottom: 20 },
  input: {
    borderWidth: 1,
    borderColor: "#aaa",
    borderRadius: 5,
    padding: 10,
    marginBottom: 10,
  },
  utakmica: {
    flexDirection: "row",
    padding: 15,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    alignItems: "center",
  },
  utakmicaText: { fontSize: 16 },
  buttons: { width: 100, marginLeft: 10, flexDirection: "column", justifyContent: "center" },
});
