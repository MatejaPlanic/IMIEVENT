import React, { useState } from "react";
import HederLogovan from "../../komponente/HederLogovan";
import Footer from "../../komponente/Footer";
import { useNavigate } from "react-router-dom";
import { FiCalendar, FiClock, FiPlusCircle } from "react-icons/fi";
import "./KreirajDogadjaj.css";

export default function KreirajDogadjaj() {
  const [form, setForm] = useState({
    naziv: "",
    kategorija: "",
    datum: "",
    vremePocetka: "",
    vremeKraja: "",
    lokacija: "",
    opis: ""
  });

  const handleChange = e => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = e => {
    e.preventDefault();
    alert("Događaj sačuvan!");
  };

  return (
    <div className="app-root">
    <div className="kreirajdogadjaj-page">
      <HederLogovan />
      <div className="kreirajdogadjaj-bg">
        <div className="kreirajdogadjaj-content">
          {/* Naslov i strelica */}
          <div className="kreirajdogadjaj-title-row">
            <button className="kreirajdogadjaj-back">&larr;</button>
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

          <form className="kreirajdogadjaj-form" onSubmit={handleSubmit}>
            {/* OPIS DOGAĐAJA */}
            <div className="formcard">
              <div className="formcard-title">Opis događaja</div>
              <div className="formcard-content">
                <div className="form-row">
                  <div className="form-col">
                    <label>Naziv događaja <span className="required">*</span></label>
                    <input
                      type="text"
                      name="naziv"
                      value={form.naziv}
                      onChange={handleChange}
                      placeholder="Unesite naziv vašeg događaja"
                      required
                    />
                  </div>
                  <div className="form-col">
                    <label>Kategorija događaja <span className="required">*</span></label>
                    <input
                      type="text"
                      name="kategorija"
                      value={form.kategorija}
                      onChange={handleChange}
                      placeholder="Izaberite kategoriju"
                      required
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* DATUM I VREME */}
            <div className="formcard">
              <div className="formcard-title blue-title">Datum i vreme</div>
              <div className="formcard-content">
                <div className="datetime-card">
                  <div className="datetime-header-row">
                    <label className="datetime-label">Sesije<span className="required">*</span></label>
                  </div>
                  <div className="datetime-row">
                    <div className="datetime-field">
                      <div className="input-icon-wrap">
                        <FiCalendar className="input-icon" />
                        <input
                          type="date"
                          name="datum"
                          value={form.datum}
                          onChange={handleChange}
                          required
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
                          value={form.vremePocetka}
                          onChange={handleChange}
                          required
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
                          value={form.vremeKraja}
                          onChange={handleChange}
                          placeholder="Završno vreme"
                        />
                      </div>
                    </div>
                    <div className="datetime-plus">
                      <button type="button" className="plus-btn" tabIndex={-1}>
                        <FiPlusCircle />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* LOKACIJA */}
            <div className="formcard">
              <div className="formcard-title">Lokacija</div>
              <div className="formcard-content">
                <div className="form-row">
                  <div className="form-col">
                    <label>Gde će se vaš događaj održati <span className="required">*</span></label>
                    <select
                      name="lokacija"
                      value={form.lokacija}
                      onChange={handleChange}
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
              </div>
            </div>

            {/* DODATNE INFORMACIJE */}
            <div className="formcard">
              <div className="formcard-title">Dodatne informacije</div>
              <div className="formcard-content">
                <div className="form-row">
                  <div className="form-col">
                    <label>Opis događaja <span className="required">*</span></label>
                    <textarea
                      name="opis"
                      value={form.opis}
                      onChange={handleChange}
                      placeholder="Ovde ostavljamo detaljan opis događaja"
                      rows={4}
                      required
                    />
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
        </div>
      </div>
      <Footer />
      </div>
    </div>
  );
}
