import React from 'react';
import './KupljenaKarta.css';
import kartaSlika from './arsenal.jpg'; 

const KupljenaKarta = ({
  nazivDogadjaja,
  brojNarudzbenice,
  Kupac,
  Lokacija,
  Datum=[],
  vreme=[],
  slika
}) => {

  return (
    <div className="karta-container">
      <div className="karta">
        <div className="karta-info">
          <div className="karta-tbl">
            <div className="kolona1">
                <div>
                    <p>Naziv</p>
                    <strong>{nazivDogadjaja}</strong>
                </div>
                <div>
                    <p>Kupac</p>
                    <strong>{Kupac}</strong>
                </div>
                <div>
                    <p>Datum pocetka</p>
                    <strong>{Datum[0]}</strong>
                </div>
            </div>
            <div className="kolona2">
                <div>
                    <p>Broj narudžbenice</p>
                    <strong>{brojNarudzbenice}</strong>
                </div>
                <div>
                    <p>Lokacija</p>
                    <strong>{Lokacija}</strong>
                </div>
                <div>
                    <p>Datum Kraja</p>
                    <strong>{Datum[Datum.length-1]}</strong>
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






