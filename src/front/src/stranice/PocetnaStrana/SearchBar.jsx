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
      <p className="subtitle">Najbolji događaji na jednom mestu</p>

      <div className="search-bar">
        <div className="search-icon">
          <img src={lupa} style={{ width: "30px", height: "30px" }} />
        </div>
        <input
          type="text"
          placeholder="Pretraži događaje..."
          className="search-input"
          onChange={handleChange}
        />

        <div className="location-dropdown-wrapper">
          <div
            className="location-display"
            onClick={() => setDropdownOtvoren(!dropdownOtvoren)}
          >
            <img
              src={lokacija}
              style={{ width: "20px", height: "25px", marginRight: "20px" }}
            />
            <span>{trenutnaLokacija}</span>
            <img
              id="strelica-searchbar"
              src={strelica}
              style={{ width: "20px", height: "15px", marginLeft: "10px" }}
              className={dropdownOtvoren ? "rotate" : ""}
            />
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