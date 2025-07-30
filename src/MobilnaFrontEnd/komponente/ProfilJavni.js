import React from 'react';
import { View, Text, Image, StyleSheet, FlatList, TouchableOpacity } from 'react-native';

const ProfilJavni = ({ route }) => {
  const { user } = route.params; 

  return (
    <View style={styles.container}>
      {/* Profilna slika i ime */}
      <View style={styles.header}>
        <Image source={{ uri: user.slika }} style={styles.avatar} />
        <Text style={styles.username}>{user.ime}</Text>
        <Text style={styles.bio}>{user.bio}</Text>
      </View>

      {/* Interesovanja */}
      <View style={styles.tags}>
        {user.interesovanja.map((tag, idx) => (
          <Text key={idx} style={styles.tag}>#{tag}</Text>
        ))}
      </View>

      {/* Događaji */}
      <Text style={styles.sectionTitle}>Događaji na kojima učestvuje</Text>
      <FlatList
        data={user.dogadjaji}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>{item.naziv}</Text>
            <Text style={styles.cardSubtitle}>{item.datum} • {item.lokacija}</Text>
          </View>
        )}
        ListEmptyComponent={<Text>Nema javnih događaja.</Text>}
      />

      {/* Dugme za praćenje */}
      <TouchableOpacity style={styles.button}>
        <Text style={styles.buttonText}>Prati korisnika</Text>
      </TouchableOpacity>
    </View>
  );
};

export default ProfilJavni;

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: '#fff' },
  header: { alignItems: 'center', marginBottom: 16 },
  avatar: { width: 80, height: 80, borderRadius: 40, marginBottom: 8, marginTop: 60 },
  username: { fontSize: 20, fontWeight: 'bold' },
  bio: { fontSize: 14, color: '#666', textAlign: 'center' },
  tags: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', marginVertical: 10 },
  tag: { backgroundColor: '#eee', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12, margin: 4 },
  sectionTitle: { fontSize: 16, fontWeight: 'bold', marginVertical: 10 },
  card: { padding: 12, backgroundColor: '#f8f8f8', borderRadius: 8, marginBottom: 10 },
  cardTitle: { fontSize: 14, fontWeight: 'bold' },
  cardSubtitle: { fontSize: 12, color: '#666' },
  button: { backgroundColor: '#4a90e2', padding: 12, borderRadius: 8, alignItems: 'center', marginTop: 20 },
  buttonText: { color: '#fff', fontWeight: 'bold' }
});
