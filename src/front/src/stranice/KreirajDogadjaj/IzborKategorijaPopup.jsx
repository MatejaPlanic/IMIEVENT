import React, { useRef } from "react";
import "./IzborKategorijaPopup.css";

export default function IzborKategorijaPopup({
  otvoren,
  onZatvori,
  kategorije,
  izabrane,
  setIzabrane,
  onSacuvaj
}) {
  const ref = useRef();

  if (!otvoren) return null;

  function toggleKategorija(k) {
    if (izabrane.includes(k))
      setIzabrane(izabrane.filter(x => x !== k));
    else
      setIzabrane([...izabrane, k]);
  }

  function toggleGrupa(cats) {
    const sviSelektovani = cats.every(cat => izabrane.includes(cat));
    if (sviSelektovani) {
      // deselektuj sve iz grupe
      setIzabrane(izabrane.filter(x => !cats.includes(x)));
    } else {
      // selektuj sve iz grupe (dodaj one koje nemamo)
      setIzabrane([
        ...izabrane,
        ...cats.filter(x => !izabrane.includes(x))
      ]);
    }
  }

  function isGrupaChecked(cats) {
    return cats.length > 0 && cats.every(cat => izabrane.includes(cat));
  }

  function clickOverlay(e) {
    if (e.target === ref.current) onZatvori();
  }

  return (
    <div className="popup-overlay" ref={ref} onMouseDown={clickOverlay}>
      <div className="popup-modal" tabIndex={0}>
        <div className="popup-title">Izaberi kategorije</div>
        <div className="popup-cats">
          {Object.entries(kategorije).map(([group, cats]) => (
            <div key={group} className="popup-cat-group">
              {/* Grupni checkbox ili samo ime grupe */}
              {cats.length > 0 ? (
                <div
                  className="popup-cat-group-title-row"
                  onClick={() => toggleGrupa(cats)}
                  style={{
                    display: "flex", alignItems: "center",
                    gap: 7, fontSize: 16, fontWeight: 600, color: "#7689bb",
                    marginBottom: 5, cursor: "pointer", userSelect: "none"
                  }}
                >
                  <input
                    type="checkbox"
                    checked={isGrupaChecked(cats)}
                    readOnly
                    style={{
                      accentColor: "#4A628A",
                      width: 17, height: 17, marginRight: 4, cursor: "pointer"
                    }}
                    tabIndex={-1}
                  />
                  <span>{group}</span>
                </div>
              ) : (
                <div className="popup-cat-group-title">{group}</div>
              )}
              <div className="popup-cat-list">
                {/* Za "Drugo" (ili praznu grupu) */}
                {cats.length === 0 && group === "Drugo" && (
                  <label className="popup-cat-label" key="Drugo">
                    <input
                      type="checkbox"
                      checked={izabrane.includes("Drugo")}
                      onChange={() => toggleKategorija("Drugo")}
                    />
                    <span>Drugo</span>
                  </label>
                )}
                {cats.map(k => (
                  <label className="popup-cat-label" key={k}>
                    <input
                      type="checkbox"
                      checked={izabrane.includes(k)}
                      onChange={() => toggleKategorija(k)}
                    />
                    <span>{k}</span>
                  </label>
                ))}
              </div>
            </div>
          ))}
        </div>
        <div className="popup-actions">
          <button onClick={onZatvori} className="popup-btn gray">Otkaži</button>
          <button onClick={onSacuvaj} className="popup-btn blue">Sačuvaj</button>
        </div>
      </div>
    </div>
  );
}
