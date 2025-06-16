import { TouchableOpacity, Text, StyleSheet } from 'react-native';

function Dugme({ tekst, onPress }) {
  return (
    <TouchableOpacity style={styles.dugme} onPress={onPress}>
      <Text style={styles.tekst}>{tekst}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  dugme: {
    backgroundColor: '#1E90FF',
    borderRadius: 8,
    alignItems: 'center',
    marginVertical: 8,
  },
  tekst: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default Dugme;