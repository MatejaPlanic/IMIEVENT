import React from 'react';
import './KreiranaKarta.css';

const KreiranaKarta = ({ naziv, cena, datumOd,datumDo, vremeOd, vremeDo }) => {
  return (
    <div className="karta-container">
      <div className="karta-header">
        <span className="karta-naziv">{naziv}</span>
        <span className="karta-cena">Cena: {cena} RSD</span>
      </div>
      <div className="karta-vreme">
        <div className="datum">Datum: {datumOd} - {datumDo}</div>
        <div className="vreme">Vreme: {vremeOd} - {vremeDo}</div>
      </div>
    </div>
  );
};

export default KreiranaKarta;
