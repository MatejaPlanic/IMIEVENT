import React from "react";
import "./KreiranaKarta.css";

const KreiranaKarta = ({ naziv = "", cena, sesije, usluge }) => {
  // Fallbackovi da nikad ne mapiramo preko undefined
  const safeSesije = Array.isArray(sesije) ? sesije : [];
  const safeUsluge = Array.isArray(usluge) ? usluge : [];

  // Lep prikaz cene: ako je 0 ili prazno -> "Besplatno"
  const isFree =
    cena === 0 ||
    cena === "0" ||
    cena === "" ||
    cena === null ||
    cena === undefined;
  const cenaText = isFree ? "Besplatno" : `${cena} RSD`;

  return (
    <div className="karta-container">
      {/* Header: naziv i cena */}
      <div className="karta-header">
        <h3 className="karta-naziv">{naziv}</h3>
        <span className="karta-cena">{cenaText}</span>
      </div>

      {/* Sesije */}
      {safeSesije.length > 0 && (
        <div className="karta-sesije">
          {safeSesije.map((sesija, index) => (
            <div key={index} className="karta-sesija">
              <div className="sesija-red">
                <span className="icon">📅</span>
                <span>
                  {sesija?.datumPocetka}
                  {sesija?.datumKraja ? ` - ${sesija.datumKraja}` : ""}
                </span>
              </div>
              <div className="sesija-red">
                <span className="icon">⏰</span>
                <span>
                  {sesija?.vremePocetka} - {sesija?.vremeKraja}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* (Opcionalno) Izabrane usluge za kartu, ako ih proslediš */}
      {safeUsluge.length > 0 && (
        <div className="karta-usluge">
          <div className="karta-usluge-naslov">Usluge uz kartu:</div>
          <div className="karta-usluge-lista">
            {safeUsluge.map((u, i) => {
              // Pokušaj da nađeš labelu bez obzira na oblik objekta
              const label = u?.naziv || u?.Naziv || u?.name || `Usluga ${i + 1}`;
              return (
                <span key={i} className="karta-usluga-chip">
                  {label}
                </span>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default KreiranaKarta;
