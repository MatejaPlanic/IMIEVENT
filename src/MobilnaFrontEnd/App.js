import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View } from 'react-native';
import Kartica from './komponente/KarticaPocetna';


export default function App() {
  return (
    <View style={styles.container}>
      <Kartica backgroundImage={require('./arsenal.jpg')} 
          title="Arsenal Fest Kragujevac"
          location="Knežev Arsenal"
          dateRange="26–28 Jun"
          price="3000"></Kartica>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
