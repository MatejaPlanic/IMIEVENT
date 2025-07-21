import React, { useEffect } from 'react';
import HederLogovan from "../../komponente/HederLogovan";
import Footer from "../../komponente/Footer";
import { CiLocationOn } from "react-icons/ci";
import { FaCalendarAlt } from "react-icons/fa";
import { IoTicketOutline } from "react-icons/io5";
import { IoMdPricetag } from "react-icons/io";
import { RiDeleteBin6Line } from "react-icons/ri";
import { useNavigate } from 'react-router-dom';
import { useState } from 'react';
import './Kasa.css';


export default function Korpa() {
  const [karte,setKarte] = useState( [
  {
    id: 1,
    naziv: "Koncert",
    lokacija: "Knežev Arsenal",
    datum: "26˙28 Jun",
    tip: "Regular 3-Day ticket",
    kolicina:4,
    cena: 3000,
    slika: "https://images.unsplash.com/photo-1542751110-97427bbecf20"
  },
  {
    id: 2,
    naziv: "Koncert",
    lokacija: "Knežev Arsenal",
    datum: "26˙28 Jun",
    tip: "Regular 3-Day ticket",
    kolicina:3,
    cena: 3000,
    slika: "https://images.unsplash.com/photo-1542751110-97427bbecf20"
  }
]);

const [stanje,setStanje] = useState(0);
const [ukupno,setUkupno] = useState(0);
  useEffect(() => {
  const u = karte.reduce((suma, karta) => suma + karta.cena * karta.kolicina, 0);
  setUkupno(u);
  })
  const navigate = useNavigate();
  
  const povecaj = (id) => {
    setKarte(prev =>
      prev.map(karta =>
        karta.id === id ? { ...karta, kolicina: karta.kolicina + 1 } : karta
      )
    );
  };

  const smanji = (id) => {
    setKarte(prev =>
      prev.map(karta =>
        karta.id === id
          ? { ...karta, kolicina: karta.kolicina > 0 ? karta.kolicina - 1 : 0 }
          : karta
      )
    );
  };


  return (
    <div className='app-root'>
        <HederLogovan/>
    <div className='sadrzaj'>
    <div className="korpa-container">
        <h2 className="korpa-naslov">
            <span className="korpa-strelica" onClick={() => window.history.back()}>&larr;</span> Vaša Korpa:
        </h2>
      
      <div className="karte-lista">
        <table className='tabelaKasa'>
            <thead>
              <tr className='glava'>
              <th>Naziv</th>
              <th>cena</th>
              <th>Kolicina</th>
              <th>Ukupno</th>
              </tr>
            </thead>
            {karte.map((karta) => (
              <tbody>
                <tr>
                <td>
                  <div className='Artikal'>
                    
                  <img src={karta.slika} alt="aaa" />
                  <div className='tekst'>
                  <h3>{karta.naziv}</h3>
                  <p>{karta.tip}</p>
                  </div>
                  </div>
                </td>
                <td>{karta.cena}</td>
                <td><div className="brojac-container">
     <div key={karta.id} className="kartaa-red">
         
          <div className="brojac-container">
            <button onClick={() => smanji(karta.id)} className="brojac-btn" id='manje'>−</button>
            <span className="brojac-broj">{karta.kolicina}</span>
            <button onClick={() => povecaj(karta.id)} className="brojac-btn" id='povecaj'>＋</button>
          </div>
        </div>
    </div></td>
                <td>{karta.kolicina*karta.cena} RSD</td>
                </tr>
              </tbody>
          ))}
          </table>
        
      </div>

      <div className="ukupno-sekcija">
        <span>Ukupno za plaćanje:</span>
        <strong>{ukupno} din.</strong>
      </div>

      <button className="plati-dugme" onClick={() => navigate('/placanje')}>Plati</button>
    </div>
    </div>
    <Footer/>
    </div>
  );
}
