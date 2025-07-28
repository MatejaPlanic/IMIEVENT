import React from "react";
import {
  MapContainer,
  TileLayer,
  Polygon,
  Marker,
  Popup,
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

// Helper za ikonicu
function getMarkerIcon(emoji, boja = "#222") {
  return new L.DivIcon({
    html: `<span style="font-size:27px;color:${boja}">${emoji || "📍"}</span>`,
    className: "custom-div-icon",
    iconAnchor: [13, 35],
  });
}

// Validacija [lat, lng] para
function isValidLatLngPair(arr) {
  return (
    Array.isArray(arr) &&
    arr.length === 2 &&
    typeof arr[0] === "number" &&
    typeof arr[1] === "number" &&
    !isNaN(arr[0]) &&
    !isNaN(arr[1])
  );
}

export default function PrikazDogadjajMape({ mapa }) {
  // Podesi centar/zoom i fallback
  const center =
    mapa?.Centar ||
    mapa?.centar ||
    [44.0128, 20.911];
  const zoom = mapa?.Zoom || mapa?.zoom || 16;
  const zone = mapa?.Zone || mapa?.zones || [];
  const pinovi = mapa?.Pinovi || mapa?.pins || [];
  const tipovi = mapa?.Tipovi || mapa?.pinTypes || [];

  return (
    <div style={{ width: "100%", maxWidth: 650, margin: "0 auto", marginTop: 24 }}>
      {/* Legenda */}
      <div
        style={{
          marginBottom: 14,
          background: "#f7fafc",
          borderRadius: 13,
          boxShadow: "0 2px 12px #0001",
          padding: "10px 18px",
        }}
      >
        <div style={{ fontWeight: 700, color: "#4A628A", marginBottom: 4 }}>
          Legenda zona:
        </div>
        {zone.length === 0 && (
          <div style={{ color: "#bbb", marginBottom: 3, fontStyle: "italic" }}>
            Nema zona.
          </div>
        )}
        {zone.map((z) => (
          <div
            key={z.Id || z.id}
            style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 3 }}
          >
            <div
              style={{
                width: 22,
                height: 22,
                borderRadius: "50%",
                background: z.Boja || z.boja,
                marginRight: 7,
                display: "inline-block",
                border: "1.3px solid #bbb",
              }}
            />
            <span style={{ color: z.Boja || z.boja, fontWeight: 600 }}>{z.Opis || z.opis}</span>
          </div>
        ))}
        <div
          style={{
            fontWeight: 700,
            color: "#4A628A",
            marginTop: 8,
            marginBottom: 4,
          }}
        >
          Legenda pinova:
        </div>
        {tipovi.length === 0 && (
          <div style={{ color: "#bbb", marginBottom: 3, fontStyle: "italic" }}>
            Nema pinova.
          </div>
        )}
        {tipovi.map((t) => (
          <div
            key={t.Id || t.id}
            style={{ display: "flex", alignItems: "center", marginBottom: 3 }}
          >
            <span
              style={{
                fontSize: 22,
                marginRight: 8,
                color: t.Boja || t.boja,
                filter: "drop-shadow(0 1px 2px #0001)",
              }}
            >
              {t.Emoji || t.emoji}
            </span>
            <span
              style={{
                color: t.Boja || t.boja,
                fontWeight: 600,
                marginRight: 6,
                fontSize: 15,
              }}
            >
              {t.Naziv || t.naziv}
            </span>
          </div>
        ))}
      </div>
      {/* Mapa */}
      <div
        style={{
          width: "100%",
          borderRadius: 18,
          overflow: "hidden",
          boxShadow: "0 2px 16px #aaa2",
          marginBottom: 28,
        }}
      >
        <MapContainer
          center={isValidLatLngPair(center) ? center : [44.0128, 20.911]}
          zoom={zoom}
          style={{ width: "100%", height: 410 }}
          scrollWheelZoom={false}
          dragging={false}
          doubleClickZoom={false}
          attributionControl={true}
        >
          <TileLayer
            attribution="&copy; OpenStreetMap"
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          {/* Prikaz zona */}
          {zone.map((z) => {
            const tacke = z.Tacke || z.tacke;
            if (
              Array.isArray(tacke) &&
              tacke.length > 2 &&
              tacke.every(isValidLatLngPair)
            ) {
              return (
                <Polygon
                  key={z.Id || z.id}
                  positions={tacke}
                  color={z.Boja || z.boja}
                  fillColor={z.Boja || z.boja}
                  fillOpacity={0.13}
                >
                  <Popup>
                    <b>{z.Opis || z.opis}</b>
                  </Popup>
                </Polygon>
              );
            }
            return null;
          })}
          {/* Prikaz pinova */}
          {pinovi.map((pin) => {
            const pozicija = pin.Pozicija || pin.pozicija;
            const tip = tipovi.find((t) => (t.Id || t.id) === (pin.TipId || pin.tipId));
            if (isValidLatLngPair(pozicija) && tip) {
              return (
                <Marker
                  key={pin.Id || pin.id}
                  position={pozicija}
                  icon={getMarkerIcon(tip.Emoji || tip.emoji || "📍", tip.Boja || tip.boja || "#222")}
                >
                  <Popup>
                    <div>
                      <b>
                        {tip.Emoji || tip.emoji || "📍"} {tip.Naziv || tip.naziv || ""}
                      </b>
                      <div style={{ color: "#555", marginTop: 5 }}>{pin.Opis || pin.opis}</div>
                    </div>
                  </Popup>
                </Marker>
              );
            }
            return null;
          })}
        </MapContainer>
      </div>
    </div>
  );
}
