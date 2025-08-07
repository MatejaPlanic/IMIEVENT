import React from 'react';
import './KreiranaKarta.css';

const KreiranaKarta = ({ naziv, cena, sesije }) => {
  return (
    <div className="karta-container">
      {/* Header: naziv i cena */}
      <div className="karta-header">
        <h3 className="karta-naziv"><b/>{naziv}</h3>
        <span className="karta-cena">{cena} RSD</span>
      </div>

      {/* Sesije: ispod headera */}
      <div className="karta-sesije">
        {sesije.map((sesija, index) => (
          <div key={index} className="karta-sesija">
            <div className="sesija-red">
              <span className="icon">📅</span>
              <span>{sesija.datumPocetka}{sesija.datumKraja ? ` - ${sesija.datumKraja}` : ""}</span>
            </div>
            <div className="sesija-red">
              <span className="icon">⏰</span>
              <span>{sesija.vremePocetka} - {sesija.vremeKraja}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default KreiranaKarta;
