import React from "react";
import {
  MapContainer,
  TileLayer,
  Polygon,
  Circle,
  Polyline,
  Marker,
  Popup,
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

function getMarkerIcon(emoji, boja = "#222") {
  return new L.DivIcon({
    html: `<span style="font-size:27px;color:${boja}">${emoji || "📍"}</span>`,
    className: "custom-div-icon",
    iconAnchor: [13, 35],
  });
}

export default function PrikazDogadjajMape({ mapa }) {
  // Centar i zoom iz DTO-a (velika slova!)
  const center =
    mapa && Array.isArray(mapa.Centar) && mapa.Centar.length === 2
      ? mapa.Centar
      : [44.0128, 20.911];
  const zoom = mapa && mapa.Zoom ? mapa.Zoom : 16;
  const zone = mapa?.Zone ?? [];
  const pinovi = mapa?.Pinovi ?? [];
  const tipovi = mapa?.Tipovi ?? [];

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
            key={z.Id}
            style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 3 }}
          >
            <div
              style={{
                width: 22,
                height: 22,
                borderRadius: "50%",
                background: z.Boja,
                marginRight: 7,
                display: "inline-block",
                border: "1.3px solid #bbb",
              }}
            />
            <span style={{ color: z.Boja, fontWeight: 600 }}>{z.Opis}</span>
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
            key={t.Id}
            style={{ display: "flex", alignItems: "center", marginBottom: 3 }}
          >
            <span
              style={{
                fontSize: 22,
                marginRight: 8,
                color: t.Boja,
                filter: "drop-shadow(0 1px 2px #0001)",
              }}
            >
              {t.Emoji}
            </span>
            <span
              style={{
                color: t.Boja,
                fontWeight: 600,
                marginRight: 6,
                fontSize: 15,
              }}
            >
              {t.Naziv}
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
          center={center}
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
          {zone.map((z) =>
            z.Tacke && Array.isArray(z.Tacke) && z.Tacke.length > 0 ? (
              <Polygon
                key={z.Id}
                positions={z.Tacke}
                color={z.Boja}
                fillColor={z.Boja}
                fillOpacity={0.13}
              >
                <Popup>
                  <b>{z.Opis}</b>
                </Popup>
              </Polygon>
            ) : null
          )}
          {/* Prikaz pinova */}
          {pinovi.map((pin) => {
            const tip = tipovi.find((t) => t.Id === pin.TipId);
            return (
              <Marker
                key={pin.Id}
                position={pin.Pozicija}
                icon={getMarkerIcon(tip?.Emoji || "📍", tip?.Boja || "#222")}
              >
                <Popup>
                  <div>
                    <b>
                      {tip?.Emoji || "📍"} {tip?.Naziv || ""}
                    </b>
                    <div style={{ color: "#555", marginTop: 5 }}>{pin.Opis}</div>
                  </div>
                </Popup>
              </Marker>
            );
          })}
        </MapContainer>
      </div>
    </div>
  );
}
