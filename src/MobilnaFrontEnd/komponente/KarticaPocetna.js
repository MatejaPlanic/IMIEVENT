import { View, Text, ImageBackground, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { TouchableOpacity } from 'react-native';

const Kartica = ({ 
  id,
  backgroundImage, 
  title, 
  location, 
  dateRange, 
  price,
  onPress
}) => {
  return (
    <TouchableOpacity onPress={onPress}>
      <ImageBackground
        source={backgroundImage}
        style={styles.imageBackground}
        imageStyle={{ borderRadius: 16 }}
      >
        <View style={styles.overlay}>
          <Text style={styles.title}>{title}</Text>
          <View style={styles.infoRow}>
            <Ionicons name="location-sharp" size={16} color="#fff" />
            <Text style={styles.infoText}>{location}</Text>
          </View>
          <View style={styles.infoRow}>
            <Ionicons name="calendar" size={16} color="#fff" />
            <Text style={styles.infoText}>{dateRange}</Text>
          </View>
          <Text style={styles.priceLabel}>Već od</Text>
          <Text style={styles.price}>{price} rsd</Text>
        </View>
      </ImageBackground>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  imageBackground: {
    height: 200,
    justifyContent: 'flex-end',
    margin: 16,
    borderRadius: 16,
    overflow: 'hidden',
    width: 350,
  },
  overlay: {
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    padding: 16,
    borderBottomLeftRadius: 16,
    borderBottomRightRadius: 16
  },
  title: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold'
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4
  },
  infoText: {
    color: '#fff',
    marginLeft: 6
  },
  priceLabel: {
    marginTop: 10,
    color: '#bbb'
  },
  price: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold'
  }
});

export default Kartica;
