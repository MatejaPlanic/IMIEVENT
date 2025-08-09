import React from 'react';
import './KupljenaKarta.css';
import kartaSlika from './arsenal.jpg'; 


const KupljenaKarta = ({
  nazivDogadjaja,
  imeKupca,
  emailKupca,
  lokacija,
  datumPocetka,
  datumKraja,
  narudzbenicaId,
  cena
}) => {
  return (
    <div className="karta-kupovine">
      <div className="gornji-red">
        <h3 className="naziv-dogadjaja">{nazivDogadjaja}</h3>
        <div className="cena">{cena} RSD</div>
      </div>
      <div className="detalji">
        <p><strong>Ime kupca:</strong> {imeKupca}</p>
        <p><strong>Email:</strong> {emailKupca}</p>
        <p><strong>Lokacija:</strong> {lokacija}</p>
        <p><strong>Datum početka:</strong> {datumPocetka}</p>
        <p><strong>Datum kraja:</strong> {datumKraja}</p>
        <p><strong>ID narudžbenice:</strong> #{narudzbenicaId}</p>
      </div>
    </div>
  );
};


export default KupljenaKarta;






