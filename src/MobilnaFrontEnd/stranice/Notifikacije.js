// screens/Notifikacije.js
import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  SafeAreaView,
  View,
  Text,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  StyleSheet,
  ActivityIndicator,
  Animated,
  Easing,
  Pressable,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import * as SignalR from "@microsoft/signalr";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { API_URL } from "../config";

const HUB_URL = `${String(API_URL).replace(/\/$/, "")}/hubs/notifikacije`;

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

// Normalizacija iz backenda
const normalizeN = (n) => ({
  id: n.id ?? n.Id ?? n._id ?? String(Math.random()),
  sadrzaj: n.sadrzaj ?? n.Sadrzaj ?? "",
  idPrimaoca: n.idPrimaoca ?? n.IdPrimaoca ?? null,
  idKreatora: n.idKreatora ?? n.IdKreatora ?? null,
  idDogadjaja: n.idDogadjaja ?? n.IdDogadjaja ?? null,
  datum: n.datum ?? n.Datum ?? new Date().toISOString(),
  procitano: n.procitano ?? n.Procitano ?? false,
  tip: n.tip ?? n.Tip ?? null,            // "event" | "follow" (ako backend šalje)
  creatorUsername: n.creatorUsername ?? null,
});

// Detekcije
const isFollow = (it) => {
  if (it.tip && String(it.tip).toLowerCase() === "follow") return true;
  const txt = (it.sadrzaj || "").toLowerCase();
  return !it.idDogadjaja && it.idKreatora && (txt.includes("pratil") || txt.includes("zaprati"));
};
const isEvent = (it) => {
  if (it.tip && String(it.tip).toLowerCase() === "event") return true;
  return Boolean(it.idDogadjaja); // fallback
};

// --- Mini keš za username po id-u
async function fetchUserByIdCached(id, cache) {
  if (!id) return null;
  if (cache.current.has(id)) return cache.current.get(id);

  try {
    const token = await AsyncStorage.getItem("jwt_token");
    if (!token) return null;

    const res = await fetch(`${API_URL}/api/DajKorisnika/po-id/${id}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) return null;

    const txt = await res.text();
    let obj = null;
    try { obj = JSON.parse(txt); } catch { return null; }
    const username = obj?.username ?? obj?.Username ?? null;

    if (username) {
      cache.current.set(id, username);
      return username;
    }
    return null;
  } catch {
    return null;
  }
}

const formatMessage = (it) => {
  if (isFollow(it)) {
    const uname = it.creatorUsername;
    if (uname) return `Korisnik @${uname} vas je zapratio`;
    return "Korisnik @… vas je zapratio";
  }
  return it.sadrzaj || "Nova notifikacija";
};

// ------- Toast Banner (slide-in/out) -------
function useToastBanner() {
  const [visible, setVisible] = useState(false);
  const [text, setText] = useState("");
  const translate = useRef(new Animated.Value(-80)).current; // iznad headera
  const opacity = useRef(new Animated.Value(0)).current;
  const onPressRef = useRef(() => {});
  const timerRef = useRef(null);

  const hide = useCallback(() => {
    Animated.parallel([
      Animated.timing(opacity, { toValue: 0, duration: 180, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
      Animated.timing(translate, { toValue: -80, duration: 220, easing: Easing.in(Easing.cubic), useNativeDriver: true }),
    ]).start(() => setVisible(false));
  }, [opacity, translate]);

  const show = useCallback((t, onPress) => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setText(t);
    onPressRef.current = typeof onPress === "function" ? onPress : () => {};
    setVisible(true);
    translate.setValue(-80);
    opacity.setValue(0);

    Animated.parallel([
      Animated.timing(opacity, { toValue: 1, duration: 180, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
      Animated.timing(translate, { toValue: 0, duration: 220, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
    ]).start(() => {
      timerRef.current = setTimeout(hide, 2600);
    });
  }, [opacity, translate, hide]);

  useEffect(() => () => {
    if (timerRef.current) clearTimeout(timerRef.current);
  }, []);

  const Banner = visible ? (
    <Animated.View style={[styles.banner, { transform: [{ translateY: translate }], opacity }]}>
      <Pressable onPress={() => { hide(); onPressRef.current(); }} style={{ flexDirection: "row", alignItems: "center" }}>
        <View style={styles.bannerIcon}>
          <Ionicons name="calendar" size={18} color="#fff" />
        </View>
        <Text style={styles.bannerText} numberOfLines={2}>{text}</Text>
      </Pressable>
    </Animated.View>
  ) : null;

  return { show, hide, Banner };
}

export default function Notifikacije() {
  const nav = useNavigation();

  // lista & badge
  const [items, setItems] = useState([]);
  const [badge, setBadge] = useState(0);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // caches & refs
  const connRef = useRef(null);
  const userCache = useRef(new Map());     // id -> username
  const followedSetRef = useRef(new Set()); // skup id-eva koje pratim

  const { show: showBanner, Banner } = useToastBanner();

  const unreadCount = badge ?? items.filter((x) => !x.procitano).length;

  // ---- Učitaj listu zapraćenih (samo id-eve)
  const fetchFollowed = useCallback(async () => {
    try {
      const token = await AsyncStorage.getItem("jwt_token");
      if (!token) { followedSetRef.current = new Set(); return; }
      const res = await fetch(`${API_URL}/api/PracenjeKorisnikaKontroler/ListaZapracenih`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const arr = await res.json().catch(() => []);
      // endpoint vraća [{id, username}, ...]
      const ids = new Set(arr.map(x => String(x.id ?? x.Id)).filter(Boolean));
      followedSetRef.current = ids;
    } catch {
      followedSetRef.current = new Set();
    }
  }, []);

  // ---- Obogaćivanje follow poruka username-om
  const enrichFollowUsernames = useCallback(async (list) => {
    const needIds = [
      ...new Set(
        list.filter(isFollow).map((x) => x.idKreatora).filter(Boolean)
      ),
    ];
    if (needIds.length === 0) return list;
    await Promise.all(needIds.map((id) => fetchUserByIdCached(id, userCache)));
    return list.map((it) =>
      isFollow(it) && !it.creatorUsername
        ? { ...it, creatorUsername: userCache.current.get(it.idKreatora) || it.creatorUsername || null }
        : it
    );
  }, []);

  // ---- REST: učitaj sve moje notifikacije
  const fetchAll = useCallback(async () => {
    try {
      setRefreshing(true);
      const token = await AsyncStorage.getItem("jwt_token");
      if (!token) {
        setItems([]);
        setBadge(0);
        setRefreshing(false);
        setLoading(false);
        return;
      }
      const res = await fetch(`${API_URL}/api/NotifikacijaKontroler/moje`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const raw = await res.json().catch(() => []);
      let data = Array.isArray(raw) ? raw.map(normalizeN) : [];

      data = await enrichFollowUsernames(data);
      data.sort((a, b) => new Date(b.datum) - new Date(a.datum));

      setItems(data);
      setBadge(data.filter((x) => !x.procitano).length);
    } catch {
      // opcionalno: toast/log
    } finally {
      setRefreshing(false);
      setLoading(false);
    }
  }, [enrichFollowUsernames]);

  // ---- Mark as read (REST)
  const markAsRead = useCallback(async (id) => {
    try {
      const token = await AsyncStorage.getItem("jwt_token");
      if (!token || !id) return;

      await fetch(
        `${API_URL}/api/NotifikacijaKontroler/procitaj?notifikacijaId=${encodeURIComponent(id)}`,
        { method: "POST", headers: { Authorization: `Bearer ${token}` } }
      );

      setItems((prev) => prev.map((x) => (x.id === id ? { ...x, procitano: true } : x)));
      setBadge((b) => Math.max(0, (Number.isFinite(b) ? b : 0) - 1));
    } catch {}
  }, []);

  // ---- Navigacija
  const openLinked = useCallback((it) => {
    if (it.idDogadjaja) {
      nav.navigate("StranicaDogadjaj", { id: it.idDogadjaja });
    } else if (it.idKreatora) {
      nav.navigate("ProfilJavni", { id: String(it.idKreatora) });
    }
  }, [nav]);

  // ---- SignalR konekcija + realtime
  useEffect(() => {
    let isActive = true;
    const setup = async () => {
      try {
        const token = await AsyncStorage.getItem("jwt_token");
        if (!token) return;

        // učitaj zapraćene pre konekcije (da banner filtrira odmah)
        await fetchFollowed();

        const connection = new SignalR.HubConnectionBuilder()
          .withUrl(HUB_URL, { accessTokenFactory: () => token })
          .withAutomaticReconnect()
          .configureLogging(SignalR.LogLevel.None)
          .build();

        connection.on("notificationReceived", async (payload) => {
          if (!isActive) return;

          let n = normalizeN(payload);

          // enrich za follow
          if (isFollow(n) && n.idKreatora) {
            const uname = await fetchUserByIdCached(n.idKreatora, userCache);
            if (uname) n = { ...n, creatorUsername: uname };
          }

          // ADD u listu
          setItems((prev) => [n, ...prev]);
          setBadge((b) => (Number.isFinite(b) ? b + (n.procitano ? 0 : 1) : 1));

          // SHOW BANNER SAMO AKO JE EVENT + kreator je u zapraćenim
          if (isEvent(n) && n.idKreatora && followedSetRef.current.has(String(n.idKreatora))) {
            // pokušaj izvući ime događaja iz sadrzaja "Novi događaj: {Naziv}"
            const evName = (n.sadrzaj || "").split(":").slice(1).join(":").trim();
            const title = evName ? `Novi događaj: ${evName}` : `Novi događaj`;
            showBanner(title, () => openLinked(n));
          }
        });

        connection.on("notificationsBadge", ({ unread }) => {
          if (!isActive) return;
          if (typeof unread === "number" && unread >= 0) setBadge(unread);
        });

        await connection.start();
        connRef.current = connection;
      } catch {
        // opcionalno: retry/backoff
      }
    };

    setup();
    return () => {
      isActive = false;
      if (connRef.current) {
        connRef.current.stop();
        connRef.current = null;
      }
    };
  }, [fetchFollowed, openLinked, showBanner]);

  // Init load
  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const onRefresh = useCallback(() => {
    // osveži i zapraćene i listu
    (async () => {
      await fetchFollowed();
      await fetchAll();
    })();
  }, [fetchAll, fetchFollowed]);

  const onItemPress = useCallback(async (item) => {
    if (!item.procitano) await markAsRead(item.id);
    openLinked(item);
  }, [markAsRead, openLinked]);

  const renderItem = ({ item }) => {
    const isUnread = !item.procitano;
    const text = formatMessage(item);
    const iconName = isFollow(item) ? "person-add" : (isUnread ? "notifications" : "notifications-outline");

    return (
      <TouchableOpacity
        activeOpacity={0.9}
        onPress={() => onItemPress(item)}
        onLongPress={() => openLinked(item)}
        style={[styles.card, isUnread && styles.cardUnread]}
      >
        <View style={styles.iconWrap}>
          <View style={[styles.iconBadge, isUnread ? styles.iconUnread : styles.iconRead]}>
            <Ionicons name={iconName} size={18} color={isUnread ? "#fff" : "#4A628A"} />
          </View>
        </View>

        <View style={styles.content}>
          <Text style={styles.text} numberOfLines={3}>{text}</Text>
          <Text style={styles.time}>{formatDateTime(item.datum)}</Text>
        </View>

        {(item.idDogadjaja || item.idKreatora) ? (
          <View style={styles.chevWrap}>
            <Ionicons name="chevron-forward" size={20} color="#7BA7D7" />
          </View>
        ) : null}
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.safe}>
      {/* Top banner for event notifications */}
      {Banner}

      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Notifikacije</Text>
        <View style={styles.badgeWrap}>
          <Ionicons name="mail-unread-outline" size={18} color="#486BA2" />
          <Text style={styles.badgeTxt}>{unreadCount}</Text>
        </View>
      </View>

      {loading ? (
        <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
          <ActivityIndicator size="large" color="#4A628A" />
        </View>
      ) : (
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
      )}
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

  // Cards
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

  // Toast banner
  banner: {
    position: "absolute",
    top: 0,
    left: 12,
    right: 12,
    zIndex: 20,
    backgroundColor: "#324771",
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginTop: 8,
    flexDirection: "row",
    alignItems: "center",
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
  bannerIcon: {
    width: 28,
    height: 28,
    borderRadius: 7,
    backgroundColor: "#4A628A",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
  },
  bannerText: { color: "#fff", fontWeight: "800", fontSize: 14, flex: 1 },
});
