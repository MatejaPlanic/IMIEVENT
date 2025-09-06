// src/stranice/DogadjajMapaEditor/DogadjajMapaEditor.jsx
import React, { useEffect, useMemo, useState } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import HederLogovan from "../../komponente/HederLogovan";
import Footer from "../../komponente/Footer";
import Loader, { CenteredLoader } from "../../komponente/Loader";
import MapaDogadjaja from "../KreirajDogadjaj/MapaDogadjaja";
import "./DogadjajMapaEditor.css";
import config from "../../config";

// API -> editor
function toEditorMap(raw) {
  if (!raw) return null;
  const Z = raw.zone || raw.Zone || [];
  const P = raw.pinovi || raw.Pinovi || [];
  const T = raw.tipovi || raw.Tipovi || [];

  return {
    id: raw.id || raw.Id || null,
    zones: Z.map((z) => ({
      id: z.id || z.Id,
      opis: z.opis || z.Opis,
      boja: z.boja || z.Boja || "#2196f3",
      type: "polygon",
      tacke: z.tacke || z.Tacke || [],
    })),
    pins: P.map((p) => ({
      id: p.id || p.Id,
      opis: p.opis || p.Opis,
      tipId: p.tipId || p.TipId,
      pozicija: p.pozicija || p.Pozicija,
      zoneId: p.zoneId || p.ZoneId || "", // garantujemo string
    })),
    pinTypes: T.map((t) => ({
      id: t.id || t.Id,
      naziv: t.naziv || t.Naziv,
      emoji: t.emoji || t.Emoji || "📍",
      boja: t.boja || t.Boja || "#333",
    })),
    centar: raw.centar || raw.Centar || [44.8125, 20.4612],
    zoom: Number(raw.zoom ?? raw.Zoom ?? 16),
  };
}

// editor -> API (PascalCase payload)
function toApiMap(mapa, eventId) {
  const zone = (mapa.zones || mapa.zone || []).map((z) => ({
    Id: z.id || null,
    Opis: z.opis || "",
    Boja: z.boja || "#2196f3",
    Tacke: (z.tacke || z.Tacke || []).map((pt) => [Number(pt[0]), Number(pt[1])]),
  }));

  const tipovi = (mapa.pinTypes || mapa.tipovi || []).map((t) => ({
    Id: t.id || null,
    Naziv: t.naziv || "",
    Emoji: t.emoji || "📍",
    Boja: t.boja || "#333",
  }));

  const pinovi = (mapa.pins || mapa.pinovi || []).map((p) => ({
    Id: p.id || null,
    Opis: p.opis || "",
    TipId: p.tipId || "",
    Pozicija: Array.isArray(p.pozicija) ? p.pozicija.map(Number) : [],
    ZoneId: (p.zoneId ?? p.ZoneId ?? "") + "", // nikad null/undefined
  }));

  return {
    Id: mapa.id || mapa.Id || null,
    EventId: eventId,
    Zone: zone,
    Pinovi: pinovi,
    Tipovi: tipovi,
    Centar: (mapa.centar || mapa.Centar || [44.8125, 20.4612]).map(Number),
    Zoom: Number(mapa.zoom ?? mapa.Zoom ?? 16),
  };
}

async function callJson(method, url, body, headers) {
  const res = await fetch(url, {
    method,
    headers,
    body: JSON.stringify(body),
  });
  const text = await res.text(); // zbog debug-a čak i kad nema body-ja
  return { ok: res.ok, status: res.status, text };
}

export default function DogadjajMapaEditor() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  
  const fokusLokacija = location.state?.fokusLokacija; // [lat, lng] ako je poslato iz Prepravke
  const lokacijaOverride = location.state?.lokacijaNaziv;
  const [loading, setLoading] = useState(true);
  const [dogadjaj, setDogadjaj] = useState(null);
  const [mapaEditor, setMapaEditor] = useState(null);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState("");

  // učitaj događaj
  useEffect(() => {
    let abort = false;
    (async () => {
      try {
        setLoading(true);
        const res = await fetch(`${config.baseURL}/api/VratiDogadjajId/${id}`);
        if (!res.ok) throw new Error(await res.text());
        const data = await res.json();
        if (abort) return;

        setDogadjaj(data);

        const editorMap = toEditorMap(data.mapa || data.Mapa || {});
        const base = editorMap || {
          id: null,
          zones: [],
          pins: [],
          pinTypes: [],
          centar: [44.8125, 20.4612],
          zoom: 16,
        };

        // Ako je prosleđena fokus lokacija, samo prepiši centar (zone/pinovi ostaju)
        setMapaEditor(
          Array.isArray(fokusLokacija) && fokusLokacija.length === 2
            ? { ...base, centar: [Number(fokusLokacija[0]), Number(fokusLokacija[1])],zoom: 16 }
            : base
        );

        setErr("");
      } catch {
        if (!abort) setErr("Greška pri učitavanju mape.");
      } finally {
        if (!abort) setLoading(false);
      }
    })();
    return () => {
      abort = true;
    };
    // fokusLokacija namerno nije u deps da ne re-mountuje pri menjanju state-a
  }, [id]);

  // kanonska “server-side” verzija mape (za diff)
  const canonicalServerMap = useMemo(() => {
    if (!dogadjaj) return null;
    const editorShape = toEditorMap(dogadjaj.mapa || dogadjaj.Mapa || {});
    if (!editorShape) return null;
    return toApiMap(editorShape, dogadjaj.Id || dogadjaj.id || id);
  }, [dogadjaj, id]);

  const handleSave = async (mapFromEditor) => {
    try {
      setSaving(true);

      const idValue = dogadjaj?.Id || dogadjaj?.id || id;

      // spoji mapu iz child-a sa postojećim mapId (ako postoji)
      const merged = {
        ...mapFromEditor,
        id: mapaEditor?.id ?? null,
      };

      const newMapDto = toApiMap(merged, idValue);

      // 1) Ako nema realnih izmena → ne zovi API, samo nazad
      const oldStr = canonicalServerMap ? JSON.stringify(canonicalServerMap) : "";
      const newStr = JSON.stringify(newMapDto);
      if (oldStr && oldStr === newStr) {
        navigate(-1);
        return;
      }

      // 2) Sastavi telo dogadjaja (Id + Mapa + ostatak polja)
      const { Mapa: _drop1, mapa: _drop2, Id: _drop3, id: _drop4, ...rest } = dogadjaj || {};
      const body = { ...rest, Id: idValue, Mapa: newMapDto, ...(lokacijaOverride ? { Lokacija: lokacijaOverride } : {}), };

      const token = localStorage.getItem("token");
      const headers = {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      };

      // Pokušaj uobičajene rute:
      //  a) PUT /api/dogadjaj/{id}
      //  b) PUT /api/dogadjaj
      let resp = await callJson(
        "PUT",
        `${config.baseURL}/api/dogadjaj/${encodeURIComponent(idValue)}`,
        body,
        headers
      );
      if (!resp.ok && (resp.status === 404 || resp.status === 405)) {
        resp = await callJson("PUT", `${config.baseURL}/api/dogadjaj`, body, headers);
      }

      if (!resp.ok) {
        console.error("PUT /api/dogadjaj failed:", resp.text);
        // jasnija poruka za 404
        if (resp.status === 404) {
          throw new Error("Ruta za ažuriranje događaja nije pronađena (404). Proveri backend endpoint.");
        }
        throw new Error(resp.text || "Neuspešno ažuriranje događaja.");
      }

      // ako je vratio json – ažuriraj state (nije obavezno)
      try {
        const updated = resp.text ? JSON.parse(resp.text) : null;
        if (updated) setDogadjaj(updated);
      } catch {
        /* ignore parse */
      }

      setErr("");
      navigate(-1);
    } catch (e) {
      console.error(e);
      setErr(e?.message || "Greška pri čuvanju mape.");
      alert(e?.message || "Greška pri čuvanju mape ❌");
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <HederLogovan />

      <div className="main-1200 dme-wrap">
        <div className="dme-topbar">
          <button className="dme-btn secondary" onClick={() => navigate(-1)} disabled={saving}>
            ⬅ Nazad
          </button>
          <div className="dme-title">Izmena mape događaja</div>
          <div className="dme-actions">
            <span className={`dme-badge ${saving ? "saving" : "idle"}`}>
              {saving ? "Čuvam..." : "Spremno"}
            </span>
          </div>
        </div>

        {err && <div className="dme-alert">{err}</div>}

        {loading ? (
          <div className="dme-card">
            <CenteredLoader text="Učitavanje mape…" minHeight={240} />
          </div>
        ) : (
          <div className="dme-card">
            {mapaEditor ? (
              <MapaDogadjaja mapa={mapaEditor} onSave={handleSave} />
            ) : (
              <div className="dme-empty">Nema mape za ovaj događaj.</div>
            )}
          </div>
        )}
      </div>

      <Footer />
    </>
  );
}
