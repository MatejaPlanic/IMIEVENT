import React from 'react';
import { View, Text, TextInput, ScrollView, StyleSheet, Image, TouchableOpacity } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import KarticaPocetna from '../komponente/KarticaPocetna';
import DugmeKategorije from '../komponente/DugmeKategorije';
import Kartica from '../komponente/KarticaPocetna';
import { useNavigation } from '@react-navigation/native';

const PocetnaStrana = () => {

  const navigation = useNavigation();


  return (
    <ScrollView style={styles.container}>

      {/* Header */}
      <View style={styles.icons}>
         <Image
        source={require('../assets/logoo.png')}
        style={{ width: 40, height: 40 }}
        />
        <View style={styles.iconsContainer}>
        <TouchableOpacity>
          <Icon name="cart-outline" size={24} color="#9ED6DE" />
        </TouchableOpacity>
        <TouchableOpacity style={{ marginLeft: 16 }}>
          <Icon name="person-outline" size={24} color="#9ED6DE" />
        </TouchableOpacity>
        </View>
      </View>
      <View style={styles.header}>
        <Text style={styles.title}>Pronađi</Text>
        <Text style={styles.subtitle}>popularne događaje</Text>
      </View>

      {/* Search */}
      <View style={styles.searchContainer}>
        <Icon name="search" size={20} color="#999" />
        <TextInput placeholder="Pretraži događaje..." style={styles.searchInput} />
      </View>

      {/* Kategorije */}
      <View style={styles.categories}>
        <DugmeKategorije label="Muzički koncerti " color="#EDEBFF" />
        <DugmeKategorije label="Sajmovi " color="#FFF6D6" />
        <DugmeKategorije label="Festivali " color="#FFE8ED" />
        <DugmeKategorije label="Utakmice " color="#E7FCEB" />
      </View>

      {/* Popularni događaji */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Popularni događaji</Text>
        <TouchableOpacity><Text style={styles.link}>Vidi sve</Text></TouchableOpacity>
      </View>
      <TouchableOpacity
        onPress={() =>
          navigation.navigate('Dogadjaj', {
            naziv: 'Arsenal Fest Kragujevac',
            lokacija: 'Knežev Arsenal',
            datum: '26–28 Jun',
            cena: '3000 RSD',
            ucesnika: '50K+',
            slika: require('../assets/arsenal.jpg')
          })
        }
      >
         <Kartica backgroundImage={require('../assets/arsenal.jpg')} 
           title="Arsenal Fest Kragujevac"
           location="Knežev Arsenal"
           dateRange="26–28 Jun"
           price="3000"></Kartica>

      </TouchableOpacity>
     

      {/* Dogadjaji u Srbiji */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Događaji u Srbiji</Text>
        <TouchableOpacity><Text style={styles.link}>Vidi sve</Text></TouchableOpacity>
      </View>
      <ScrollView horizontal>
        <TouchableOpacity
        onPress={() =>
          navigation.navigate('Dogadjaj', {
            naziv: 'Studentski protest',
            lokacija: 'Kragujevac',
            datum: 'Jul 29 2025',
            cena: '0 RSD',
            ucesnika: '50K+',
            slika: require('../assets/protesti.jpg')
          })
        }
      >
         <Kartica backgroundImage={require('../assets/protesti.jpg')} 
           title="Studentski protest"
           location="Kragujevac"
           dateRange="Jul 29 2025"
           price="0"></Kartica>

      </TouchableOpacity>
      
      <TouchableOpacity
        onPress={() =>
          navigation.navigate('Dogadjaj', {
            naziv: 'Sajam automobila',
            lokacija: 'Beograd',
            datum: 'Okt 29 2025',
            cena: '1500 RSD',
            ucesnika: '50K+',
            slika: require('../assets/sajam.jpg')
          })
        }
      >
        <Kartica backgroundImage={require('../assets/sajam.jpg')} 
           title="Sajam automobila"
           location="Beograd"
           dateRange="Okt 29 2025"
           price="1500"></Kartica>

      </TouchableOpacity>

        

      </ScrollView>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 16,
    backgroundColor: '#fff',
    marginBottom: 10
  },
  icons: {
    marginTop: 30,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  iconsContainer:{
    marginTop: 16,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center'
  },
  header: {
    marginTop: 10,
    marginBottom: 10
  },
  title: {
    fontSize: 26,
    fontWeight: 'bold'
  },
  subtitle: {
    fontSize: 22,
    color: '#7BA7D7'
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    backgroundColor: '#F5F5F5',
    borderRadius: 10,
    marginVertical: 12
  },
  searchInput: {
    marginLeft: 8,
    flex: 1
  },
  categories: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 20
  },
  section: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: 12
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold'
  },
  link: {
    color: '#6EA8DA'
  }
});

export default PocetnaStrana;
