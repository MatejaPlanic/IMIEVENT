import React, { useState } from "react";
import "./SearchBar.css";
import lupa from "./slike/lupa.png";
import lokacija from "./slike/lokacija.png";
import strelica from "./slike/strelica.png";

// Pripazite da imate ove slike u `slike` direktorijumu, ili ih zamenite font-awesome ikonicama

function SearchBar({ onChangeSearch, onLocationChange }) {
  const [dropdownOtvoren, setDropdownOtvoren] = useState(false);
  const [trenutnaLokacija, setTrenutnaLokacija] = useState("Lokacija");

  const gradovi = [
    "Beograd",
    "Novi Sad",
    "Niš",
    "Kragujevac",
    "Subotica",
    "Zrenjanin",
    "Pančevo",
    "Čačak",
    "Novi Pazar",
    "Kraljevo",
    "Smederevo",
    "Leskovac",
    "Užice",
    "Valjevo",
    "Vranje",
    "Šabac",
    "Požarevac",
    "Sombor",
    "Pirot",
    "Zaječar",
    "Drugo",
  ];

  const handleChange = (e) => {
    onChangeSearch(e.target.value);
  };

  const handleLokacijaOdabir = (grad) => {
    setTrenutnaLokacija(grad);
    setDropdownOtvoren(false); // Zatvori dropdown nakon odabira
    if (onLocationChange) {
      onLocationChange(grad === "Lokacija" ? "" : grad);
    }
  };

  return (
    <div className="search-bar-container">

      <div className="search-bar">
        <div className="search-icon" aria-hidden="true">
          <img className="sb-icon sb-icon-search" src={lupa} alt="" />
        </div>
        <input
          type="text"
          placeholder="Pretraži događaje..."
          className="search-input"
          aria-label="Pretraži događaje"
          onChange={handleChange}
        />

        <div className="location-dropdown-wrapper">
          <div
            className="location-display"
            onClick={() => setDropdownOtvoren(!dropdownOtvoren)}
            role="button"
            tabIndex={0}
          >
            <img className="sb-icon sb-icon-location" src={lokacija} alt="" />
            <span>{trenutnaLokacija}</span>
            <img id="strelica-searchbar" className={`sb-icon sb-icon-caret ${dropdownOtvoren ? 'rotate' : ''}`} src={strelica} alt="" />
          </div>

          {dropdownOtvoren && (
            <div className="location-dropdown">
              <div
                key="default"
                className="dropdown-item"
                onClick={() => handleLokacijaOdabir("Lokacija")}
              >
                Lokacija
              </div>
              {gradovi.map((grad) => (
                <div
                  key={grad}
                  className="dropdown-item"
                  onClick={() => handleLokacijaOdabir(grad)}
                >
                  {grad}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default SearchBar;