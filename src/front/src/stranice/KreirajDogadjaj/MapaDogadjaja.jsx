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

const ZONE_COLORS = ["#4A628A", "#FFC15E", "#F55656", "#43aa8b", "#b5179e", "#457b9d"];
const EMOJI_OPTIONS = [
  "📍","🎤","🎧","🎸","🥁","🎪","🎫","🏟️","🚪","🅿️","♿","🚻","🚾","🚮","🚭",
  "🧯","🔥","⚡","🔌","💡","🧊","💧","☕","🍺","🍷","🍹","🍔","🌭","🍕","🍟","🍿","🌯","🥪",
  "🍰","🧁","🍦","🧃","🥤","💳","🏧","🛍️","🛒","🎁","🧢","👕","🧣","🪪","🍼",
  "🧑‍⚕️","🛟","🆘","❓","ℹ️","🧭","🚌","🚕","🚖","🚗","🚧","🔰","⭐","🔑","🛂","🎟️",
];

// fix za marker ikonu (react + leaflet)
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
});

// SEARCH CONTROL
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

// MODAL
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
function EditableZones({ zones, setZones, setPendingZone, setPendingZoneModal }) {
  const map = useMap();
  const zoneLayersRef = useRef([]);

  useEffect(() => {
    zoneLayersRef.current.forEach((layer) => map.removeLayer(layer));
    zoneLayersRef.current = [];
    zones.forEach((zone) => {
      let layer;
      if (zone.type === "polygon" || zone.type === "rectangle") {
        layer = L.polygon(zone.tacke, {
          color: zone.boja,
          fillColor: zone.boja,
          fillOpacity: 0.17,
          pmIgnore: true,
          interactive: true,
        }).addTo(map);
      } else if (zone.type === "circle") {
        layer = L.circle(zone.center, {
          color: zone.boja,
          fillColor: zone.boja,
          fillOpacity: 0.17,
          radius: zone.radius,
          pmIgnore: true,
          interactive: true,
        }).addTo(map);
      } else if (zone.type === "polyline") {
        layer = L.polyline(zone.tacke, {
          color: zone.boja,
          pmIgnore: true,
          interactive: true,
        }).addTo(map);
      }
      if (!layer) return;
      layer.bindPopup(`<b>${zone.opis}</b>`);
      layer.on("pm:remove", () => {
        setZones((zs) => zs.filter((z) => z.id !== zone.id));
      });
      zoneLayersRef.current.push(layer);
    });
    return () => {
      zoneLayersRef.current.forEach((layer) => map.removeLayer(layer));
      zoneLayersRef.current = [];
    };
  }, [zones, setZones, map]);

  useEffect(() => {
    map.pm.addControls({
      position: "topright",
      drawPolygon: true,
      drawRectangle: true,
      drawCircle: true,
      drawPolyline: false,
      editMode: false,
      dragMode: false,
      cutPolygon: false,
      removalMode: true,
    });

    const onCreate = (e) => {
      let pendingZone = null;
      if (e.shape === "Polygon") {
        const tacke = e.layer.getLatLngs()[0].map((ll) => [ll.lat, ll.lng]);
        pendingZone = { id: Date.now().toString() + Math.random(), type: "polygon", tacke, opis: "", boja: randZonaBoja() };
      } else if (e.shape === "Rectangle") {
        const tacke = e.layer.getLatLngs()[0].map((ll) => [ll.lat, ll.lng]);
        pendingZone = { id: Date.now().toString() + Math.random(), type: "rectangle", tacke, opis: "", boja: randZonaBoja() };
      } else if (e.shape === "Circle") {
        const center = [e.layer.getLatLng().lat, e.layer.getLatLng().lng];
        pendingZone = { id: Date.now().toString() + Math.random(), type: "circle", center, radius: e.layer.getRadius(), opis: "", boja: randZonaBoja() };
      } else if (e.shape === "Line") {
        const tacke = e.layer.getLatLngs().map((ll) => [ll.lat, ll.lng]);
        pendingZone = { id: Date.now().toString() + Math.random(), type: "polyline", tacke, opis: "", boja: randZonaBoja() };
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

// ===== MAIN =====
export default function MapaDogadjaja({ mapa, onSave }) {
  const {
    initialCenter,
    initialZoom,
    centar = [44.8125, 20.4612],
    zoom = 16,
    zones: initialZones = [],
    pins: initialPins = [],
    pinTypes: initialPinTypes = [],
  } = mapa || {};

  const [currentCenter, setCurrentCenter] = useState(initialCenter || centar || [44.8125, 20.4612]);
  const [currentZoom, setCurrentZoom] = useState(initialZoom || zoom || 16);
  const [zones, setZones] = useState(initialZones);
  const [pins, setPins] = useState(initialPins);
  const [pinTypes, setPinTypes] = useState(initialPinTypes);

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

  const [isDrawing, setIsDrawing] = useState(false);
  const recentPmCreateBlockUntilRef = useRef(0);

  const mapRef = useRef();

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !map.pm) return;

    const onStart = () => setIsDrawing(true);
    const onEnd = () => setIsDrawing(false);
    const onToggle = (e) => setIsDrawing(!!e.enabled);
    const onCreateJust = () => { recentPmCreateBlockUntilRef.current = performance.now() + 350; };

    map.on("pm:drawstart", onStart);
    map.on("pm:drawend", onEnd);
    map.on("pm:globaldrawmodetoggled", onToggle);
    map.on("pm:globalremovalmodetoggled", onToggle);
    map.on("pm:globaleditmodetoggled", onToggle);
    map.on("pm:create", onCreateJust); // debounce click posle crtanja

    return () => {
      map.off("pm:drawstart", onStart);
      map.off("pm:drawend", onEnd);
      map.off("pm:globaldrawmodetoggled", onToggle);
      map.off("pm:globalremovalmodetoggled", onToggle);
      map.off("pm:globaleditmodetoggled", onToggle);
      map.off("pm:create", onCreateJust);
    };
  }, []);
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    const onClick = (e) => {
      if (performance.now() < recentPmCreateBlockUntilRef.current) return; // blok posle crtanja
      if (!pinTypes.length) { openTypeModal(); return; }
      setPinModalValue({
        id: null,
        pozicija: [e.latlng.lat, e.latlng.lng],
        opis: "",
        tipId: pinTypes[0]?.id || "",
      });
      setShowPinModal(true);
    };

    if (!isDrawing) {
      map.on("click", onClick);
    }
    return () => {
      map.off("click", onClick);
    };
  }, [isDrawing, pinTypes]);

  const savePin = () => {
    if (!pinModalValue.opis.trim() || !pinModalValue.pozicija || !pinModalValue.tipId) return;
    if (pinModalValue.id) {
      setPins(
        pins.map((p) =>
          p.id === pinModalValue.id
            ? { ...p, opis: pinModalValue.opis, tipId: pinModalValue.tipId, pozicija: pinModalValue.pozicija }
            : p
        )
      );
    } else {
      setPins([
        ...pins,
        {
          id: Date.now().toString() + Math.random(),
          pozicija: pinModalValue.pozicija,
          opis: pinModalValue.opis,
          tipId: pinModalValue.tipId,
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

  const handleSaveMap = () => {
    let realCenter = currentCenter;
    let realZoom = currentZoom;
    if (mapRef.current) {
      const c = mapRef.current.getCenter();
      realCenter = [c.lat, c.lng];
      realZoom = mapRef.current.getZoom();
    }
    const mapaZaCuvanje = {
      zones,
      pins,
      pinTypes,
      centar: realCenter,
      zoom: realZoom,
    };
    if (onSave) onSave(mapaZaCuvanje);
  };

  return (
    <div style={{ width: "100%", maxWidth: 950, margin: "0 auto", marginTop: 28 }}>
      <div style={{
        background: "#f8fafd", borderRadius: 24, marginBottom: 22, padding: "28px 32px 18px 32px",
        boxShadow: "0 2px 32px #a9b8e22f", display: "flex", flexWrap: "wrap", gap: 50
      }}>
        {/* LEGENDA ZONE */}
        <div>
          <div style={{ fontWeight: 700, fontSize: 19, color: "#4662a7", marginBottom: 10, letterSpacing: 0.1 }}>
            Zone
          </div>
          {zones.length === 0 && <div style={{ color: "#888" }}>Nema zona</div>}
          {zones.map((z) => (
            <div key={z.id} style={{ display: "flex", alignItems: "center", gap: 13, marginBottom: 6 }}>
              <span style={{
                width: 23, height: 23, borderRadius: "50%", background: z.boja,
                border: "2.2px solid #dee3f3", display: "inline-block"
              }} />
              <span style={{ color: z.boja, fontWeight: 600, fontSize: 16 }}>{z.opis}</span>
              <button
                onClick={() => setZones(zones.filter((zz) => zz.id !== z.id))}
                title="Obriši zonu"
                style={{ marginLeft: 8, background: "none", border: "none", color: "#F55656", fontWeight: 700, fontSize: 19, cursor: "pointer" }}>
                ✖
              </button>
            </div>
          ))}
        </div>

        {/* LEGENDA TIPOVI PINOVA */}
        <div>
          <div style={{ fontWeight: 700, fontSize: 19, color: "#4662a7", marginBottom: 10, letterSpacing: 0.1 }}>
            Tipovi pinova
          </div>
          {pinTypes.length === 0 && <div style={{ color: "#888" }}>Nema pinova</div>}
          {pinTypes.map((t) => (
            <div key={t.id} style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
              <span style={{ fontSize: 22, marginRight: 3, color: t.boja, filter: "drop-shadow(0 1px 2px #0001)" }}>
                {t.emoji}
              </span>
              <span style={{ color: t.boja, fontWeight: 700, fontSize: 15, marginRight: 6 }}>
                {t.naziv}
              </span>
              <button
                onClick={() => deleteType(t.id)}
                title="Obriši tip pina"
                style={{ background: "none", border: "none", color: "#F55656", fontWeight: 700, fontSize: 19, marginLeft: 6, cursor: "pointer" }}>
                ✖
              </button>
            </div>
          ))}
        </div>

        {/* AKCIJE */}
        <div style={{ display: "flex", flexDirection: "column", gap: 14, marginLeft: "auto" }}>
          <button
            onClick={() => openTypeModal()}
            style={{
              background: "#FFC15E", color: "#222", fontWeight: 700, border: "none",
              borderRadius: 11, padding: "13px 29px", boxShadow: "0 2px 12px #ffc15e23", fontSize: 17, cursor: "pointer"
            }}>
            + Tip pina
          </button>
          <button
            onClick={handleSaveMap}
            style={{
              background: "#28B463", color: "#fff", fontWeight: 700, border: "none",
              borderRadius: 11, padding: "13px 29px", boxShadow: "0 2px 12px #28B46322", fontSize: 17, cursor: "pointer"
            }}>
            💾 Sačuvaj mapu
          </button>
          <button
            onClick={() => setShowHelp(true)}
            style={{ background: "#e3e8f6", color: "#4662a7", fontWeight: 600, border: "none", borderRadius: 11, padding: "13px 29px", fontSize: 16, cursor: "pointer" }}>
            ❔ Pomoć
          </button>
        </div>
      </div>

      {/* MAPA */}
      <div style={{
        width: "100%", borderRadius: 28, overflow: "hidden",
        boxShadow: "0 3px 36px #aaa3", marginBottom: 38, height: 650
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
          }}
        >
          <TileLayer
            attribution="&copy; OpenStreetMap"
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          <SearchControlComponent setCurrentCenter={setCurrentCenter} setCurrentZoom={setCurrentZoom} />

          <EditableZones
            zones={zones}
            setZones={setZones}
            setPendingZone={setPendingZone}
            setPendingZoneModal={setPendingZoneModal}
          />

          {/* render zona */}
          {zones.map((zone) => {
            if (zone.type === "polygon" || zone.type === "rectangle")
              return (
                <Polygon
                  key={zone.id}
                  positions={zone.tacke}
                  color={zone.boja}
                  fillColor={zone.boja}
                  fillOpacity={0.13}
                />
              );
            if (zone.type === "circle")
              return (
                <Circle
                  key={zone.id}
                  center={zone.center}
                  radius={zone.radius}
                  color={zone.boja}
                  fillColor={zone.boja}
                  fillOpacity={0.13}
                />
              );
            if (zone.type === "polyline")
              return <Polyline key={zone.id} positions={zone.tacke} color={zone.boja} />;
            return null;
          })}

          {/* render pinova */}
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
                        onClick={(e) => { stopDom(e); setPins(pins.filter(p => p.id !== pin.id)); }}>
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
          onClose={() => setPendingZoneModal(false)}
          onSave={() => {
            setZones((zs) => [...zs, { ...pendingZone, opis: pendingZoneDesc, boja: pendingZoneColor }]);
            setPendingZone(null);
            setPendingZoneModal(false);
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
          <div style={{ maxWidth: 460, fontSize: 17, color: "#333", lineHeight: 1.7 }}>
            <b>Zone:</b> Uključi alat (poligon/pravougaonik/krug), nacrtaj zonu i imenuj je.<br /><br />
            <b>Pinovi:</b> Kada završiš crtanje, klikni bilo gde na mapu da dodaš pin.
            U koliko želiš da dodaš pinove u zonu, učini to nakon kreiranja iste.<br /><br />
            <b>Brisanje:</b> Zone brišeš alatkom “X” ili iz legende. Pin brišeš iz popup-a na markeru.<br /><br />
            <b>Sačuvaj mapu:</b> Klik na “Sačuvaj mapu”.
          </div>
        </Modal>
      )}
    </div>
  );
}
