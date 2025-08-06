import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, Dimensions, Platform } from 'react-native';
import KarticaPocetna from '../komponente/KarticaPocetna';
import { Ionicons } from '@expo/vector-icons';

const { width } = Dimensions.get('window');
const CARD_WIDTH = 260;
const SR_MESECI = [
  'Januar', 'Februar', 'Mart', 'April', 'Maj', 'Jun',
  'Jul', 'Avgust', 'Septembar', 'Oktobar', 'Novembar', 'Decembar'
];
const API_URL = 'http://192.168.1.3:5167';

function formatDatumLat(dt) {
  if (!dt) return '';
  const d = typeof dt === 'string' ? new Date(dt + "T00:00:00") : dt;
  return `${d.getDate()}. ${SR_MESECI[d.getMonth()]} ${d.getFullYear()}.`;
}
function formatMonthTitle(date) {
  return `${SR_MESECI[date.getMonth()]} ${date.getFullYear()}`;
}
function addMonths(date, count) {
  return new Date(date.getFullYear(), date.getMonth() + count, 1);
}
function generateCalendarDays(date) {
  let start = new Date(date.getFullYear(), date.getMonth(), 1);
  let dayOfWeek = start.getDay();
  if (dayOfWeek === 0) dayOfWeek = 7;
  start.setDate(start.getDate() - (dayOfWeek - 1));
  let days = [];
  for (let i = 0; i < 42; i++) {
    let d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
    days.push(d);
  }
  return days;
}
function isSameMonth(a, b) {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth();
}
function isToday(date) {
  let now = new Date();
  return (
    now.getDate() === date.getDate() &&
    now.getMonth() === date.getMonth() &&
    now.getFullYear() === date.getFullYear()
  );
}
function formatDayStr(d) {
  const month = `${d.getMonth() + 1}`.padStart(2, "0");
  const day = `${d.getDate()}`.padStart(2, "0");
  return `${d.getFullYear()}-${month}-${day}`;
}
function getMinimalPrice(dogadjaj) {
  let cene = [];
  if (dogadjaj.karte && typeof dogadjaj.karte === 'object') {
    const karteArr = Array.isArray(dogadjaj.karte)
      ? dogadjaj.karte
      : Object.values(dogadjaj.karte);
    cene = karteArr
      .map(k => {
        if (!k || isNaN(parseInt(k.cena))) return null;
        return parseInt(k.cena);
      })
      .filter(x => x !== null && !isNaN(x));
  } else if (dogadjaj.karta && dogadjaj.karta.cena) {
    cene = [parseInt(dogadjaj.karta.cena) || 0];
  }
  if (cene.length === 0) return 'Besplatno';
  let min = Math.min(...cene.filter(c => !isNaN(c)));
  return min > 0 ? `${min} RSD` : 'Besplatno';
}

export default function KalendarMobilni({ navigation }) {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [dogadjajiPoDanu, setDogadjajiPoDanu] = useState({});
  const [sviDogadjaji, setSviDogadjaji] = useState({});
  const [izabraniDan, setIzabraniDan] = useState(null);

  useEffect(() => {
    const godina = currentMonth.getFullYear();
    const mesec = currentMonth.getMonth() + 1;
    fetch(`${API_URL}/api/DodajDatume/Mesec`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ godina, mesec }),
    })
      .then(res => res.json())
      .then(data => {
        const mapaBroja = {};
        const mapaSvih = {};
        for (const d of data) {
          mapaBroja[d.datum] = d.dogadjaji.length;
          mapaSvih[d.datum] = d.dogadjaji;
        }
        setDogadjajiPoDanu(mapaBroja);
        setSviDogadjaji(mapaSvih);
        setIzabraniDan(null);
      })
      .catch(() => {
        setDogadjajiPoDanu({});
        setSviDogadjaji({});
        setIzabraniDan(null);
      });
  }, [currentMonth]);

  const calendarDays = generateCalendarDays(currentMonth);

  return (
    <View style={{ flex: 1, backgroundColor: '#F8FAFF', paddingTop: Platform.OS === 'ios' ? 55 : 22 }}>
      <View style={styles.headerRow}>
        <TouchableOpacity onPress={() => setCurrentMonth(addMonths(currentMonth, -1))} style={styles.headerBtnIcon}>
          <Ionicons name="chevron-back" size={27} color="#4A628A" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{formatMonthTitle(currentMonth)}</Text>
        <TouchableOpacity onPress={() => setCurrentMonth(addMonths(currentMonth, 1))} style={styles.headerBtnIcon}>
          <Ionicons name="chevron-forward" size={27} color="#4A628A" />
        </TouchableOpacity>
      </View>
      <View style={styles.dayNamesRow}>
        {["Ned", "Pon", "Uto", "Sre", "Čet", "Pet", "Sub"].map((dan, idx) => (
          <Text key={dan} style={styles.dayName}>{dan}</Text>
        ))}
      </View>
      <View style={styles.grid}>
        {calendarDays.map((d, idx) => {
          const danStr = formatDayStr(d);
          const brojDogadjaja = dogadjajiPoDanu[danStr] || 0;
          const aktivan = isSameMonth(d, currentMonth);
          const today = isToday(d);
          const selected = izabraniDan === danStr;
          return (
            <TouchableOpacity
              key={idx}
              onPress={() => {
                if (brojDogadjaja > 0 && aktivan) setIzabraniDan(danStr);
                else setIzabraniDan(null);
              }}
              style={[
                styles.dayCell,
                !aktivan && styles.dayCellDisabled,
                today && styles.todayCell,
                selected && styles.selectedCell
              ]}
              activeOpacity={brojDogadjaja > 0 && aktivan ? 0.7 : 1}
            >
              <Text style={[
                styles.dayText,
                !aktivan && { color: "#B7BDD8" },
                today && { color: "#245CA0", fontWeight: 'bold' },
                selected && { color: "#fff", fontWeight: 'bold' }
              ]}>
                {d.getDate()}
              </Text>
              {brojDogadjaja > 0 && aktivan && (
                <View style={[styles.dot, selected ? { backgroundColor: '#fff' } : {}]} />
              )}
            </TouchableOpacity>
          );
        })}
      </View>

      {izabraniDan && (
        <View style={{ width: '100%', marginBottom: 16, marginTop: 5, flex: 1 }}>
          <Text style={styles.sectionTitleCenter}>
            Događaji za {formatDatumLat(izabraniDan)}
          </Text>
          {sviDogadjaji[izabraniDan] && sviDogadjaji[izabraniDan].length > 0 ? (
            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{
                alignItems: 'center',
                paddingBottom: 18,
                paddingTop: 4,
              }}
              style={{ flexGrow: 1, width: '100%' }}
            >
              {sviDogadjaji[izabraniDan].map((dogadjaj, idx) => {
                const base64Image =
                  dogadjaj.slika
                    ? { uri: `data:image/jpeg;base64,${dogadjaj.slika}` }
                    : require('../assets/default.jpg');
                const price = getMinimalPrice(dogadjaj);
                const dateRange = formatDatumLat(izabraniDan);
                return (
                  <View
                    key={dogadjaj.id || idx}
                    style={{
                      width: CARD_WIDTH,
                      marginBottom: 15,
                      alignItems: 'center',
                      alignSelf: 'center'
                    }}
                  >
                    <KarticaPocetna
                      backgroundImage={base64Image}
                      title={dogadjaj.naziv || dogadjaj.title || 'Dogadjaj'}
                      location={dogadjaj.lokacija || dogadjaj.location || ''}
                      dateRange={dateRange}
                      price={price}
                      onPress={() => {
                        navigation.navigate('Dogadjaj', { id: dogadjaj.id });
                      }}
                    />
                  </View>
                );
              })}
            </ScrollView>
          ) : (
            <Text style={{ color: "#666", marginTop: 16, fontSize: 16, textAlign: 'center' }}>
              Nema događaja za taj dan.
            </Text>
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 7,
    paddingHorizontal: 14,
    paddingTop: 8,
    backgroundColor: "#F8FAFF"
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#4A628A'
  },
  headerBtnIcon: {
    padding: 5,
    borderRadius: 13
  },
  dayNamesRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginHorizontal: 10,
    marginBottom: 4
  },
  dayName: {
    width: (width - 28) / 7,
    textAlign: 'center',
    color: '#9EA7C5',
    fontSize: 16,
    fontWeight: 'bold'
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: 10,
    marginBottom: 4,
  },
  dayCell: {
    width: (width - 28) / 7,
    height: 45,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 9,
    marginVertical: 1,
    backgroundColor: "#fff"
  },
  dayCellDisabled: {
    backgroundColor: "#F1F3F8"
  },
  todayCell: {
    borderWidth: 2,
    borderColor: "#4A628A",
    backgroundColor: "#e7f2ff"
  },
  selectedCell: {
    backgroundColor: "#4A628A"
  },
  dayText: {
    fontSize: 18,
    fontWeight: '500',
    color: '#324060',
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: "#4A628A",
    marginTop: 4,
  },
  sectionTitleCenter: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#4A628A',
    marginBottom: 8,
    textAlign: 'center',
  },
});
