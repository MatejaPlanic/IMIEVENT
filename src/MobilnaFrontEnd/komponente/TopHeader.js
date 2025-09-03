// komponente/TopHeader.js
import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const DEFAULT_COLORS = {
  bg: '#F8FAFF',
  primary: '#4A628A',
  border: '#E3E7F0',
};

export default function TopHeader({
  title = '',
  onBack = () => {},
  right = null,              // npr. <View style={{width:38}} />
  colors = DEFAULT_COLORS,   // po želji možeš override-ovati boje
  showBorder = true,
}) {
  return (
    <View style={[
      styles.topHeader,
      { backgroundColor: colors.bg, borderBottomColor: colors.border },
      !showBorder && { borderBottomWidth: 0 }
    ]}>
      <TouchableOpacity
        style={styles.backBtn}
        onPress={onBack}
        activeOpacity={0.9}
        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
      >
        <Ionicons name="chevron-back" size={24} color={colors.primary} />
      </TouchableOpacity>

      <Text style={[styles.topTitle, { color: colors.primary }]} numberOfLines={1}>
        {title}
      </Text>

      {/* desni slot (ikonica, prazan view, itd.) */}
      {right ? right : <View style={{ width: 38 }} />}
    </View>
  );
}

const styles = StyleSheet.create({
  topHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: Platform.select({ ios: 8, android: 8 }),
    paddingBottom: 6,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
  },
  backBtn: {
    backgroundColor: '#EDF1FB',
    borderRadius: 100,
    padding: 7,
    alignItems: 'center',
    justifyContent: 'center',
    width: 38,
    height: 38,
  },
  topTitle: {
    flex: 1,
    textAlign: 'center',
    marginHorizontal: 8,
    fontSize: 20,
    fontWeight: '900',
  },
});
