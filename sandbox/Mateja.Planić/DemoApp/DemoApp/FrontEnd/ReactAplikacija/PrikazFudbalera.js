import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View } from 'react-native';
import ListaFudbalera from './ListaFudbalera';



function PrikazFudbalera({ fudbaleri }) {
  return (
    <View style={styles.container}>
      <Text style={styles.naslov}>Spisak fudbalera: </Text>
      <ListaFudbalera fudbaleri={fudbaleri}></ListaFudbalera>
    </View>
  );
}

const styles = StyleSheet.create({
 container: {
    flexDirection: 'column',
    backgroundColor: '#213547',
    alignItems: 'center',
    width: 300, 
    height: 700,
    marginTop: 100,
    padding: 10,
  },
  naslov: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  }
});

export default PrikazFudbalera;