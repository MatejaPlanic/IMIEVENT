// src/stranice/KreirajDogadjaj/MapaDogadjaja.jsx
import React, { useState, useRef, useEffect } from "react";
import {
  MapContainer,
  TileLayer,
  Polygon,
  Circle,
  Polyline,
  Marker,
  Popup,
  useMap,
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import "@geoman-io/leaflet-geoman-free/dist/leaflet-geoman.css";
import "@geoman-io/leaflet-geoman-free";
import { GeoSearchControl, OpenStreetMapProvider } from "leaflet-geosearch";
import "leaflet-geosearch/dist/geosearch.css";
import { useLocation } from "react-router-dom";

const ZONE_COLORS = ["#4A628A", "#FFC15E", "#F55656", "#43aa8b", "#b5179e", "#457b9d"];
const EMOJI_OPTIONS = [
  "📍","🎤","🎧","🎸","🥁","🎪","🎫","🏟️","🚪","🅿️","♿","🚻","🚾","🚮","🚭",
  "🧯","🔥","⚡","🔌","💡","🧊","💧","☕","🍺","🍷","🍹","🍔","🌭","🍕","🍟","🍿","🌯","🥪",
  "🍰","🧁","🍦","🧃","🥤","💳","🏧","🛍️","🛒","🎁","🧢","👕","🧣","🪪","🍼",
  "🧑‍⚕️","🛟","🆘","❓","ℹ️","🧭","🚌","🚕","🚖","🚗","🚧","🔰","⭐","🔑","🛂","🎟️",
];

// Leaflet marker ikone (CDN)
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
});

/* ----------------- LOCAL STORAGE ----------------- */
const DRAFT_KEY = "mapa_dogadjaja_draft";
function saveDraft(data) {
  try { localStorage.setItem(DRAFT_KEY, JSON.stringify(data)); } catch {}
}
function loadDraft() {
  try {
    const s = localStorage.getItem(DRAFT_KEY);
    return s ? JSON.parse(s) : null;
  } catch { return null; }
}

/* ----------------- POMOĆNE ----------------- */
const randZonaBoja = () => ZONE_COLORS[Math.floor(Math.random() * ZONE_COLORS.length)];

function stopDom(e) {
  if (!e) return;
  e.preventDefault?.();
  e.stopPropagation?.();
  if (e.nativeEvent) {
    L.DomEvent.stopPropagation(e.nativeEvent);
    L.DomEvent.preventDefault(e.nativeEvent);
  }
}

// Normalizacija ulazne mape
function normalizeMap(mapa) {
  const val = (obj, keys, def) => {
    for (const k of keys) if (obj && obj[k] != null) return obj[k];
    return def;
  };

  if (!mapa) {
    return {
      centar: [44.8125, 20.4612],
      zoom: 16,
      zones: [],
      pins: [],
      pinTypes: [],
    };
  }

  const rawZones = val(mapa, ["zones", "zone", "Zone", "Zones"], []) || [];
  const rawPins = val(mapa, ["pins", "pinovi", "Pinovi", "Pins"], []) || [];
  const rawTypes = val(mapa, ["pinTypes", "tipovi", "Tipovi"], []) || [];
  const centar = val(mapa, ["centar", "Centar", "initialCenter", "InitialCenter"], [44.8125, 20.4612]);
  const zoom = Number(val(mapa, ["zoom", "Zoom", "initialZoom", "InitialZoom"], 16));

  const zones = rawZones.map((z) => ({
    id: z.id ?? z.Id ?? String(Date.now() + Math.random()),
    opis: z.opis ?? z.Opis ?? "",
    boja: z.boja ?? z.Boja ?? randZonaBoja(),
    tacke: z.tacke ?? z.Tacke ?? [],
    type: z.type ?? z.Type ?? (z.center || z.Center ? "circle" : "polygon"),
    center: z.center ?? z.Center,
    radius: z.radius ?? z.Radius,
  }));

  const pins = rawPins.map((p) => ({
    id: p.id ?? p.Id ?? String(Date.now() + Math.random()),
    opis: p.opis ?? p.Opis ?? "",
    tipId: p.tipId ?? p.TipId ?? "",
    pozicija: p.pozicija ?? p.Pozicija ?? [0, 0],
    zoneId: p.zoneId ?? p.ZoneId ?? "",
  }));

  const pinTypes = rawTypes.map((t) => ({
    id: t.id ?? t.Id ?? String(Date.now() + Math.random()),
    naziv: t.naziv ?? t.Naziv ?? "",
    emoji: t.emoji ?? t.Emoji ?? "📍",
    boja: t.boja ?? t.Boja ?? "#333",
  }));

  return { centar, zoom, zones, pins, pinTypes };
}

// payload ka serveru
function toServerPayload({ zones, pins, pinTypes, centar, zoom }) {
  const Zone = zones.map((z) => {
    if (z.type === "circle") {
      return {
        Id: z.id,
        Opis: z.opis,
        Boja: z.boja,
        Center: z.center,
        Radius: z.radius,
        Tacke: null,
      };
    }
    return {
      Id: z.id,
      Opis: z.opis,
      Boja: z.boja,
      Tacke: z.tacke,
      Center: null,
      Radius: null,
    };
  });

  const Pinovi = pins.map((p) => ({
    Id: p.id,
    Opis: p.opis,
    TipId: p.tipId,
    Pozicija: p.pozicija,
    ZoneId: p.zoneId ?? "",
  }));

  const Tipovi = pinTypes.map((t) => ({
    Id: t.id,
    Naziv: t.naziv,
    Emoji: t.emoji,
    Boja: t.boja,
  }));

  return {
    zones, pins, pinTypes, centar, zoom,
    Zone, Pinovi, Tipovi, Centar: centar, Zoom: zoom,
  };
}

/* ----------------- SEARCH KONTROLA ----------------- */
function SearchControlComponent({ setCurrentCenter, setCurrentZoom }) {
  const map = useMap();
  useEffect(() => {
    const provider = new OpenStreetMapProvider();
    const searchControl = new GeoSearchControl({
      provider,
      style: "bar",
      showMarker: true,
      showPopup: false,
      autoClose: true,
      retainZoomLevel: false,
      animateZoom: true,
      keepResult: false,
      searchLabel: "Pretraži mesto...",
    });
    map.addControl(searchControl);

    if (searchControl._container) {
      L.DomEvent.disableClickPropagation(searchControl._container);
      L.DomEvent.disableScrollPropagation(searchControl._container);
    }

    const onLoc = (e) => {
      setCurrentCenter([e.location.y, e.location.x]);
      setCurrentZoom(map.getZoom());
    };
    map.on("geosearch/showlocation", onLoc);
    return () => {
      map.off("geosearch/showlocation", onLoc);
      map.removeControl(searchControl);
    };
  }, [map, setCurrentCenter, setCurrentZoom]);
  return null;
}

/* ----------------- MODAL ----------------- */
function Modal({ title, children, onClose, onSave, onlyClose }) {
  return (
    <div style={{
      position: "fixed", inset: 0, background: "rgba(60,60,80,0.13)", zIndex: 3000,
      display: "flex", alignItems: "center", justifyContent: "center"
    }}>
      <div style={{
        background: "#fff",
        borderRadius: 22,
        boxShadow: "0 8px 32px #44508438",
        padding: 36,
        minWidth: 370,
        maxWidth: "90vw"
      }}>
        <div style={{ fontWeight: 700, fontSize: 22, marginBottom: 20, color: "#4A628A" }}>
          {title}
        </div>
        {children}
        <div style={{ display: "flex", gap: 15, justifyContent: "flex-end", marginTop: 30 }}>
          <button
            onClick={onClose}
            style={{
              background: "#eee", color: "#222", padding: "11px 27px",
              borderRadius: 10, fontWeight: 600, border: "none", fontSize: 16, cursor: "pointer", minWidth: 110
            }}>
            Zatvori
          </button>
          {!onlyClose && onSave &&
            <button
              onClick={onSave}
              style={{
                background: "#4A628A", color: "#fff", padding: "11px 33px",
                borderRadius: 10, fontWeight: 700, border: "none", fontSize: 16, cursor: "pointer"
              }}>
              Sačuvaj
            </button>
          }
        </div>
      </div>
    </div>
  );
}

function EmojiPickerModal({ onClose, onPick, options = EMOJI_OPTIONS }) {
  return (
    <div style={{
      position: "fixed", inset: 0, background: "rgba(0,0,0,0.2)", zIndex: 4000,
      display: "flex", alignItems: "center", justifyContent: "center"
    }}>
      <div style={{
        background: "#fff", borderRadius: 16, padding: 16, boxShadow: "0 6px 24px rgba(0,0,0,.15)",
        width: 420, maxWidth: "92vw", maxHeight: "80vh", overflow: "auto"
      }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
          <div style={{ fontWeight: 700, color: "#334" }}>Izaberi emoji</div>
          <button onClick={onClose} style={{ border: "none", background: "#eee", borderRadius: 8, padding: "6px 10px", cursor: "pointer" }}>Zatvori</button>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(8, 1fr)", gap: 8 }}>
          {options.map((emo, i) => (
            <button
              key={i}
              onClick={() => { onPick(emo); onClose(); }}
              style={{
                fontSize: 22, border: "1px solid #e6e8ee", background: "#fff",
                borderRadius: 10, padding: "8px 0", cursor: "pointer"
              }}
              title={emo}
            >
              {emo}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ----------------- LEAFLET.PM DRAW ----------------- */
function EditableZones({ setPendingZone, setPendingZoneModal }) {
  const map = useMap();

  useEffect(() => {
    map.pm.addControls({
      position: "topright",
      drawPolygon: true,
      drawRectangle: true,
      drawCircle: false,
      drawPolyline: false,
      editMode: false,
      dragMode: false,
      cutPolygon: false,
      removalMode: false,
      drawMarker: false,
      drawCircleMarker: false,
      drawText: false,
      rotateMode: false
    });

    const onCreate = (e) => {
      let pendingZone = null;
      if (e.shape === "Polygon" || e.shape === "Rectangle") {
        const tacke = e.layer.getLatLngs()[0].map((ll) => [ll.lat, ll.lng]);
        pendingZone = { id: Date.now().toString() + Math.random(), type: e.shape === "Polygon" ? "polygon" : "rectangle", tacke, opis: "", boja: randZonaBoja() };
      } else if (e.shape === "Circle") {
        const center = [e.layer.getLatLng().lat, e.layer.getLngLat?.().lng ?? e.layer.getLatLng().lng]; // guard
        pendingZone = { id: Date.now().toString() + Math.random(), type: "circle", center, radius: e.layer.getRadius(), opis: "", boja: randZonaBoja() };
      }
      if (pendingZone) {
        setPendingZone(pendingZone);
        setPendingZoneModal(true);
      }
      map.removeLayer(e.layer);
    };

    map.on("pm:create", onCreate);
    return () => {
      map.off("pm:create", onCreate);
      map.pm.removeControls();
    };
  }, [map, setPendingZone, setPendingZoneModal]);

  return null;
}

/* ----------------- MAIN ----------------- */
export default function MapaDogadjaja({ mapa: propsMapa, onSave }) {
  const location = useLocation();
  const mapaInput = propsMapa ?? location.state ?? {};

  const normalized = normalizeMap(mapaInput);

  const [currentCenter, setCurrentCenter] = useState(normalized.centar);
  const [currentZoom, setCurrentZoom] = useState(normalized.zoom);
  const [zones, setZones] = useState(normalized.zones);
  const [pins, setPins] = useState(normalized.pins);
  const [pinTypes, setPinTypes] = useState(normalized.pinTypes);

  const [showPinModal, setShowPinModal] = useState(false);
  const [pinModalValue, setPinModalValue] = useState({ id: null, pozicija: null, opis: "", tipId: "" });

  const [showTypeModal, setShowTypeModal] = useState(false);
  const [typeModalValue, setTypeModalValue] = useState({ id: null, naziv: "", emoji: EMOJI_OPTIONS[0], boja: "#333" });
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);

  const [pendingZone, setPendingZone] = useState(null);
  const [pendingZoneModal, setPendingZoneModal] = useState(false);
  const [pendingZoneDesc, setPendingZoneDesc] = useState("");
  const [pendingZoneColor, setPendingZoneColor] = useState(ZONE_COLORS[0]);

  const [showHelp, setShowHelp] = useState(false);

  const mapRef = useRef(null);

  // 🔐 Držimo state da li je aktivno crtanje (Leaflet.PM)
  const isDrawingRef = useRef(false);

  // 🔄 UČITAJ IZ LOCALSTORAGE (ako postoji) — uključuje i KRUGOVE
  useEffect(() => {
    const draft = loadDraft();
    if (draft) {
      if (Array.isArray(draft.zones)) setZones(draft.zones);
      if (Array.isArray(draft.pins)) setPins(draft.pins);
      if (Array.isArray(draft.pinTypes)) setPinTypes(draft.pinTypes);
      if (draft.centar && Array.isArray(draft.centar) && draft.centar.length === 2) {
        setCurrentCenter(draft.centar);
        setCurrentZoom(draft.zoom || 16);
        if (mapRef.current) {
          mapRef.current.setView(draft.centar, draft.zoom || 16);
        }
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 💾 SNIMAJ U LOCALSTORAGE kad god se promeni mapa (zone/pinovi/centar/zoom)
  useEffect(() => {
    saveDraft({
      zones,
      pins,
      pinTypes,
      centar: currentCenter,
      zoom: currentZoom,
    });
  }, [zones, pins, pinTypes, currentCenter, currentZoom]);

  // ako se ulaz promeni async → ponovo upiši u state
  useEffect(() => {
    const n = normalizeMap(mapaInput);
    setZones(n.zones);
    setPins(n.pins);
    setPinTypes(n.pinTypes);

    if (n.centar && Array.isArray(n.centar) && n.centar.length === 2) {
      setCurrentCenter(n.centar);
      setCurrentZoom(n.zoom || 16);
      if (mapRef.current) {
        if (mapaInput?.recenter || mapaInput?.initialCenter || mapaInput?.InitialCenter) {
          mapRef.current.setView(n.centar, n.zoom || 16);
        } else {
          mapRef.current.setView(n.centar, n.zoom || 16);
        }
      }
    } else {
      setTimeout(() => fitToContent(n.zones, n.pins), 0);
    }
  }, [mapaInput]);

  const fitToContent = (zs = zones, ps = pins) => {
    if (!mapRef.current) return;
    const map = mapRef.current;
    const bounds = L.latLngBounds([]);

    zs.forEach((z) => {
      if (z.type === "circle" && z.center) {
        bounds.extend(L.latLng(z.center[0], z.center[1]));
      } else if (z.tacke?.length) {
        z.tacke.forEach((t) => bounds.extend(L.latLng(t[0], t[1])));
      }
    });
    ps.forEach((p) => {
      if (p.pozicija?.length === 2) bounds.extend(L.latLng(p.pozicija[0], p.pozicija[1]));
    });

    if (bounds.isValid()) {
      map.fitBounds(bounds.pad(0.2));
      const c = map.getCenter();
      setCurrentCenter([c.lat, c.lng]);
      setCurrentZoom(map.getZoom());
    }
  };

  // ⛔ Blokiraj klik dok se crta (Leaflet.PM)
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    const onDrawStart = () => {
      isDrawingRef.current = true;
      map.getContainer().style.cursor = "crosshair";
    };
    const onDrawEnd = () => {
      isDrawingRef.current = false;
      map.getContainer().style.cursor = "";
    };

    map.on("pm:drawstart", onDrawStart);
    map.on("pm:drawend", onDrawEnd);
    map.on("pm:create", onDrawEnd);
    map.on("pm:globaldrawmodetoggled", (e) => {
      isDrawingRef.current = !!e.enabled;
    });

    return () => {
      map.off("pm:drawstart", onDrawStart);
      map.off("pm:drawend", onDrawEnd);
      map.off("pm:create", onDrawEnd);
      map.off("pm:globaldrawmodetoggled");
    };
  }, []);

  // Klik na mapu -> dodaj pin (osim ako je crtanje uključeno)
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    const isAnyPmMode = () =>
      (map.pm?.globalDrawModeEnabled?.() ?? false) ||
      (map.pm?.globalEditModeEnabled?.() ?? false) ||
      (map.pm?.globalRemovalModeEnabled?.() ?? false) ||
      isDrawingRef.current;

    const onClick = (e) => {
      if (isAnyPmMode()) return;

      const src = e?.originalEvent?.target;
      if (
        src?.closest?.(".leaflet-pm-toolbar") ||
        src?.classList?.contains("leaflet-pm-icon") ||
        src?.classList?.contains("leaflet-pm-marker") ||
        src?.classList?.contains("leaflet-interactive")
      ) {
        return;
      }

      if (!pinTypes.length) {
        openTypeModal();
        return;
      }
      setPinModalValue({
        id: null,
        pozicija: [e.latlng.lat, e.latlng.lng],
        opis: "",
        tipId: pinTypes[0]?.id || "",
      });
      setShowPinModal(true);
    };

    map.on("click", onClick);
    return () => {
      map.off("click", onClick);
    };
  }, [pinTypes]);

  const openTypeModal = (t = null) => {
    setShowTypeModal(true);
    setTypeModalValue(
      t
        ? { id: t.id, naziv: t.naziv, emoji: t.emoji, boja: t.boja }
        : { id: null, naziv: "", emoji: EMOJI_OPTIONS[0], boja: "#333" }
    );
  };

  const saveType = () => {
    if (!typeModalValue.naziv.trim() || !typeModalValue.emoji || !typeModalValue.boja) return;
    if (typeModalValue.id) {
      setPinTypes(pinTypes.map((t) => (t.id === typeModalValue.id ? { ...typeModalValue } : t)));
    } else {
      setPinTypes([...pinTypes, { ...typeModalValue, id: Date.now().toString() + Math.random() }]);
    }
    setShowTypeModal(false);
    setTypeModalValue({ id: null, naziv: "", emoji: EMOJI_OPTIONS[0], boja: "#333" });
  };

  const deleteType = (id) => {
    setPinTypes(pinTypes.filter((t) => t.id !== id));
    setPins(pins.filter((p) => p.tipId !== id));
  };

  const savePin = () => {
    if (!pinModalValue.pozicija || !pinModalValue.tipId) return;
    const opis = (pinModalValue.opis || "").trim();

    if (pinModalValue.id) {
      setPins(pins.map((p) => (p.id === pinModalValue.id ? { ...p, opis, tipId: pinModalValue.tipId, pozicija: pinModalValue.pozicija } : p)));
    } else {
      setPins([
        ...pins,
        {
          id: Date.now().toString() + Math.random(),
          pozicija: pinModalValue.pozicija,
          opis,
          tipId: pinModalValue.tipId,
          zoneId: "",
        },
      ]);
    }
    setShowPinModal(false);
    setPinModalValue({ id: null, pozicija: null, opis: "", tipId: "" });
  };

  const deletePin = (id, e) => {
    stopDom(e);
    setPins(pins.filter((p) => p.id !== id));
    const map = mapRef.current;
    if (map) map.closePopup();
  };

  const handleSaveMap = () => {
    let realCenter = currentCenter;
    let realZoom = currentZoom;
    if (mapRef.current) {
      const c = mapRef.current.getCenter();
      realCenter = [c.lat, c.lng];
      realZoom = mapRef.current.getZoom();
    }
    const payload = toServerPayload({
      zones,
      pins,
      pinTypes,
      centar: realCenter,
      zoom: realZoom,
    });
    if (onSave) onSave(payload);
    // dodatno snimi u localStorage (već imamo useEffect, ali i ovde je OK)
    saveDraft({ zones, pins, pinTypes, centar: realCenter, zoom: realZoom });
  };

  /* === NOVO: reset polja čim se modal otvori (da ne ostaje stari naziv/boja) === */
  useEffect(() => {
    if (pendingZoneModal) {
      setPendingZoneDesc("");
      setPendingZoneColor(randZonaBoja());
    }
  }, [pendingZoneModal]);

  return (
    <div style={{ width: "100%", maxWidth: 980, margin: "0 auto", marginTop: 24 }}>
      {/* GORNJI PANEL */}
      <div style={{
        background: "#f8fafd", borderRadius: 20, marginBottom: 18, padding: "20px 22px",
        boxShadow: "0 2px 28px #a9b8e22f", display: "flex", flexWrap: "wrap", gap: 40
      }}>
        {/* LEGENDA ZONE */}
        <div>
          <div style={{ fontWeight: 800, fontSize: 16, color: "#4662a7", marginBottom: 8, letterSpacing: 0.08 }}>
            Zone
          </div>
          {zones.length === 0 && <div style={{ color: "#888" }}>Nema zona</div>}
          {zones.map((z) => (
            <div key={z.id} style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
              <span style={{
                width: 18, height: 18, borderRadius: "50%", background: z.boja,
                border: "2px solid #dee3f3", display: "inline-block"
              }} />
              <span style={{ color: z.boja, fontWeight: 600, fontSize: 14 }}>{z.opis || "Zona"}</span>
              <button
                onClick={() => setZones(zones.filter((zz) => zz.id !== z.id))}
                title="Obriši zonu"
                style={{ marginLeft: 6, background: "none", border: "none", color: "#F55656", fontWeight: 800, fontSize: 16, cursor: "pointer" }}>
                ✖
              </button>
            </div>
          ))}
        </div>

        {/* LEGENDA TIPOVI PINOVA */}
        <div>
          <div style={{ fontWeight: 800, fontSize: 16, color: "#4662a7", marginBottom: 8, letterSpacing: 0.08 }}>
            Tipovi pinova
          </div>
          {pinTypes.length === 0 && <div style={{ color: "#888" }}>Nema definisanih tipova</div>}
          {pinTypes.map((t) => (
            <div key={t.id} style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
              <span style={{ fontSize: 20, marginRight: 2, color: t.boja, filter: "drop-shadow(0 1px 2px #0001)" }}>
                {t.emoji}
              </span>
              <span style={{ color: t.boja, fontWeight: 700, fontSize: 13, marginRight: 4 }}>
                {t.naziv}
              </span>
              <button
                onClick={() => deleteType(t.id)}
                title="Obriši tip"
                style={{ background: "none", border: "none", color: "#F55656", fontWeight: 800, fontSize: 16, marginLeft: 4, cursor: "pointer" }}>
                ✖
              </button>
            </div>
          ))}
        </div>

        {/* AKCIJE */}
        <div style={{ display: "flex", gap: 10, marginLeft: "auto", alignItems: "center", flexWrap: "wrap" }}>
          <button
            onClick={() => openTypeModal()}
            style={{
              background: "#FFC15E", color: "#222", fontWeight: 800, border: "none",
              borderRadius: 10, padding: "10px 18px", boxShadow: "0 2px 12px #ffc15e23", fontSize: 14, cursor: "pointer"
            }}>
            + Tip pina
          </button>
          <button
            onClick={handleSaveMap}
            style={{
              background: "#28B463", color: "#fff", fontWeight: 800, border: "none",
              borderRadius: 10, padding: "10px 18px", boxShadow: "0 2px 12px #28B46322", fontSize: 14, cursor: "pointer"
            }}>
            💾 Sačuvaj mapu
          </button>
          <button
            onClick={() => setShowHelp(true)}
            style={{ background: "#e3e8f6", color: "#4662a7", fontWeight: 700, border: "none", borderRadius: 10, padding: "10px 18px", fontSize: 13, cursor: "pointer" }}>
            ❔ Pomoć
          </button>
        </div>
      </div>

      {/* MAPA */}
      <div style={{
        width: "100%", borderRadius: 22, overflow: "hidden",
        boxShadow: "0 3px 28px #aaa3", marginBottom: 28, height: 600
      }}>
        <MapContainer
          center={currentCenter}
          zoom={currentZoom}
          style={{ width: "100%", height: "100%" }}
          ref={mapRef}
          whenCreated={(map) => {
            mapRef.current = map;
            map.on("moveend", () => {
              const c = map.getCenter();
              setCurrentCenter([c.lat, c.lng]);
              setCurrentZoom(map.getZoom());
            });
            if (normalized.centar && (mapaInput?.recenter || mapaInput?.initialCenter || mapaInput?.InitialCenter)) {
              map.setView(normalized.centar, normalized.zoom || 16);
            }
            if (!mapaInput?.centar && !mapaInput?.Centar && !mapaInput?.initialCenter && (zones.length || pins.length)) {
              setTimeout(() => fitToContent(), 0);
            }
          }}
        >
          <TileLayer
            attribution="&copy; OpenStreetMap"
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          <SearchControlComponent setCurrentCenter={setCurrentCenter} setCurrentZoom={setCurrentZoom} />

          <EditableZones
            setPendingZone={setPendingZone}
            setPendingZoneModal={setPendingZoneModal}
          />

          {/* ZONE (non-interactive da klik prođe do mape) */}
          {zones.map((zone) => {
            if (zone.type === "polygon" || zone.type === "rectangle")
              return (
                <Polygon
                  key={zone.id}
                  positions={zone.tacke}
                  pathOptions={{ color: zone.boja, fillColor: zone.boja, fillOpacity: 0.13 }}
                  interactive={false}
                />
              );
            if (zone.type === "circle" && zone.center)
              return (
                <Circle
                  key={zone.id}
                  center={zone.center}
                  radius={zone.radius}
                  pathOptions={{ color: zone.boja, fillColor: zone.boja, fillOpacity: 0.13 }}
                  interactive={false}
                />
              );
            if (zone.type === "polyline")
              return <Polyline key={zone.id} positions={zone.tacke} pathOptions={{ color: zone.boja }} interactive={false} />;
            return null;
          })}

          {/* PINOVI */}
          {pins.map((pin) => {
            const tip = pinTypes.find((t) => t.id === pin.tipId);
            if (!tip) return null;
            return (
              <Marker
                key={pin.id}
                position={pin.pozicija}
                icon={new L.DivIcon({
                  html: `<span style="font-size:27px;color:${tip?.boja || "#222"}">${tip?.emoji || "📍"}</span>`,
                  className: "custom-div-icon",
                  iconAnchor: [13, 35],
                })}
              >
                <Popup>
                  <div style={{ minWidth: 200 }} onMouseDown={stopDom} onClick={stopDom}>
                    <b>{tip?.emoji} {tip?.naziv}</b>
                    <div style={{ color: "#555", marginTop: 6, marginBottom: 10 }}>{pin.opis}</div>
                    <div style={{ display: "flex", gap: 8 }}>
                      <button
                        style={{ background: "#4A628A", color: "#fff", border: "none", borderRadius: 6, padding: "6px 14px", fontWeight: 600, cursor: "pointer" }}
                        onClick={(e) => { stopDom(e); setPinModalValue({ ...pin }); setShowPinModal(true); }}>
                        Izmeni
                      </button>
                      <button
                        style={{ background: "#F55656", color: "#fff", border: "none", borderRadius: 6, padding: "6px 14px", fontWeight: 600, cursor: "pointer" }}
                        onClick={(e) => deletePin(pin.id, e)}>
                        Obriši
                      </button>
                    </div>
                  </div>
                </Popup>
              </Marker>
            );
          })}
        </MapContainer>
      </div>

      {/* MODALI */}
      {showPinModal && (
        <Modal
          title={pinModalValue.id ? "Izmeni pin" : "Dodaj pin"}
          onClose={() => {
            setShowPinModal(false);
            setPinModalValue({ id: null, pozicija: null, opis: "", tipId: "" });
          }}
          onSave={savePin}
        >
          <div style={{ marginBottom: 14 }}>
            <label style={{ marginRight: 8 }}>Tip pina:</label>
            <select
              value={pinModalValue.tipId}
              onChange={(e) => setPinModalValue({ ...pinModalValue, tipId: e.target.value })}
              style={{ padding: "6px 14px", borderRadius: 8, fontWeight: 600, border: "1.1px solid #ddd" }}
            >
              {pinTypes.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.emoji} {t.naziv}
                </option>
              ))}
            </select>
          </div>

          <input
            value={pinModalValue.opis}
            onChange={(e) => setPinModalValue({ ...pinModalValue, opis: e.target.value })}
            placeholder="Opis pina"
            style={{
              width: "95%", padding: "10px 14px", fontSize: 16,
              borderRadius: 10, border: "1.2px solid #ddd", outline: "none"
            }}
            onKeyDown={(e) => { if (e.key === "Enter") savePin(); }}
          />
        </Modal>
      )}

      {showTypeModal && (
        <Modal
          title={typeModalValue.id ? "Izmeni tip pina" : "Dodaj tip pina"}
          onClose={() => {
            setShowTypeModal(false);
            setTypeModalValue({ id: null, naziv: "", emoji: EMOJI_OPTIONS[0], boja: "#333" });
          }}
          onSave={saveType}
        >
          <input
            value={typeModalValue.naziv}
            onChange={(e) => setTypeModalValue({ ...typeModalValue, naziv: e.target.value })}
            placeholder="Naziv tipa (npr. Hrana)"
            style={{
              width: "90%", padding: "10px 14px", fontSize: 16,
              borderRadius: 10, border: "1.2px solid #ddd", outline: "none", marginBottom: 12
            }}
          />

          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14 }}>
            <label>Emoji:</label>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div style={{
                minWidth: 42, textAlign: "center", fontSize: 22, border: "1px solid #e6e8ee",
                borderRadius: 8, padding: "6px 10px"
              }}>
                {typeModalValue.emoji}
              </div>
              <button
                type="button"
                onClick={() => setShowEmojiPicker(true)}
                style={{ border: "none", background: "#e9eef9", color: "#1f3b7a", borderRadius: 10, padding: "8px 12px", cursor: "pointer", fontWeight: 600 }}
              >
                Izaberi emoji
              </button>
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
            <label>Boja:</label>
            <input
              type="color"
              value={typeModalValue.boja}
              onChange={(e) => setTypeModalValue({ ...typeModalValue, boja: e.target.value })}
              style={{ width: 36, height: 32, border: "none", borderRadius: 8, background: "#eee" }}
            />
            <span style={{ color: typeModalValue.boja, fontWeight: 700 }}>
              {typeModalValue.boja}
            </span>
          </div>
        </Modal>
      )}

      {showEmojiPicker && (
        <EmojiPickerModal
          onClose={() => setShowEmojiPicker(false)}
          onPick={(emo) => setTypeModalValue((v) => ({ ...v, emoji: emo }))}
        />
      )}

      {pendingZoneModal && (
        <Modal
          title="Imenuj zonu"
          onClose={() => {
            setPendingZoneModal(false);
            setPendingZone(null);
            setPendingZoneDesc("");              // reset naziva pri zatvaranju
            setPendingZoneColor(randZonaBoja()); // nova random boja za sledeću zonu
          }}
          onSave={() => {
            setZones((zs) => [...zs, { ...pendingZone, opis: pendingZoneDesc, boja: pendingZoneColor }]);
            setPendingZone(null);
            setPendingZoneModal(false);
            // reset nakon čuvanja, za sledeću zonu
            setPendingZoneDesc("");
            setPendingZoneColor(randZonaBoja());
          }}
        >
          <div style={{ marginBottom: 12 }}>
            <label>Opis zone:</label>
            <input
              type="text"
              value={pendingZoneDesc}
              onChange={(e) => setPendingZoneDesc(e.target.value)}
              style={{
                width: "95%", padding: "9px 12px", fontSize: 16,
                borderRadius: 9, border: "1.2px solid #bbb", marginTop: 7,
              }}
              placeholder="Unesi naziv ili opis zone"
            />
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <label>Boja zone:</label>
            <input
              type="color"
              value={pendingZoneColor}
              onChange={(e) => setPendingZoneColor(e.target.value)}
              style={{ width: 36, height: 32, border: "none", borderRadius: 8, background: "#eee" }}
            />
            <span style={{ color: pendingZoneColor, fontWeight: 700 }}>
              {pendingZoneColor}
            </span>
          </div>
        </Modal>
      )}

      {showHelp && (
        <Modal title="Pomoć - Kako se koristi mapa?" onlyClose onClose={() => setShowHelp(false)}>
          <div style={{ maxWidth: 460, fontSize: 16, color: "#333", lineHeight: 1.65 }}>
            <b>Zone:</b> Uključi alat (poligon/pravougaonik/krug), nacrtaj zonu i imenuj je.<br /><br />
            <b>Pinovi:</b> Klik na mapu otvara dodavanje pina. Dok je uključeno crtanje, klik ne dodaje pin.<br /><br />
            <b>Brisanje:</b> Zone brišeš iz legende (✖). Pin brišeš iz popup-a na markeru.<br /><br />
            <b>Sačuvaj mapu:</b> Ostavi mapu u položaju kako želiš da bude prikazana i klikni “Sačuvaj mapu”.
          </div>
        </Modal>
      )}
    </div>
  );
}
