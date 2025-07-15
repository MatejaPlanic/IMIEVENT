import React from "react";
import { View, Text, Image, StyleSheet, Dimensions } from "react-native";

const screenWidth = Dimensions.get('window').width;

export default function TicketCard({ route }) {
  const {
    imageName,
    title,
    date,
    location,
    name,
    orderNumber,
    time,
    entrance,
    seat,
  } = route.params;

  const images = {
    arsenal: require('../assets/arsenal.jpg'),
    protesti: require('../assets/protesti.jpg'),
    sajam: require('../assets/sajam.jpg'),
  };

  const imageSource = images[imageName] || null;

  return (
    
      <View style={styles.card}>
        
        {imageSource && <Image source={imageSource} style={styles.image} />}
        
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.location}>{date} ~ {location}</Text>

        {/* Podaci u dve kolone */}
        <View style={styles.row}>
          <View style={styles.column}>
            <Text style={styles.label}>Ime</Text>
            <Text style={styles.value}>{name}</Text>
          </View>
          <View style={[styles.column, styles.rightColumn]}>
            <Text style={styles.label}>Broj narudžbine</Text>
            <Text style={[styles.value, { fontWeight: 'bold' }]}>{orderNumber}</Text>
          </View>
        </View>

        <View style={styles.row}>
          <View style={styles.column}>
            <Text style={styles.label}>Datum</Text>
            <Text style={styles.value}>{date}</Text>
          </View>
          <View style={[styles.column, styles.rightColumn]}>
            <Text style={styles.label}>Vreme</Text>
            <Text style={styles.value}>{time}</Text>
          </View>
        </View>

        <View style={styles.row}>
          <View style={styles.column}>
            <Text style={styles.label}>Ulaz</Text>
            <Text style={styles.value}>{entrance}</Text>
          </View>
          <View style={[styles.column, styles.rightColumn]}>
            <Text style={styles.label}>Sedište</Text>
            <Text style={styles.value}>{seat}</Text>
          </View>
        </View>

        {/* Donji deo sa crtkanom linijom i polukružnim "izrezima" */}
        <View style={styles.bottomCutoutContainer}>
          <View style={styles.halfCircleLeft} />
          <View style={styles.dashedLine} />
          <View style={styles.halfCircleRight} />
        </View>

        {/* Bar kod i tekst ispod */}
        <View style={styles.barcodeContainer}>
          <Image 
            // Ako budeš imao bar kod sliku, možeš ovde da je staviš
            // source={require('../assets/barcode.png')} 
            style={styles.barcode} 
            resizeMode="contain"
          />
          <Text style={styles.barcodeText}>Skeniraj bar kod na ulazu</Text>
        </View>
      </View>
  );
}

const circleDiameter = 40;

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    width: screenWidth * 0.75,  
    paddingBottom: 20,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 6,
    borderWidth: 1,
    borderColor: '#000',
  },
  image: {
    width: '100%',
    height: 220,  
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
  },
  title: {
    marginTop: 12,
    fontWeight: 'bold',
    fontSize: 20,
    textAlign: 'center',
  },
  location: {
    textAlign: 'center',
    fontSize: 14,
    color: '#555',
    marginVertical: 6,
  },
   row: {
    flexDirection: 'row',
    marginHorizontal: 20,
    marginVertical: 8,
    justifyContent: 'space-between',
  },
   rightColumn: {
    flex: 1,
    paddingLeft: 45,
  },
  column: {
    flex: 1,
  },
  label: {
    fontSize: 12,
    color: '#555',
  },
  value: {
    fontSize: 16,
    marginTop: 2,
  },

    bottomCutoutContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 20,
    paddingHorizontal: 0,    
    position: 'relative',
    height: circleDiameter,
   
    marginHorizontal: circleDiameter / 2,
  },

  
   halfCircleLeft: {
    width: circleDiameter / 2,
    height: circleDiameter,
    backgroundColor: '#d8b4ff',
    opacity: 0.6,                      
    borderTopRightRadius: circleDiameter / 2,
    borderBottomRightRadius: circleDiameter / 2,
    borderWidth: 1,
    borderColor: '#000',
    position: 'absolute',
    left: -circleDiameter / 2,
    top: 0,
  },

  halfCircleRight: {
    width: circleDiameter / 2,
    height: circleDiameter,
    backgroundColor: '#d8b4ff',
    opacity: 0.6,                     
    borderTopLeftRadius: circleDiameter / 2,
    borderBottomLeftRadius: circleDiameter / 2,
    borderWidth: 1,
    borderColor: '#000',
    position: 'absolute',
    right: -circleDiameter / 2,
    top: 0,
  },

  dashedLine: {
    flex: 1,
    borderStyle: 'dashed',
    borderTopWidth: 2,
    borderColor: '#000',  
    
  },
  barcodeContainer: {
    alignItems: 'center',
    marginTop: 10,
  },
  barcode: {
    width: 250,
    height: 80,
  },
  barcodeText: {
    marginTop: 4,
    fontSize: 12,
    color: '#333',
  },
});
