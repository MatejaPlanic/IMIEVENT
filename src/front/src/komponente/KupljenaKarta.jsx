import React from 'react';
import './KupljenaKarta.css';
import kartaSlika from './arsenal.jpg'; 

const KupljenaKarta = ({
  ime,
  brojNarudzbenice,
  datum,
  vreme,
  sediste,
  sektor
}) => {
  return (
    <div className="karta-container">
      <div className="karta">
        <div className="karta-info">
          <div className="karta-tbl">
            <div className="kolona1">
                <div>
                    <p>Naziv</p>
                    <strong>{ime}</strong>
                </div>
                <div>
                    <p>Kupac</p>
                    <strong>{datum}</strong>
                </div>
                <div>
                    <p>Sektor</p>
                    <strong>{sektor}</strong>
                </div>
            </div>
            <div className="kolona2">
                <div>
                    <p>Broj narudžbenice</p>
                    <strong>{brojNarudzbenice}</strong>
                </div>
                <div>
                    <p>Vreme</p>
                    <strong>{vreme}</strong>
                </div>
                <div>
                    <p>Sediste</p>
                    <strong>{sediste}</strong>
                </div>
            </div>
          </div>

          <div className="karta-barcode">
            <div className="barcode" />
          </div>
        </div>

        <div className="karta-slika-container">
          <img src={kartaSlika} alt="Arsenal Fest" className="karta-slika" />
          <div className="karta-naslov">
            <strong>Arsenal Fest 2023</strong>
            <p>Nov 15 2023 – Hala jezero, Kragujevac</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default KupljenaKarta;






