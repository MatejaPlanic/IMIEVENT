import React from 'react';
import HederLogovan from "../../komponente/HederLogovan";
import Footer from "../../komponente/Footer";
import { CiLocationOn } from "react-icons/ci";
import { FaCalendarAlt } from "react-icons/fa";
import { IoTicketOutline } from "react-icons/io5";
import { IoMdPricetag } from "react-icons/io";
import { RiDeleteBin6Line } from "react-icons/ri";
import { useNavigate } from 'react-router-dom';
import './Kasa.css';

const karte = [
  {
    id: 1,
    naziv: "Koncert",
    lokacija: "Knežev Arsenal",
    datum: "26˙28 Jun",
    tip: "Regular 3-Day ticket",
    cena: 3000,
    slika: "https://images.unsplash.com/photo-1542751110-97427bbecf20"
  },
  {
    id: 2,
    naziv: "Koncert",
    lokacija: "Knežev Arsenal",
    datum: "26˙28 Jun",
    tip: "Regular 3-Day ticket",
    cena: 3000,
    slika: "https://images.unsplash.com/photo-1542751110-97427bbecf20"
  }
];

export default function Korpa() {
  const ukupno = karte.reduce((acc, karta) => acc + karta.cena, 0);
  const navigate = useNavigate();

  return (
    <div className='app-root'>
        <HederLogovan/>
    <div className='sadrzaj'>
    <div className="korpa-container">
        <h2 className="korpa-naslov">
            <span className="korpa-strelica" onClick={() => window.history.back()}>&larr;</span> Vaša Korpa:
        </h2>
      
      <div className="karte-lista">
        {karte.map((karta) => (
          <div className="karta" key={karta.id}>
            <img src={karta.slika} alt="Događaj" />
            <div className="info">
              <button className="karta-delete-btn">
                <RiDeleteBin6Line size={24} color='black' />
              </button>
              <h3>{karta.naziv}</h3>
              <p><CiLocationOn size={24} /> {karta.lokacija}</p>
              <p><FaCalendarAlt size={24} /> {karta.datum}</p>
              <p><IoTicketOutline size={24} /> {karta.tip}</p>
              <p><IoMdPricetag size={24}/> {karta.cena} din.</p>
            </div>
          </div>
        ))}
      </div>

      <div className="ukupno-sekcija">
        <span>Ukupno za plaćanje:</span>
        <strong>{ukupno.toLocaleString()} din.</strong>
      </div>

      <button className="plati-dugme" onClick={() => navigate('/placanje')}>Plati</button>
    </div>
    </div>
    <Footer/>
    </div>
  );
}
