import HederLogovan from "../../komponente/HederLogovan"
import Footer from "../../komponente/Footer";
import Strelica from "./strelica.png";
import "./Usluge.css";
import React, { useState, useEffect } from "react";
import Traka from "../../komponente/TrakaUsluge";
import { useStep } from './StepContext';
import NextButton from '../../komponente/Dugme';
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
const gradovi = [ "Beograd",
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
  "Drugo"
];

function Usluge() {
  const { currentStep, uslugaPodaci, setUslugaPodaci } = useStep();
  const navigate = useNavigate();
  const [datum, setDatum] = useState("");
  const [vremePocetno, setVremePocetno] = useState("");
  const [vremeKrajnje, setVremeKrajnje] = useState("");
  const [izabraneKategorije, setIzabraneKategorije] = useState(uslugaPodaci.Kategorije || []);
  const [popupOtvoren, setPopupOtvoren] = useState(false);


  useEffect(() => {
    if (izabraneKategorije.length > 0) {
      setUslugaPodaci(prev => ({ ...prev, Kategorije: izabraneKategorije }));
    }
  }, [izabraneKategorije]);


  const toggleKategorija = (kategorija) => {
  setIzabraneKategorije(prev =>
    prev.includes(kategorija)
      ? prev.filter(k => k !== kategorija)
      : [...prev, kategorija]
  );
};

  const removeKategorija = (kategorija) => {
    setIzabraneKategorije(prev => prev.filter(k => k !== kategorija));
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setUslugaPodaci(prev => ({ ...prev, [name]: value }));
  };

  const handleAddSesija = () => {
    if (datum && vremePocetno && vremeKrajnje) {
      const novaSesija = {
        datum,
        vremePocetno,
        vremeKrajnje
      };
       setUslugaPodaci(prev => ({
        ...prev,
        nizSesija: [...(prev.nizSesija || []), novaSesija]
      }));
      setDatum("");
      setVremePocetno("");
      setVremeKrajnje("");
    }
  };

  const handleRemoveSesija = (index) => {
   setUslugaPodaci(prev => ({
            ...prev,
            nizSesija: prev.nizSesija.filter((_, i) => i !== index)
        }));
  };

  const validate = () => {
    const { naziv, lokacija } = uslugaPodaci;
    if (!naziv || !lokacija || uslugaPodaci.nizSesija.length === 0) {
      alert("Molimo popunite sva obavezna polja označena zvezdicom i dodajte makar jednu sesiju.");
      return false;
    }
    setUslugaPodaci(prev=>({
      ...prev,Kategorije: izabraneKategorije
    }));
    return true;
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

  const isValid = datum && vremePocetno && vremeKrajnje;

  return (
    <>
      <HederLogovan />
      <div id="gornji-deo">
        <div id="kreiraj-dogadjaj">
          <img src={Strelica} id="strelica" onClick={() => navigate(-1)} />
          <p id="tekst-dogadjaj">Kreiraj svoju uslugu</p>
        </div>
        <Traka />
      </div>

      <div id="forma-usluge">
        <h2 className="sekcija-naslov">Opis usluge</h2>
        <div className="forma-red">
          <label className="label-levo">Naziv Usluge <span className="zvezdica">*</span></label>
          <input
            className="input-siroki"
            type="text"
            name="naziv"
            placeholder="Unesite naziv vašeg događaja"
            value={uslugaPodaci.naziv}
            onChange={handleChange}
          />
        </div>

          <div className="forma-red">
          <label className="label-levo">Kategorije <span className="zvezdica">*</span></label>
          <input
            className="input-siroki"
            type="text"
            readOnly
            value={izabraneKategorije.join(", ")}
            placeholder="Izaberite kategorije"
            onClick={() => setPopupOtvoren(true)}
          />
        </div>
        
    

        <h2 className="sekcija-naslov">Datum i vreme</h2>
        <div className="forma-red">
          <label className="label-levo">Sesije <span className="zvezdica">*</span></label>

          <div className="flex-datum-vreme">
            <div className="mini-blok">
              <label>Početan datum <span className="zvezdica">*</span></label>
              <input type="date" value={datum} onChange={(e) => setDatum(e.target.value)} />
            </div>
            <div className="mini-blok">
              <label>Početno vreme <span className="zvezdica">*</span></label>
              <input type="time" value={vremePocetno} onChange={(e) => setVremePocetno(e.target.value)} />
            </div>
            <div className="mini-blok">
              <label>Završno vreme <span className="zvezdica">*</span></label>
              <input type="time" value={vremeKrajnje} onChange={(e) => setVremeKrajnje(e.target.value)} />
            </div>
            <button
              className="btn-add"
              aria-label="Dodaj sesiju"
              onClick={handleAddSesija}
              disabled={!isValid}
            >
              +
            </button>
          </div>
        </div>

         {uslugaPodaci.nizSesija.length > 0 && (
            <div className="prikaz-cena-usluge">
              {uslugaPodaci.nizSesija.map((d, i) => (
                <p key={i} onClick={() => handleRemoveSesija(i)}>
                  {d.datum} / {d.vremePocetno} / {d.vremeKrajnje}
                </p>
              ))}
            </div>
          )}

        <h2 className="sekcija-naslov">Lokacija</h2>
        <div className="forma-red">
          <label className="label-levo">Gde se nalazi vaša usluga <span className="zvezdica">*</span></label>
         
          <select
            className="input-siroki"
            name="lokacija"
            value={uslugaPodaci.lokacija}
            onChange={handleChange}
          >
            <option value="" disabled>Izaberite lokaciju</option> 
           { gradovi.map((grad) =>(
            <option value={grad}>{grad}</option>
            ))}
          </select>

        </div>

        <h2 className="sekcija-naslov">Dodatne Informacije</h2>
        <div className="forma-red">
          <label className="label-levo">Opis Usluge</label>
          <textarea
            className="textarea-siroka"
            placeholder="Ovde ostavljamo detaljan opis događaja"
            name="opis"
            value={uslugaPodaci.opis}
            onChange={handleChange}
          ></textarea>
        </div>

        <div id="dugme-nastavi">
          <NextButton onValidate={validate} nextPage={'/cene-usluge'} />
        </div>
      </div>
      <IzborKategorijaPopup
        otvoren={popupOtvoren}
        onZatvori={() => setPopupOtvoren(false)}
        kategorije={kategorije}
        izabrane={izabraneKategorije}
        setIzabrane={setIzabraneKategorije}
        onSacuvaj={() => setPopupOtvoren(false)}
      />
      <Footer />
    </>
  );
}

export default Usluge;
