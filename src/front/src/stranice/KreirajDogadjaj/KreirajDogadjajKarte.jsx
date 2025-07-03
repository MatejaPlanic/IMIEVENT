import React, { useState } from "react";
import HederLogovan from "../../komponente/HederLogovan";
import Footer from "../../komponente/Footer";
import { IoTicketOutline } from "react-icons/io5";
import { FiPlusCircle } from "react-icons/fi";
import free from "./FreeIcon.png";
import "./KreirajDogadjajKarte.css";

export default function KreirajDogadjajKarte() {
  const [tipKarte, setTipKarte] = useState("placena");
  const [karta, setKarta] = useState({
    naziv: "",
    cena: "",
    datum: "",
    vreme: "",
  });

  const handleKartaChange = (e) => {
    setKarta({ ...karta, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    alert("Sačuvano!");
  };

  return (
    <div className="karte-page">
      <HederLogovan />
      <div className="karte-bg">
        <div className="karte-content">
          {/* Naslov */}
          <div className="karte-title-row">
            <button className="karte-back">&larr;</button>
            <h1 className="karte-title">Kreiraj svoj događaj</h1>
          </div>

          {/* Progress bar */}
          <div className="karte-progressbar">
            <div className="progress-item">
              <div className="progress-circle">1</div>
              <span className="progress-label">Opis</span>
            </div>
            <div className="progress-line"></div>
            <div className="progress-item">
              <div className="progress-circle">2</div>
              <span className="progress-label">Resursi</span>
            </div>
            <div className="progress-line"></div>
            <div className="progress-item active">
              <div className="progress-circle">3</div>
              <span className="progress-label">Karte</span>
            </div>
            <div className="progress-line"></div>
            <div className="progress-item">
              <div className="progress-circle">4</div>
              <span className="progress-label">Mediji</span>
            </div>
          </div>

          {/* Izaberite tip karte */}
          <div className="karte-type-section">
            <div className="karte-type-label">Izaberite tip karte koju želite da pravite</div>
            <div className="karte-type-row">
              {/* Plaćena karta */}
              <div
                className={`karte-type-card${tipKarte === "placena" ? " active" : ""}`}
                onClick={() => setTipKarte("placena")}
                tabIndex={0}
              >
                <div className="karte-type-ikonica">
                  <IoTicketOutline size={60} color="#4363ad" />
                </div>
                <div className="karte-type-title">Plaćena karta</div>
                <div className="karte-type-desc">Prodaja ulaznica za tvoj događaj</div>
              </div>
              {/* Besplatna karta */}
              <div
                className={`karte-type-card${tipKarte === "besplatna" ? " active" : ""}`}
                onClick={() => setTipKarte("besplatna")}
                tabIndex={0}
              >
                <div className="karte-type-ikonica">
                  <img src={free} alt="Besplatna karta" className="karte-type-ikonica-img" />
                </div>
                <div className="karte-type-title">Besplatan ulazak</div>
                <div className="karte-type-desc">Događaj bez naplate karata</div>
              </div>
            </div>
          </div>

          {/* Napravite karte za prodaju */}
          {tipKarte === "placena" && (
            <form onSubmit={handleSubmit} className="karte-sale-form">
              <div className="karte-sale-section">
                <div className="karte-sale-label">Napravite karte za prodaju</div>
                <div className="karte-sale-list">
                  <div className="karte-sale-item">
                    <div className="karte-sale-row">
                      <input
                        className="karte-sale-input"
                        type="text"
                        name="naziv"
                        placeholder="Prva bina - stage"
                        value={karta.naziv}
                        onChange={handleKartaChange}
                      />
                      <input
                        className="karte-sale-input"
                        type="number"
                        min={0}
                        name="cena"
                        placeholder="2800 RSD"
                        value={karta.cena}
                        onChange={handleKartaChange}
                      />
                    </div>
                    <div className="karte-sale-row">
                      <input
                        className="karte-sale-input"
                        type="date"
                        name="datum"
                        value={karta.datum}
                        onChange={handleKartaChange}
                      />
                      <input
                        className="karte-sale-input"
                        type="time"
                        name="vreme"
                        value={karta.vreme}
                        onChange={handleKartaChange}
                      />
                      <button
                        type="button"
                        className="karte-sale-add"
                        title="Dodaj još jednu kartu"
                      >
                        <FiPlusCircle size={22} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
              <div className="form-btn-row right">
                <button type="submit" className="submit-btn big">
                  Sačuvaj i nastavi
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
      <Footer />
    </div>
  );
}
