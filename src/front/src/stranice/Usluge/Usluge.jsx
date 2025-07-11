import HederLogovan from "../../komponente/HederLogovan"
import Footer from "../../komponente/Footer";
import Strelica from "./strelica.png";
import "./Usluge.css";
import React, { useState, useEffect } from "react";
import Traka from "../../komponente/TrakaUsluge";
import { useStep } from './StepContext';
import NextButton from '../../komponente/Dugme';
import { useNavigate } from "react-router-dom";

const kategorije = {
  "Hrana": ["Ketering", "Piće", "Specijaliteti"],
  "Lokacija": ["Na otvorenom", "Sala", "Hotel", "Konferencijska soba"],
  "Oprema": ["Razglas", "Rasveta", "Šatori", "Projekcija"],
  "Ljudski resursi": ["Voditelj", "DJ", "Animatori", "Bezbednost"],
  "Dogadjaj": ["Festival", "Sajam", "Koncert", "Radionica"],
  "Drugo": []
};


function Usluge() {
  const { currentStep, uslugaPodaci, setUslugaPodaci } = useStep();
  const navigate = useNavigate();
  const [datum, setDatum] = useState("");
  const [vremePocetno, setVremePocetno] = useState("");
  const [vremeKrajnje, setVremeKrajnje] = useState("");
  const [izabraneKategorije, setIzabraneKategorije] = useState(uslugaPodaci.Kategorije || []);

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
        <label className="label-levo">Kategorija</label>
        <div className="dropdown-kategorije">
          <div className="tagovi-container">
            {izabraneKategorije.map(k => (
              <span className="tag" key={k}>
                {k} <button onClick={() => removeKategorija(k)}>×</button>
              </span>
            ))}
          </div>
          <div className="dropdown-lista">
            {Object.entries(kategorije).map(([glavna, podkategorije]) => (
            <div
              key={glavna}
              className={`kategorija-grupa ${glavna === "Drugo" ? "drugo-izdvojeno" : ""}`}
            >
                {podkategorije.length > 0 ? (
                  <>
                    <strong>{glavna}</strong>
                    {podkategorije.map(pod => (
                      <label key={pod} className="checkbox-label">
                        <input
                          type="checkbox"
                          checked={izabraneKategorije.includes(pod)}
                          onChange={() => toggleKategorija(pod)}
                        />
                        {pod}
                      </label>
                    ))}
                  </>
                ) : (
                  <label className="checkbox-label">
                    <input
                      type="checkbox"
                      checked={izabraneKategorije.includes(glavna)}
                      onChange={() => toggleKategorija(glavna)}
                    />
                    <strong>{glavna}</strong>
                  </label>
                )}
              </div>
            ))}

          </div>
        </div>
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
            <option>Beograd</option>
            <option>Novi Sad</option>
            <option>Niš</option>
            <option>Kragujevac</option>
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

      <Footer />
    </>
  );
}

export default Usluge;
