import React from 'react';
import './KupljenaKarta.css';
import kartaSlika from './arsenal.jpg'; 

const KupljenaKarta = () => {
  return (
    <div className="karta-container">
      <div className="karta">
        <div className="karta-info">
          <div className="karta-tbl">
            <div className="kolona">
                <div>
                    <p>Ime</p>
                    <strong>Mateja Planić</strong>
                </div>
                <div>
                    <p>Datum</p>
                    <strong>15. Novembar 2023</strong>
                </div>
                <div>
                    <p>Ime</p>
                    <strong>Zapadni</strong>
                </div>
            </div>
            <div className="kolona">
                <div>
                    <p>Broj narudžbenice</p>
                    <strong>CLD09738PL</strong>
                </div>
                <div>
                    <p>Vreme</p>
                    <strong>21:00 h</strong>
                </div>
                <div>
                    <p>Sediste</p>
                    <strong>23</strong>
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






