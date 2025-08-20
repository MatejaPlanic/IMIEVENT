import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./PopupLista.css";

const API = (window?.APP_API_URL || "").replace(/\/$/, "");

function pickImage(item) {
  return (
    item.slikaBase64 ||
    item.slika ||
    item.slikaDogadjaja ||
    item.SlikaDogadjaja ||
    null
  );
}

function pickNaziv(item) {
  return item.naziv || item.nazivDogadjaja || item.nazivKarte || "Bez naziva";
}

function pickLokacija(item) {
  return item.lokacijaDogadjaja || item.lokacija || "";
}

function pickId(item) {
  return item.id || item._id || item.Id || item.ID || "";
}

export default function PopupLista({ open, onClose, mode, username, userId }) {
  const [loading, setLoading] = useState(false);
  const [items, setItems] = useState([]);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    if (!open) return;

    setLoading(true);
    setError("");

    
    const endpoints = {
      dogadjajiByUser: (u, id) =>
        `${API}/api/Dogadjaj/korisnik/${encodeURIComponent(u || id)}`,
      uslugeByUser: (u, id) =>
        `${API}/api/Usluga/korisnik/${encodeURIComponent(u || id)}`
    };

    const url =
      mode === "dogadjaji"
        ? endpoints.dogadjajiByUser(username, userId)
        : endpoints.uslugeByUser(username, userId);

    fetch(url)
      .then(async (r) => {
        if (!r.ok) throw new Error(await r.text());
        return r.json();
      })
      .then((data) => setItems(Array.isArray(data) ? data : []))
      .catch((e) => setError(e.message || "Greška"))
      .finally(() => setLoading(false));
  }, [open, mode, username, userId]);

  if (!open) return null;

  return (
    <div className="popup-overlay" onClick={onClose}>
      <div className="popup-box" onClick={(e) => e.stopPropagation()}>
        <div className="popup-header">
          <h3>{mode === "dogadjaji" ? "Kreirani događaji" : "Kreirane usluge"}</h3>
          <button className="close-btn" onClick={onClose}>✕</button>
        </div>

        {loading && <div className="popup-state">Učitavam…</div>}
        {error && !loading && <div className="popup-error">{error}</div>}

        {!loading && !error && (
          <div className="popup-grid">
            {items.map((it) => {
              const id = pickId(it);
              const href = mode === "dogadjaji" ? `/dogadjaj/${id}` : `/usluga/${id}`;
              const img = pickImage(it);
              const naziv = pickNaziv(it);
              const lok = pickLokacija(it);

              return (
                <div
                  key={id}
                  className="popup-card"
                  onClick={() => navigate(href)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => (e.key === "Enter" ? navigate(href) : null)}
                >
                  {img ? (
                    <img
                      className="popup-card-img"
                      src={img.startsWith("data:") ? img : `data:image/png;base64,${img}`}
                      alt={naziv}
                    />
                  ) : (
                    <div className="popup-card-placeholder">Bez slike</div>
                  )}
                  <div className="popup-card-body">
                    <div className="popup-card-title">{naziv}</div>
                    {lok && <div className="popup-card-sub">{lok}</div>}
                  </div>
                </div>
              );
            })}

            {!items.length && (
              <div className="popup-state">Nema stavki za prikaz.</div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
