import React, { useEffect, useState } from "react";
import "./PopupLista.css";

const API = "http://localhost:5167";


function idOf(x) {
  return x?.id || x?._id || x?.Id || x?.ID || "";
}
function titleOf(x) {
  return x?.naziv || x?.nazivDogadjaja || x?.nazivResursa || "Bez naziva";
}
function subOf(x) {
  return x?.lokacijaDogadjaja || x?.lokacija || x?.opis || "";
}
function imgOf(x) {
  const b64 = x?.slikaBase64 || x?.slikaDogadjaja || x?.SlikaDogadjaja || null;
  if (!b64) return null;
  return b64.startsWith("data:") ? b64 : `data:image/png;base64,${b64}`;
}


async function callJson(url, method = "GET", body) {
  const res = await fetch(url, {
    method,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${sessionStorage.getItem("token") || ""}`,
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  const text = await res.text();
  const data = text
    ? (() => {
        try {
          return JSON.parse(text);
        } catch {
          return text;
        }
      })()
    : null;

  if (!res.ok)
    throw new Error(typeof data === "string" ? data : data?.message || "Greška");

  return data;
}

export default function PopupLista({ open, onClose, mode, korisnikId }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open || !korisnikId) return;

    (async () => {
      setLoading(true);
      setError("");
      setItems([]);

      try {
        let url = "";
        let key = "";

        if (mode === "dogadjaji") {
          url = `${API}/api/SaljiDogadjaje/filtrirani`;
          key = "dogadjaji";
        } else {
          url = `${API}/api/SaljiResurse/filtrirani`;
          key = "resursi";
        }

        const data = await callJson(url, "POST", {
          korisnikId,
          strana: 1,
          velicina: 100,
        });

        // backend nekad vraća {dogadjaji:[...]} a nekad samo [...]
        const list = Array.isArray(data?.[key])
          ? data[key]
          : Array.isArray(data)
          ? data
          : [];

        setItems(list);
      } catch (e) {
        setError(e.message || "Greška");
      } finally {
        setLoading(false);
      }
    })();
  }, [open, mode, korisnikId]);

  if (!open) return null;

  const goTo = (id) => {
    const href = mode === "dogadjaji" ? `/dogadjaj/${id}` : `/usluga/${id}`;
    window.location.href = href;
  };

  return (
    <div className="pp-overlay" onClick={onClose}>
      <div className="pp-box" onClick={(e) => e.stopPropagation()}>
        <div className="pp-head">
          <h3>
            {mode === "dogadjaji" ? "Kreirani događaji" : "Kreirani resursi"}
          </h3>
          <button className="pp-close" onClick={onClose}>
            ✕
          </button>
        </div>

        {loading && <div className="pp-state">Učitavam…</div>}
        {error && !loading && <div className="pp-err">{error}</div>}

        {!loading && !error && (
          <div className="pp-grid">
            {items.length === 0 && (
              <div className="pp-state">Nema stavki.</div>
            )}

            {items.map((x, i) => {
              const id = idOf(x) || i;
              return (
                <div
                  key={id}
                  className="pp-card"
                  onClick={() => goTo(idOf(x))}
                >
                  {imgOf(x) ? (
                    <img className="pp-img" src={imgOf(x)} alt={titleOf(x)} />
                  ) : (
                    <div className="pp-ph">Bez slike</div>
                  )}
                  <div className="pp-body">
                    <div className="pp-title">{titleOf(x)}</div>
                    {subOf(x) && <div className="pp-sub">{subOf(x)}</div>}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
