import HederLogovan from "../../komponente/HederLogovan";
import Footer from "../../komponente/Footer";
import Strelica from "./strelica.png";
import "./Usluge.css";
import React, { useState, useEffect } from "react";
import Traka from "../../komponente/TrakaUsluge";
import { useStep } from './StepContext';
import { useNavigate } from "react-router-dom";
import IzborKategorijaPopup from "../KreirajDogadjaj/IzborKategorijaPopup";

const kategorije = {
  "Kreativne i umetničke": [
    "Fotografisanje",
    "Dizajn",
    "Umetničke radionice",
    "Šminkanje",
    "Frizura"
  ],
  "Profesionalne": [
    "Programiranje",
    "Konsalting",
    "Pisanje",
    "Prevod",
    "Pravno savetovanje",
    "Edukacija i časovi"
  ],
  "Kućne usluge": [
    "Čišćenje",
    "Popravke",
    "Selidbe",
    "Vrtlarstvo"
  ],
  "Organizacija događaja": [
    "Dekoracije",
    "Ketering",
    "DJ",
    "Bend",
    "Iznajmljivanje prostora"
  ],
  "Osobne usluge": [
    "Negovatelji",
    "Šetanje pasa",
    "Čuvanje dece",
    "Masaža",
    "Relaksacija"
  ],
  "Drugo": []
};

const gradovi = [
  "Beograd", "Novi Sad", "Niš", "Kragujevac", "Subotica", "Zrenjanin",
  "Pančevo", "Čačak", "Novi Pazar", "Kraljevo", "Smederevo", "Leskovac",
  "Užice", "Valjevo", "Vranje", "Šabac", "Požarevac", "Sombor",
  "Pirot", "Zaječar", "Drugo"
];

function Usluge() {
  const { currentStep, uslugaPodaci, setUslugaPodaci } = useStep();
  const navigate = useNavigate();
  const [izabraneKategorije, setIzabraneKategorije] = useState(uslugaPodaci.Kategorije || []);
  const [popupOtvoren, setPopupOtvoren] = useState(false);

  // Dodatna stanja za greške
  const [nazivError, setNazivError] = useState("");
  const [kategorijaError, setKategorijaError] = useState("");
  const [lokacijaError, setLokacijaError] = useState("");
  const [opisError, setOpisError] = useState("");

  useEffect(() => {
    if (izabraneKategorije.length > 0) {
      setUslugaPodaci(prev => ({ ...prev, Kategorije: izabraneKategorije }));
    }
  }, [izabraneKategorije, setUslugaPodaci]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setUslugaPodaci(prev => ({ ...prev, [name]: value }));
    
    // Clear the error message when the user starts typing
    if (name === "naziv") setNazivError("");
    if (name === "lokacija") setLokacijaError("");
    if (name === "opis") setOpisError("");
  };

  const handleNext = (e) => {
    e.preventDefault();
    let isValid = true;
    
    // Resetovanje grešaka
    setNazivError("");
    setKategorijaError("");
    setLokacijaError("");
    setOpisError("");

    // Validacija Naziva
    if (!uslugaPodaci.naziv || uslugaPodaci.naziv.trim() === "") {
      setNazivError("Naziv usluge je obavezno polje.");
      isValid = false;
    }

    // Validacija Kategorija
    if (izabraneKategorije.length === 0) {
      setKategorijaError("Morate izabrati barem jednu kategoriju.");
      isValid = false;
    }

    // Validacija Lokacije
    if (!uslugaPodaci.lokacija || uslugaPodaci.lokacija === "") {
      setLokacijaError("Lokacija je obavezno polje.");
      isValid = false;
    }

    // Validacija Opisa
    if (!uslugaPodaci.opis || uslugaPodaci.opis.trim() === "") {
      setOpisError("Opis usluge je obavezno polje.");
      isValid = false;
    }

    if (isValid) {
      navigate('/cene-usluge');
    }
  };

  useEffect(() => {
    for (let i = 1; i <= 4; i++) {
      const step = document.getElementById(`step-${i}`);
      const label = document.getElementById(`label-${i}`);
      const bullet = document.getElementById(`bullet-${i}`);
      if (step && label && bullet) {
        if (i <= currentStep) step.classList.add("active");
        else step.classList.remove("active");
      }
    }

    const progress = document.getElementById("progress-line");
    if (progress) {
      const percent = ((currentStep) / 4) * 100;
      progress.style.width = `${percent}%`;
    }
  }, [currentStep]);

  return (
    <>
      <HederLogovan />
      <div id="gornji-deo">
        <div id="kreiraj-dogadjaj">
          <img src={Strelica} id="strelica" onClick={() => navigate(-1)} alt="Strelica za nazad" />
          <p id="tekst-dogadjaj">Kreiraj svoju uslugu</p>
        </div>
        <Traka />
      </div>

      <div id="forma-usluge">
        <h2 className="sekcija-naslov">Opis usluge</h2>
        <div className="forma-red">
          <label className="label-levo">Naziv Usluge <span className="zvezdica-usluga">*</span></label>
          <input
            className="input-siroki"
            type="text"
            name="naziv"
            placeholder="Unesite naziv vaše usluge"
            value={uslugaPodaci.naziv}
            onChange={handleChange}
          />
          {nazivError && (
            <div className="error-message">{nazivError}</div>
          )}
        </div>

        <div className="forma-red">
          <label className="label-levo">Kategorije <span className="zvezdica-usluga">*</span></label>
          <input
            className="input-siroki"
            type="text"
            readOnly
            value={izabraneKategorije.join(", ")}
            placeholder="Izaberite kategorije"
            onClick={() => {
              setPopupOtvoren(true);
              setKategorijaError("");
            }}
          />
          {kategorijaError && (
            <div className="error-message">{kategorijaError}</div>
          )}
        </div>

        <h2 className="sekcija-naslov">Lokacija</h2>
        <div className="forma-red">
          <label className="label-levo">Gde se nalazi vaša usluga <span className="zvezdica-usluga">*</span></label>
          <select
            className="input-siroki"
            name="lokacija"
            value={uslugaPodaci.lokacija}
            onChange={handleChange}
          >
            <option value="" disabled>Izaberite lokaciju</option>
            {gradovi.map((grad) => (
              <option value={grad} key={grad}>{grad}</option>
            ))}
          </select>
          {lokacijaError && (
            <div className="error-message">{lokacijaError}</div>
          )}
        </div>

        <h2 className="sekcija-naslov">Dodatne Informacije</h2>
        <div className="forma-red">
          <label className="label-levo">Opis Usluge <span className="zvezdica-usluga">*</span></label>
          <textarea
            className="textarea-siroka"
            placeholder="Ovde ostavljamo detaljan opis usluge"
            name="opis"
            value={uslugaPodaci.opis}
            onChange={handleChange}
          ></textarea>
          {opisError && (
            <div className="error-message">{opisError}</div>
          )}
        </div>

        <div id="dugme-nastavi">
          <button onClick={handleNext} className="NextButton">
            Sačuvaj i nastavi
          </button>
        </div>
      </div>
      <IzborKategorijaPopup
        otvoren={popupOtvoren}
        onZatvori={() => setPopupOtvoren(false)}
        kategorije={kategorije}
        izabrane={izabraneKategorije}
        setIzabrane={setIzabraneKategorije}
        onSacuvaj={() => {
          setPopupOtvoren(false);
          if (izabraneKategorije.length > 0) {
            setKategorijaError("");
          }
        }}
      />
      <Footer />
    </>
  );
}

export default Usluge;