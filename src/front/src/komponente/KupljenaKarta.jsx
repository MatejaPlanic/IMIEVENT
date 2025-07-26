import React from 'react';
import './KupljenaKarta.css';
import kartaSlika from './arsenal.jpg'; 

const KupljenaKarta = ({
  ime,
  brojNarudzbenice,
  datum,
  vreme,
  sediste,
  sektor,
  slika
}) => {
  console.log(slika);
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
                    <p>Datum</p>
                    <strong>{sektor}</strong>
                </div>
            </div>
            <div className="kolona2">
                <div>
                    <p>Broj narudžbenice</p>
                    <strong>{brojNarudzbenice}</strong>
                </div>
                <div>
                    <p>Lokacija</p>
                    <strong>{vreme}</strong>
                </div>
                <div>
                    <p>Vreme</p>
                    <strong>{sediste}</strong>
                </div>
            </div>
          </div>

       
        </div>

        <div className="karta-slika-container">
          <img src={slika} alt="Arsenal Fest" className="karta-slika" />
          <div className="karta-naslov">
           
          </div>
        </div>
      </div>
    </div>
  );
};

export default KupljenaKarta;






