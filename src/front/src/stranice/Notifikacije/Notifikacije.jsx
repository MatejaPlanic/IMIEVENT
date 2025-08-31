import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import * as signalR from "@microsoft/signalr";
import HederLogovan from "../../komponente/HederLogovan";

import Footer from "../../komponente/Footer";
import "./Notifikacije.css";
import config from "../../config";
import Loader, { CenteredLoader } from "../../komponente/Loader";

const HUB_URL = `${String(config.baseURL).replace(/\/$/, "")}/hubs/notifikacije`;

const getToken = () =>
  localStorage.getItem("token") ||
  localStorage.getItem("jwt_token") ||
  "";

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

const normalizeN = (n) => ({
  id: n.id ?? n.Id ?? n._id ?? String(Math.random()),
  sadrzaj: n.sadrzaj ?? n.Sadrzaj ?? "",
  idPrimaoca: n.idPrimaoca ?? n.IdPrimaoca ?? null,
  idKreatora: n.idKreatora ?? n.IdKreatora ?? null,
  idDogadjaja: n.idDogadjaja ?? n.IdDogadjaja ?? null,
  datum: n.datum ?? n.Datum ?? new Date().toISOString(),
  procitano: n.procitano ?? n.Procitano ?? false,
  tip: n.tip ?? n.Tip ?? null,
  creatorUsername: n.creatorUsername ?? null,
});

const isFollow = (it) => {
  if (it.tip && String(it.tip).toLowerCase() === "follow") return true;
  const txt = (it.sadrzaj || "").toLowerCase();
  return !it.idDogadjaja && it.idKreatora && (txt.includes("pratil") || txt.includes("zaprati"));
};
const isPurchase = (it) => it.tip && String(it.tip).toLowerCase() === "purchase";
const isEvent = (it) => {
  if (it.tip && String(it.tip).toLowerCase() === "event") return true;
  return Boolean(it.idDogadjaja);
};

export default function Notifikacije() {
  const navigate = useNavigate();

  const [items, setItems] = useState([]);
  const [badge, setBadge] = useState(0);
  const [loading, setLoading] = useState(true);
  const [bannerText, setBannerText] = useState("");
  const [bannerVisible, setBannerVisible] = useState(false);

  const userCache = useRef(new Map());
  const followedSetRef = useRef(new Set());
  const connRef = useRef(null);
  const bannerTimer = useRef(null);
  const prevTitleRef = useRef(document.title);
  useEffect(() => {
  return () => {
    document.title = prevTitleRef.current || "App";
  };
}, []);
  const unreadCount = useMemo(
    () => (Number.isFinite(badge) ? badge : items.filter((x) => !x.procitano).length),
    [badge, items]
  );

useEffect(() => {
  document.title =
    unreadCount > 0 ? `(${unreadCount}) Notifikacije` : "Notifikacije";
}, [unreadCount]);

  const fetchUserByIdCached = useCallback(async (id) => {
    if (!id) return null;
    if (userCache.current.has(id)) return userCache.current.get(id);
    try {
      const token = getToken();
      if (!token) return null;
      const res = await fetch(`${config.baseURL}/api/DajKorisnika/po-id/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) return null;
      const obj = await res.json().catch(() => null);
      const username = obj?.username ?? obj?.Username ?? null;
      if (username) {
        userCache.current.set(id, username);
        return username;
      }
      return null;
    } catch {
      return null;
    }
  }, []);

  const formatMessage = useCallback((it) => {
    if (isFollow(it)) {
      const uname = it.creatorUsername;
      if (uname) return `Korisnik @${uname} vas je zapratio`;
      return "Korisnik @… vas je zapratio";
    }
    return it.sadrzaj || "Nova notifikacija";
  }, []);

  const showBanner = useCallback((text) => {
    if (bannerTimer.current) {
      clearTimeout(bannerTimer.current);
      bannerTimer.current = null;
    }
    setBannerText(text);
    setBannerVisible(true);
    bannerTimer.current = setTimeout(() => setBannerVisible(false), 2600);
  }, []);

  const hideBanner = useCallback(() => {
    if (bannerTimer.current) {
      clearTimeout(bannerTimer.current);
      bannerTimer.current = null;
    }
    setBannerVisible(false);
  }, []);

  const fetchFollowed = useCallback(async () => {
    try {
      const token = getToken();
      if (!token) {
        followedSetRef.current = new Set();
        return;
      }
      const res = await fetch(`${config.baseURL}/api/PracenjeKorisnikaKontroler/ListaZapracenih`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const arr = await res.json().catch(() => []);
      const ids = new Set(arr.map((x) => String(x.id ?? x.Id)).filter(Boolean));
      followedSetRef.current = ids;
    } catch {
      followedSetRef.current = new Set();
    }
  }, []);

  const enrichFollowUsernames = useCallback(
    async (list) => {
      const needIds = [...new Set(list.filter(isFollow).map((x) => x.idKreatora).filter(Boolean))];
      if (needIds.length === 0) return list;
      await Promise.all(needIds.map((id) => fetchUserByIdCached(id)));
      return list.map((it) =>
        isFollow(it) && !it.creatorUsername
          ? { ...it, creatorUsername: userCache.current.get(it.idKreatora) || it.creatorUsername || null }
          : it
      );
    },
    [fetchUserByIdCached]
  );

  const fetchAll = useCallback(async () => {
    try {
      setLoading(true);
      const token = getToken();
      if (!token) {
        setItems([]);
        setBadge(0);
        setLoading(false);
        return;
      }
      const res = await fetch(`${config.baseURL}/api/Notifikacija/moje`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const raw = await res.json().catch(() => []);
      let data = Array.isArray(raw) ? raw.map(normalizeN) : [];
      data = await enrichFollowUsernames(data);
      data.sort((a, b) => new Date(b.datum) - new Date(a.datum));
      setItems(data);
      setBadge(data.filter((x) => !x.procitano).length);
    } catch {
    } finally {
      setLoading(false);
    }
  }, [enrichFollowUsernames]);

  const markAsRead = useCallback(async (id) => {
    try {
      const token = getToken();
      if (!token || !id) return;
      await fetch(
        `${config.baseURL}/api/Notifikacija/procitaj?notifikacijaId=${encodeURIComponent(id)}`,
        { method: "POST", headers: { Authorization: `Bearer ${token}` } }
      );
      setItems((prev) => prev.map((x) => (x.id === id ? { ...x, procitano: true } : x)));
      setBadge((b) => Math.max(0, (Number.isFinite(b) ? b : 0) - 1));
    } catch {}
  }, []);

  const openLinked = useCallback(
    (it) => {
      if (it.idDogadjaja) navigate(`/dogadjaj/${it.idDogadjaja}`);
      else if (it.idKreatora) navigate(`/profilJavni/${it.idKreatora}`);
    },
    [navigate]
  );

  useEffect(() => {
    let active = true;

    const setup = async () => {
      try {
        const token = getToken();
        if (!token) return;

        await fetchFollowed();

        const connection = new signalR.HubConnectionBuilder()
          .withUrl(HUB_URL, { accessTokenFactory: () => token })
          .withAutomaticReconnect()
          .configureLogging(signalR.LogLevel.None)
          .build();

        connection.on("notificationReceived", async (payload) => {
          if (!active) return;

          let n = normalizeN(payload);
          if (isFollow(n) && n.idKreatora) {
            const uname = await fetchUserByIdCached(n.idKreatora);
            if (uname) n = { ...n, creatorUsername: uname };
          }

          setItems((prev) => [n, ...prev]);
          setBadge((b) => (Number.isFinite(b) ? b + (n.procitano ? 0 : 1) : 1));

          if (!isPurchase(n) && isEvent(n) && n.idKreatora && followedSetRef.current.has(String(n.idKreatora))) {
            const evName = (n.sadrzaj || "").split(":").slice(1).join(":").trim();
            const title = evName ? `Novi događaj: ${evName}` : `Novi događaj`;
            setBannerText(title);
            setBannerVisible(true);
            if (bannerTimer.current) clearTimeout(bannerTimer.current);
            bannerTimer.current = setTimeout(() => setBannerVisible(false), 2600);
          }
        });

        connection.on("notificationsBadge", ({ unread }) => {
          if (!active) return;
          if (typeof unread === "number" && unread >= 0) setBadge(unread);
        });

        await connection.start();
        connRef.current = connection;
      } catch {
        // ignore
      }
    };

    setup();
    return () => {
      active = false;
      if (connRef.current) {
        connRef.current.stop();
        connRef.current = null;
      }
      if (bannerTimer.current) clearTimeout(bannerTimer.current);
    };
  }, [fetchFollowed, fetchUserByIdCached]);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const onItemClick = useCallback(
    async (it) => {
      if (!it.procitano) await markAsRead(it.id);
      openLinked(it);
    },
    [markAsRead, openLinked]
  );

  return (
    <>
      <HederLogovan />

      <div className="Noti_kontejner">
        <div className="Noti_glavni_sadrzaj">
          {bannerVisible && (
            <div className="Noti_baner" onClick={hideBanner}>
              <div className="Noti_baner_ikona">
                <i className="ri-calendar-event-line" />
              </div>
              <div className="Noti_baner_tekst">{bannerText}</div>
            </div>
          )}

          <div className="Noti_naslov_red">
            <h1 className="Noti_naslov">Vaše notifikacije</h1>
            <div className="Noti_oznaka_cip" title="Nepročitane">
              <i className="ri-mail-unread-line" />
              <span>Neprocitane notifikacija: {unreadCount}</span>
            </div>
          </div>

          <div className="Noti_lista">
            {loading ? (
              <div className="Noti_učitavanje_omotač">
                <CenteredLoader text="Učitavanje notifikacija…" minHeight={160} />
              </div>
            ) : items.length === 0 ? (
              <div className="Noti_prazan_omotač">
                <div className="Noti_prazna_ikona">📭</div>
                <p className="Noti_prazan_tekst">Nema notifikacija</p>
              </div>
            ) : (
              items.map((n) => {
                const isUnread = !n.procitano;
                const poruka = formatMessage(n);
                return (
                  <div
                    key={n.id}
                    className={`Noti_kartica ${isUnread ? "Noti_nova" : ""}`}
                    onClick={() => onItemClick(n)}
                    onDoubleClick={() => openLinked(n)}
                  >
                    <div className="Noti_kartica_zaglavlje">
                      <p className="Noti_poruka">{poruka}</p>
                      {isUnread && <span className="Noti_oznaka_novo">Novo</span>}
                    </div>
                    <p className="Noti_datum">{formatDateTime(n.datum)}</p>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      <Footer />
    </>
  );
}
