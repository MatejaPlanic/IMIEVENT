import { StyleSheet, Text, View } from 'react-native';
import React from 'react';
import { SafeAreaView, StatusBar } from 'react-native';
import PocetnaStrana from './stranice/PocetnaStrana';

const App = () => {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#fff' }}>
      <StatusBar barStyle="dark-content" />
      <PocetnaStrana />
    </SafeAreaView>
  );
};

export default App;


