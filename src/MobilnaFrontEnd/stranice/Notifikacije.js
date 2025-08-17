// screens/Notifikacije.js
import React, { useCallback, useState } from "react";
import {
  SafeAreaView,
  View,
  Text,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  StyleSheet,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";

const formatDateTime = (iso) => {
  try {
    if (!iso) return "";
    const d = new Date(iso);
    if (isNaN(d)) return String(iso);
    return d.toLocaleString("sr-RS", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return String(iso);
  }
};

export default function Notifikacije() {
  const nav = useNavigation();

  // 🔒 Jedna hardkodovana notifikacija
  const [items, setItems] = useState([
    {
      id: "demo-1",
      sadrzaj: 'Dogadjaj Arsenal Fest je kreiran',
      idDogadjaja: "64f1abcd1234", // stavi pravi ID ako želiš navigaciju
      datum: new Date().toISOString(),
      procitano: false,
    },
  ]);
  const [refreshing, setRefreshing] = useState(false);

  const unreadCount = items.filter((x) => !x.procitano).length;

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    // Pošto je hardkodirano, samo simuliramo refresh
    setTimeout(() => setRefreshing(false), 700);
  }, []);

  const markAsRead = useCallback((id) => {
    setItems((prev) => prev.map((x) => (x.id === id ? { ...x, procitano: true } : x)));
  }, []);

  const openRelatedEvent = useCallback(
    (idDogadjaja) => {
      if (idDogadjaja) {
        nav.navigate("StranicaDogadjaj", { id: idDogadjaja });
      }
    },
    [nav]
  );

  const renderItem = ({ item }) => {
    const isUnread = !item.procitano;
    return (
      <TouchableOpacity
        activeOpacity={0.9}
        onPress={() => (isUnread ? markAsRead(item.id) : openRelatedEvent(item.idDogadjaja))}
        onLongPress={() => openRelatedEvent(item.idDogadjaja)}
        style={[styles.card, isUnread && styles.cardUnread]}
      >
        <View style={styles.iconWrap}>
          <View style={[styles.iconBadge, isUnread ? styles.iconUnread : styles.iconRead]}>
            <Ionicons
              name={isUnread ? "notifications" : "notifications-outline"}
              size={18}
              color={isUnread ? "#fff" : "#4A628A"}
            />
          </View>
        </View>

        <View style={styles.content}>
          <Text style={styles.text} numberOfLines={3}>
            {item.sadrzaj || "Nova notifikacija"}
          </Text>
          <Text style={styles.time}>{formatDateTime(item.datum)}</Text>
        </View>

        {item.idDogadjaja ? (
          <View style={styles.chevWrap}>
            <Ionicons name="chevron-forward" size={20} color="#7BA7D7" />
          </View>
        ) : null}
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.safe}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Notifikacije</Text>
        <View style={styles.badgeWrap}>
          <Ionicons name="mail-unread-outline" size={18} color="#486BA2" />
          <Text style={styles.badgeTxt}>{unreadCount}</Text>
        </View>
      </View>

      <FlatList
        data={items}
        keyExtractor={(it) => String(it.id)}
        renderItem={renderItem}
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 20 }}
        ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="#4A628A"
            colors={["#4A628A"]}
          />
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="calendar-outline" size={28} color="#7BA7D7" />
            <Text style={styles.emptyTxt}>Nema notifikacija</Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#F8FAFF" },

  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 6,
  },
  title: { fontSize: 22, fontWeight: "800", color: "#22324D" },
  badgeWrap: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#E9F0FF",
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 4,
    gap: 6,
  },
  badgeTxt: { color: "#486BA2", fontWeight: "800" },

  card: {
    backgroundColor: "#fff",
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: "#e7ecf6",
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
  },
  cardUnread: {
    borderColor: "#d7e1ff",
    backgroundColor: "#F5F8FF",
  },

  iconWrap: { paddingTop: 2 },
  iconBadge: {
    width: 30,
    height: 30,
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
  },
  iconUnread: { backgroundColor: "#4A628A" },
  iconRead: { backgroundColor: "#eaf0ff" },

  content: { flex: 1, minWidth: 0 },
  text: { color: "#2b3654", fontSize: 15, lineHeight: 20, fontWeight: "600" },
  time: { marginTop: 6, color: "#6b7aa7", fontSize: 12, fontWeight: "600" },

  chevWrap: { alignSelf: "center" },

  empty: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 40,
    gap: 10,
  },
  emptyTxt: { color: "#6b7aa7", fontSize: 14, fontWeight: "700" },
});
