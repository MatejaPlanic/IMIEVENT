import React from 'react';
import { View, Text, Image, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { Ionicons, FontAwesome } from '@expo/vector-icons';
import { useRoute } from '@react-navigation/native';

const DogadjajStranica = () => {

    const route = useRoute();
    const { naziv, datum, lokacija, cena, ucesnika, slika } = route.params;


  return (
    <ScrollView style={styles.container}>
      {/* Gornja slika */}
      <Image
        source={slika}
        style={styles.heroImage}
      />

      {/* Info kartica */}
      <View style={styles.infoCard}>
        <Text style={styles.title}>{naziv}</Text>
        <View style={styles.infoRow}>
          <Ionicons name="location-sharp" size={16} color="gray" />
          <Text style={styles.infoText}>{lokacija}</Text>
        </View>
        <View style={styles.infoRow}>
          <Ionicons name="calendar" size={16} color="gray" />
          <Text style={styles.infoText}>{datum}</Text>
        </View>
        <View style={styles.infoRow}>
          {/* <Image
            source={require('../assets/protesti.jpg')}
            style={styles.iconSmall}
          /> */}
          <Text style={styles.infoText}>{ucesnika} ucesnika </Text>
        </View>
      </View>

      {/* Opis */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Opis</Text>
        <Text style={styles.paragraph}>
          Integer id augue iaculis, iaculis orci ut, blandit quam. Donec in elit auctor,
          finibus quam in, pharetra purus. Mauris a nisi ut sapien blandit imperdiet.
        </Text>
      </View>

      {/* Lokacija */}
       <View style={styles.section}>
        <Text style={styles.sectionTitle}>Lokacije</Text>
        <Image
        source={require('../assets/mapa.webp')}
        style={{ height: 200, borderRadius: 12 }}
        />


      </View> 

      {/* Cena i dugme */}
      <View style={styles.bottomBar}>
        <Text style={styles.price}>Već od {cena}</Text>
        <TouchableOpacity style={styles.button}>
          <Text style={styles.buttonText}>Dodaj u korpu</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  heroImage: { width: '100%', height: 250 },
  infoCard: {
    backgroundColor: '#fff',
    padding: 16,
    marginHorizontal: 16,
    borderRadius: 12,
    marginTop: -40,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 6,
    elevation: 5,
  },
  title: { fontSize: 20, fontWeight: 'bold', marginBottom: 8 },
  infoRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 6 },
  infoText: { marginLeft: 8, color: '#555' },
  iconSmall: { width: 20, height: 20, resizeMode: 'contain' },
  section: { paddingHorizontal: 16, marginTop: 20 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 8 },
  paragraph: { color: '#555', lineHeight: 20 },
  bottomBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
  },
  price: { fontSize: 16, fontWeight: 'bold' },
  button: {
    backgroundColor: '#6b7aff',
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 8,
  },
  buttonText: { color: '#fff', fontWeight: 'bold' },
});

export default DogadjajStranica;
