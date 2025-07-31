import { View, Text, ImageBackground, StyleSheet } from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { TouchableOpacity } from 'react-native';

const KarticaPocetna = ({ 
  backgroundImage, 
  title, 
  location, 
  dateRange, 
  price,
  onPress
}) => {
  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.87} style={styles.touchable}>
      <ImageBackground
        source={backgroundImage}
        style={styles.imageBackground}
        imageStyle={{ borderRadius: 18 }}
      >
        <View style={styles.overlay}>
          <View style={{flexDirection: 'row', alignItems: 'center', marginBottom: 6}}>
            <MaterialCommunityIcons name="ticket-confirmation-outline" size={21} color="#fff" />
            <Text style={styles.title} numberOfLines={1}>{title}</Text>
          </View>
          <View style={styles.infoRow}>
            <Ionicons name="location-sharp" size={16} color="#fff" />
            <Text style={styles.infoText}>{location}</Text>
          </View>
          <View style={styles.infoRow}>
            <Ionicons name="calendar" size={16} color="#fff" />
            <Text style={styles.infoText}>{dateRange}</Text>
          </View>
          <View style={styles.priceContainer}>
            <Text style={styles.priceLabel}>Već od</Text>
            <Text style={styles.price}>{price}</Text>
          </View>
        </View>
      </ImageBackground>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  touchable: { marginRight: 18, width: 270 },
  imageBackground: {
    height: 185,
    justifyContent: 'flex-end',
    borderRadius: 18,
    overflow: 'hidden',
    width: '100%',
    backgroundColor: '#DDD'
  },
  overlay: {
    backgroundColor: 'rgba(32,40,54,0.63)',
    padding: 14,
    borderBottomLeftRadius: 18,
    borderBottomRightRadius: 18
  },
  title: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
    marginLeft: 6,
    flex: 1,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
    marginBottom: 2
  },
  infoText: {
    color: '#fff',
    marginLeft: 6,
    fontSize: 15,
    flexShrink: 1,
  },
  priceContainer: {
    marginTop: 10,
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 6,
  },
  priceLabel: {
    color: '#BBB',
    fontSize: 14,
    marginRight: 4,
  },
  price: {
    color: '#FFCF5C',
    fontSize: 20,
    fontWeight: 'bold',
    letterSpacing: 1,
    textShadowColor: 'rgba(0,0,0,0.09)',
    textShadowRadius: 2,
    textShadowOffset: {width: 0, height: 1}
  }
});

export default KarticaPocetna;
