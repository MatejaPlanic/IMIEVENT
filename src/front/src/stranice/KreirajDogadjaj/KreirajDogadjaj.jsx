import React, { useState } from "react";
import HederLogovan from "../../komponente/HederLogovan";
import Footer from "../../komponente/Footer";
import { useNavigate } from "react-router-dom";
import { FiCalendar, FiClock, FiPlusCircle, FiTrash2, FiMapPin, FiCheckCircle } from "react-icons/fi";
import { useDogadjaj } from "./DogadjajContext";
import "./KreirajDogadjaj.css";

export default function KreirajDogadjaj() {
  const navigate = useNavigate();
  const { dogadjaj, updateField, updateSesije } = useDogadjaj();

  // Lokalni state za novu sesiju (inputi)
  const [novaSesija, setNovaSesija] = useState({
    datum: "",
    vremePocetka: "",
    vremeKraja: ""
  });

  // Dodavanje nove sesije u Context
  function handleAddSesija() {
    if (!novaSesija.datum || !novaSesija.vremePocetka) return;
    const nova = {
      Datum: novaSesija.datum,
      VremePocetka: novaSesija.vremePocetka,
      VremeKraja: novaSesija.vremeKraja
    };
    updateSesije([...(dogadjaj.Sesije || []), nova]);
    setNovaSesija({ datum: "", vremePocetka: "", vremeKraja: "" });
  }

  // Brisanje bilo koje sesije
  function handleRemoveSesija(idx) {
    const nove = dogadjaj.Sesije.filter((_, i) => i !== idx);
    updateSesije(nove);
  }

  function handleNext(e) {
    e.preventDefault();
    // Ovde možeš dodati validaciju po želji
    navigate("/kreiraj-dogadjaj-resursi");
  }

  return (
    <div className="app-root">
      <div className="kreirajdogadjaj-page">
        <HederLogovan />
        <div className="kreirajdogadjaj-bg">
          <div className="kreirajdogadjaj-content">
            {/* Naslov i strelica */}
            <div className="kreirajdogadjaj-title-row">
              <button className="kreirajdogadjaj-back" onClick={() => navigate(-1)}>&larr;</button>
              <h1 className="kreirajdogadjaj-title">Kreiraj svoj događaj</h1>
            </div>
            {/* PROGRESS BAR */}
            <div className="kreirajdogadjaj-progressbar">
              <div className="progress-item active">
                <div className="progress-circle">1</div>
                <span className="progress-label">Opis</span>
              </div>
              <div className="progress-line"></div>
              <div className="progress-item">
                <div className="progress-circle">2</div>
                <span className="progress-label">Resursi</span>
              </div>
              <div className="progress-line"></div>
              <div className="progress-item">
                <div className="progress-circle">3</div>
                <span className="progress-label">Karte</span>
              </div>
              <div className="progress-line"></div>
              <div className="progress-item">
                <div className="progress-circle">4</div>
                <span className="progress-label">Mediji</span>
              </div>
            </div>
            <form className="kreirajdogadjaj-form" onSubmit={handleNext}>
              {/* OPIS DOGAĐAJA */}
              <div className="formcard">
                <div className="formcard-title">Opis događaja</div>
                <div className="form-row">
                  <div className="form-col">
                    <label>Naziv događaja <span className="required">*</span></label>
                    <input
                      type="text"
                      name="naziv"
                      value={dogadjaj.Naziv}
                      onChange={e => updateField("Naziv", e.target.value)}
                      placeholder="Unesite naziv vašeg događaja"
                      required
                    />
                  </div>
                  <div className="form-col">
                    <label>Kategorija događaja <span className="required">*</span></label>
                    <input
                      type="text"
                      name="kategorija"
                      value={dogadjaj.Kategorija}
                      onChange={e => updateField("Kategorija", e.target.value)}
                      placeholder="Izaberite kategoriju"
                      required
                    />
                  </div>
                </div>
              </div>
              {/* DATUM I VREME (više sesija) */}
              <div className="formcard">
                <div className="formcard-title blue-title">Datum i vreme</div>
                <div className="datetime-card">
                  <div className="datetime-header-row">
                    <label className="datetime-label">Sesije<span className="required">*</span></label>
                  </div>
                  {/* Prikaz već dodatih sesija */}
                  {dogadjaj.Sesije && dogadjaj.Sesije.length > 0 &&
                    dogadjaj.Sesije.map((sesija, i) => (
                      <div key={i} className="datetime-row">
                        <div className="datetime-field">
                          <input type="date" value={sesija.Datum} disabled />
                        </div>
                        <div className="datetime-field">
                          <input type="time" value={sesija.VremePocetka} disabled />
                        </div>
                        <div className="datetime-field">
                          <input type="time" value={sesija.VremeKraja} disabled />
                        </div>
                        <button
                          type="button"
                          className="datetime-remove-btn"
                          onClick={() => handleRemoveSesija(i)}
                        >
                          <FiTrash2 />
                        </button>
                      </div>
                    ))
                  }
                  {/* Novi unos sesije */}
                  <div className="datetime-row">
                    <div className="datetime-field">
                      <div className="input-icon-wrap">
                        <FiCalendar className="input-icon" />
                        <input
                          type="date"
                          name="datum"
                          value={novaSesija.datum}
                          onChange={e => setNovaSesija(s => ({ ...s, datum: e.target.value }))}
                          placeholder="Početan datum"
                        />
                      </div>
                    </div>
                    <div className="datetime-field">
                      <div className="input-icon-wrap">
                        <FiClock className="input-icon" />
                        <input
                          type="time"
                          name="vremePocetka"
                          value={novaSesija.vremePocetka}
                          onChange={e => setNovaSesija(s => ({ ...s, vremePocetka: e.target.value }))}
                          placeholder="Početno vreme"
                        />
                      </div>
                    </div>
                    <div className="datetime-field">
                      <div className="input-icon-wrap">
                        <FiClock className="input-icon" />
                        <input
                          type="time"
                          name="vremeKraja"
                          value={novaSesija.vremeKraja}
                          onChange={e => setNovaSesija(s => ({ ...s, vremeKraja: e.target.value }))}
                          placeholder="Završno vreme"
                        />
                      </div>
                    </div>
                    <div className="datetime-plus">
                      <button type="button" className="plus-btn" tabIndex={-1} onClick={handleAddSesija}>
                        <FiPlusCircle />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
              {/* LOKACIJA */}
              <div className="formcard">
                <div className="formcard-title">Lokacija</div>
                <div className="form-row">
                  <div className="form-col">
                    <label>
                      Gde će se vaš događaj održati <span className="required">*</span>
                    </label>
                    <select
                      name="lokacija"
                      value={dogadjaj.Lokacija}
                      onChange={e => updateField("Lokacija", e.target.value)}
                      required
                    >
                      <option value="">Izaberite lokaciju</option>
                      <option value="Kragujevac">Kragujevac</option>
                      <option value="Beograd">Beograd</option>
                      <option value="Niš">Niš</option>
                      <option value="Novi Sad">Novi Sad</option>
                      <option value="Drugo">Drugo</option>
                    </select>
                  </div>
                </div>
                {/* MODERNA KARTICA ZA MAPU */}
                <div className="map-feature-card">
                  <button
                    type="button"
                    className="map-feature-btn"
                    onClick={() => navigate("/kreiraj-mapu")}
                  >
                    <FiMapPin style={{ marginRight: 8, marginBottom: -2 }} />
                    {dogadjaj.Mapa ? "Izmeni mapu događaja" : "Dodaj mapu događaja"}
                  </button>
                  {dogadjaj.Mapa &&
                    <span className="map-saved-status">
                      <FiCheckCircle style={{ color: "#27c66d", marginRight: 5, marginBottom: -2 }} />
                      Sačuvano
                    </span>
                  }
                </div>
              </div>
              {/* DODATNE INFORMACIJE */}
              <div className="formcard">
                <div className="formcard-title">Dodatne informacije</div>
                <div className="form-row">
                  <div className="form-col">
                    <label>Opis događaja <span className="required">*</span></label>
                    <textarea
                      name="opis"
                      value={dogadjaj.Opis}
                      onChange={e => updateField("Opis", e.target.value)}
                      placeholder="Ovde ostavljamo detaljan opis događaja"
                      rows={4}
                      required
                    />
                  </div>
                </div>
              </div>
              <div className="form-btn-row right">
                <button type="submit" className="submit-btn big">
                  Sačuvaj i nastavi
                </button>
              </div>
            </form>
          </div>
        </div>
        <Footer />
      </div>
    </div>
  );
}
