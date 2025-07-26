import React, { useState } from "react";
import "./IzborKategorijaPopup.css";

export default function IzborKategorijaPopup({
  otvoren,
  onZatvori,
  kategorije,
  izabrane,
  setIzabrane
}) {
  const [lokalnoIzabrane, setLokalnoIzabrane] = useState([...izabrane]);

  function toggleKategorija(naziv) {
  if (jeGlavnaKategorija(naziv)) {
    const podkategorije = kategorije[naziv];

    if (lokalnoIzabrane.includes(naziv)) {
      // Ako je glavna već čekirana → izbaci glavnu i sve njene podkategorije
      setLokalnoIzabrane(prev =>
        prev.filter(k => k !== naziv && !podkategorije.includes(k))
      );
    } else {
      // Dodaj glavnu, ali izbaci njene podkategorije (ali ne i druge glavne)
      setLokalnoIzabrane(prev =>
        [...prev.filter(k => !podkategorije.includes(k)), naziv]
      );
    }
  } else {
    // Klik na podkategoriju → izbaci njenu glavnu ako je čekirana
    const pripadaGlavnoj = Object.entries(kategorije).find(([_, pod]) => pod.includes(naziv))?.[0];
    setLokalnoIzabrane(prev => {
      const bezGlavne = pripadaGlavnoj ? prev.filter(k => k !== pripadaGlavnoj) : prev;
      return prev.includes(naziv)
        ? bezGlavne.filter(k => k !== naziv)
        : [...bezGlavne, naziv];
    });
  }
}



  function jePodkategorija(kategorije, naziv) {
    return Object.values(kategorije).some(pod => pod.includes(naziv));
  }

  function jeGlavnaKategorija(naziv) {
    return Object.keys(kategorije).includes(naziv);
  }

  function handleSacuvaj() {
    setIzabrane(lokalnoIzabrane);
    onZatvori();
  }

  if (!otvoren) return null;

  return (
    <div className="popup-overlay">
      <div className="popup-kategorije">
        <h2>Izaberite kategorije</h2>
        <div className="kategorije-lista">
          {Object.entries(kategorije).map(([glavna, pod]) => (
            <div key={glavna} className="kategorija-grupa">
              <label>
                <input
                  type="checkbox"
                  checked={lokalnoIzabrane.includes(glavna)}
                  onChange={() => toggleKategorija(glavna)}
                />
                <strong>{glavna}</strong>
              </label>
              {!lokalnoIzabrane.includes(glavna) && (
                <div className="podkategorije">
                  {pod.map(p => (
                    <label key={p}>
                      <input
                        type="checkbox"
                        checked={lokalnoIzabrane.includes(p)}
                        onChange={() => toggleKategorija(p)}
                      />
                      {p}
                    </label>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
        <div className="popup-btns">
          <button onClick={handleSacuvaj}>Sačuvaj</button>
          <button onClick={onZatvori}>Otkaži</button>
        </div>
      </div>
    </div>
  );
}
