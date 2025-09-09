import React, { useState, useEffect } from "react";
import HederLogovan from "../../komponente/HederLogovan";
import Footer from "../../komponente/Footer";
import { useNavigate, useLocation } from "react-router-dom";
import {
  FiCalendar,
  FiClock,
  FiPlusCircle,
  FiTrash2,
  FiMapPin,
  FiCheckCircle,
} from "react-icons/fi";
import IzborKategorijaPopup from "./IzborKategorijaPopup";
import { useDogadjaj } from "./DogadjajContext";
import "./KreirajDogadjaj.css";
import config from "../../config";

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

const LOKACIJE_KOORDINATE = {
  Beograd: [44.8125, 20.4612],
  "Novi Sad": [45.255, 19.845],
  Niš: [43.3209, 21.8958],
  Kragujevac: [44.0128, 20.911],
  Subotica: [46.1003, 19.6657],
  Zrenjanin: [45.3836, 20.3991],
  Pančevo: [44.8708, 20.6403],
  Čačak: [43.8914, 20.3497],
  "Novi Pazar": [43.1367, 20.5122],
  Kraljevo: [43.7244, 20.687],
  Smederevo: [44.6636, 20.9275],
  Leskovac: [42.9981, 21.9461],
  Užice: [43.8546, 19.8488],
  Valjevo: [44.2751, 19.898],
  Vranje: [42.5514, 21.8956],
  Šabac: [44.7503, 19.6906],
  Požarevac: [44.6213, 21.1878],
  Sombor: [45.7742, 19.1121],
  Pirot: [43.1531, 22.5859],
  Zaječar: [43.9036, 22.2736],
  Drugo: [44.8125, 20.4612],
};

const kategorijeOpcije = {
  Muzika: ["Koncerti", "Festivali", "Klubovi", "Klasika"],
  "Sport i rekreacija": ["Utakmice", "Turniri", "Trke", "Planinarenje"],
  "Edukacija i karijera": [
    "Konferencije",
    "Radionice",
    "Seminari",
    "Umrežavanje",
  ],
  "Umetnost i kultura": ["Pozorište", "Izložbe", "Film", "Balet"],
  "Zabava i noćni život": ["Žurke", "Kvizovi", "Karaoke", "Standup"],
  Drugo: [],
};

function getKoordinateZaLokaciju(lokacija) {
  if (!lokacija || !(lokacija in LOKACIJE_KOORDINATE)) {
    return LOKACIJE_KOORDINATE["Beograd"];
  }
  return LOKACIJE_KOORDINATE[lokacija];
}
function minDateString() {
  const today = new Date();
  return today.toISOString().slice(0, 10);
}
function maxDateString() {
  const now = new Date();
  const y = now.getFullYear() + 5;
  // ograniči do kraja te godine
  return `${y}-12-31`;
}
function pad(n) {
  return n < 10 ? "0" + n : n;
}
function nowTimeString() {
  const now = new Date();
  return `${pad(now.getHours())}:${pad(now.getMinutes())}`;
}

export default function KreirajDogadjaj() {
  const navigate = useNavigate();
  const location = useLocation();
  const { dogadjaj, updateField, updateSesije } = useDogadjaj();

  // KATEGORIJE - glavno i privremeno stanje (da se pamti tek na sacuvaj)
  const [izabraneKategorije, setIzabraneKategorije] = useState(
    dogadjaj.Kategorija || []
  );
  const [privremeneKategorije, setPrivremeneKategorije] = useState(
    dogadjaj.Kategorija || []
  );
  const [popupOtvoren, setPopupOtvoren] = useState(false);

  // Dodatna stanja za greške
  const [nazivError, setNazivError] = useState("");
  const [kategorijaError, setKategorijaError] = useState("");
  const [lokacijaError, setLokacijaError] = useState("");
  const [opisError, setOpisError] = useState("");

  // --- LOKALNO STANJE LOKACIJE (da mapa uvek uzme NAJSVEŽIJI izbor) ---
  const [lokacijaLocal, setLokacijaLocal] = useState(dogadjaj.Lokacija || "");
  useEffect(() => {
    // ako lokacija u kontekstu bude izmenjena spolja, osveži lokalno
    setLokacijaLocal(dogadjaj.Lokacija || "");
  }, [dogadjaj.Lokacija]);

  function otvoriKategorijePopup() {
    setPrivremeneKategorije(izabraneKategorije);
    setPopupOtvoren(true);
  }
  function sacuvajKategorije() {
    setIzabraneKategorije(privremeneKategorije);
    updateField("Kategorija", privremeneKategorije);
    setPopupOtvoren(false);
  }

  // DATUM I SESIJE (NIJE DIRANO)
  const [novaSesija, setNovaSesija] = useState({
    datumPocetka: "",
    vremePocetka: "",
    datumKraja: "",
    vremeKraja: "",
  });
  const [sesijaError, setSesijaError] = useState("");

  useEffect(() => {
    if (
      location.state &&
      (!dogadjaj.Mapa ||
        JSON.stringify(dogadjaj.Mapa) !== JSON.stringify(location.state))
    ) {
      updateField("Mapa", location.state);
    }
    // eslint-disable-next-line
  }, [location.state]);

  async function handleAddSesija() {
    // NIJE DIRANO
    setSesijaError("");
    const { datumPocetka, vremePocetka, datumKraja, vremeKraja } = novaSesija;

    if (!datumPocetka || !vremePocetka || !datumKraja || !vremeKraja) {
      setSesijaError("Morate uneti sve datume i vremena.");
      return;
    }

    const pocetak = new Date(`${datumPocetka}T${vremePocetka}`);
    const kraj = new Date(`${datumKraja}T${vremeKraja}`);

    if (kraj < pocetak) {
      setSesijaError("Vreme kraja ne može biti pre vremena početka.");
      return;
    }

    try {
      const response = await fetch(`${config.baseURL}/api/ProveriDatum`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          datumPocetka,
          vremePocetka,
          datumKraja,
          vremeKraja,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        setSesijaError(errorData.poruka || "Greška pri validaciji sesije.");
        return;
      }

      const result = await response.json();

      updateSesije([
        ...(dogadjaj.Sesije || []),
        {
          DatumPocetka: result.sesija.datumPocetka.split("T")[0],
          VremePocetka: result.sesija.vremePocetka,
          DatumKraja: result.sesija.datumKraja.split("T")[0],
          VremeKraja: result.sesija.vremeKraja,
        },
      ]);

      setNovaSesija({
        datumPocetka: "",
        vremePocetka: "",
        datumKraja: "",
        vremeKraja: "",
      });
    } catch (err) {
      setSesijaError("Greška u komunikaciji sa serverom.");
      console.error(err);
    }
  }

  function handleRemoveSesija(idx) {
    const nove = dogadjaj.Sesije.filter((_, i) => i !== idx);
    updateSesije(nove);
  }

  function handleNext(e) {
    e.preventDefault();
    let isValid = true;

    // Resetovanje grešaka
    setNazivError("");
    setKategorijaError("");
    setLokacijaError("");
    setOpisError("");

    // Validacija Naziva
    if (!dogadjaj.Naziv) {
      setNazivError("Naziv događaja je obavezno polje.");
      isValid = false;
    }

    // Validacija Kategorija
    if (izabraneKategorije.length === 0) {
      setKategorijaError("Morate izabrati barem jednu kategoriju.");
      isValid = false;
    }

    // Validacija Sesija
    if (!dogadjaj.Sesije || dogadjaj.Sesije.length === 0) {
      setSesijaError("Morate dodati barem jednu sesiju.");
      isValid = false;
    }

    // Validacija Lokacije
    if (!dogadjaj.Lokacija) {
      setLokacijaError("Lokacija je obavezno polje.");
      isValid = false;
    }

    // Validacija Opisa
    if (!dogadjaj.Opis) {
      setOpisError("Opis događaja je obavezno polje.");
      isValid = false;
    }

    if (isValid) {
      navigate("/kreiraj-dogadjaj-resursi");
    }
  }

  // >>> OVDE JE IZMENJENO: koristi najsvežiji izbor lokacije <<<
  function otvoriMapu() {
    const grad = lokacijaLocal || dogadjaj.Lokacija;
    const mapaState = {
      initialCenter: getKoordinateZaLokaciju(grad),
      initialZoom: dogadjaj.Mapa?.zoom || dogadjaj.Mapa?.initialZoom || 16,
      zones: dogadjaj.Mapa?.zones || [],
      pins: dogadjaj.Mapa?.pins || [],
      pinTypes: dogadjaj.Mapa?.pinTypes || [],
      // hint za ekr. mape da poštuje selektovanu lokaciju
      recenter: true,
      centerSource: "selectedCity",
    };
    navigate("/kreiraj-mapu", { state: mapaState });
  }

  // === UI ===
  return (
    <div className="app-root">
      <div className="kreirajdogadjaj-page">
        <HederLogovan />
        <div className="kreirajdogadjaj-bg">
          <div className="kreirajdogadjaj-content">
            <div className="kreirajdogadjaj-title-row">
              <button
                className="kreirajdogadjaj-back"
                onClick={() => navigate(-1)}
              >
                &larr;
              </button>
              <h1 className="kreirajdogadjaj-title">Kreiraj svoj događaj</h1>
            </div>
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
              <div className="formcard">
                <div className="formcard-title">Opis događaja</div>
                <div className="form-row">
                  <div className="form-col">
                    <label>
                      Naziv događaja <span className="required">*</span>
                    </label>
                    <input
                      type="text"
                      name="naziv"
                      value={dogadjaj.Naziv || ""}
                      onChange={(e) => updateField("Naziv", e.target.value)}
                      placeholder="Unesite naziv vašeg događaja"
                    />
                    {nazivError && (
                      <div className="error-message">{nazivError}</div>
                    )}
                  </div>
                  <div className="form-col">
                    <label>
                      Kategorija događaja <span className="required">*</span>
                    </label>
                    <input
                      type="text"
                      readOnly
                      value={izabraneKategorije.join(", ")}
                      onClick={otvoriKategorijePopup}
                      placeholder="Izaberite kategoriju"
                      style={{ cursor: "pointer", background: "#f6f6fa" }}
                    />
                    {kategorijaError && (
                      <div className="error-message">{kategorijaError}</div>
                    )}
                  </div>
                </div>
              </div>
              <div className="formcard">
                <div className="formcard-title blue-title">Datum i vreme</div>
                <div className="datetime-card">
                  <div className="datetime-header-row">
                    <label className="datetime-label">
                      Sesije<span className="required">*</span>
                    </label>
                  </div>

                  {dogadjaj.Sesije && dogadjaj.Sesije.length > 0 && (
                    <>
                      <div
                        className="sesija-heder"
                        style={{
                          marginBottom: 8,
                          fontWeight: "600",
                          color: "#333",
                        }}
                      >
                        <span style={{ marginRight: 12 }}>Datum početka</span>
                        <span style={{ marginRight: 12 }}>Vreme početka</span>
                        <span style={{ marginRight: 12 }}>Datum kraja</span>
                        <span style={{ marginLeft: 15 }}>Vreme kraja</span>
                      </div>
                      <div className="sesija-lista">
                        {dogadjaj.Sesije.map((sesija, i) => (
                          <div key={i} className="sesija-item">
                            <div className="sesija-info">
                              <span>
                                <FiCalendar className="icon" />{" "}
                                {sesija.DatumPocetka}
                              </span>
                              <span>
                                <FiClock className="icon" />{" "}
                                {sesija.VremePocetka}
                              </span>
                              <span>
                                <FiCalendar className="icon" />{" "}
                                {sesija.DatumKraja}
                              </span>
                              <span>
                                <FiClock className="icon" /> {sesija.VremeKraja}
                              </span>
                              <button
                                type="button"
                                className="sesija-remove-btn"
                                onClick={() => handleRemoveSesija(i)}
                                aria-label="Obriši sesiju"
                              >
                                <FiTrash2 />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </>
                  )}
                  <div className="datetime-row datetime-row-new">
                    <div className="datetime-field">
                      <div className="input-icon-wrap">
                        <FiCalendar className="input-icon" />
                        <input
                          type="date"
                          name="datumPocetka"
                          value={novaSesija.datumPocetka}
                          min={minDateString()}
                          max={maxDateString()}
                          onChange={(e) => {
                            setNovaSesija((s) => ({
                              ...s,
                              datumPocetka: e.target.value,
                              vremeKraja:
                                s.vremeKraja && s.vremeKraja < s.vremePocetka
                                  ? ""
                                  : s.vremeKraja,
                            }));
                            setSesijaError("");
                          }}
                          placeholder="Početni datum"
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
                          min={
                            novaSesija.datum === minDateString()
                              ? nowTimeString()
                              : undefined
                          }
                          onChange={(e) => {
                            setNovaSesija((s) => ({
                              ...s,
                              vremePocetka: e.target.value,
                              vremeKraja:
                                s.vremeKraja &&
                                e.target.value &&
                                s.vremeKraja < e.target.value
                                  ? ""
                                  : s.vremeKraja,
                            }));
                            setSesijaError("");
                          }}
                          placeholder="Početno vreme"
                        />
                      </div>
                    </div>
                    <div className="datetime-field">
                      <div className="input-icon-wrap">
                        <FiCalendar className="input-icon" />
                        <input
                          type="date"
                          name="datumKraja"
                          value={novaSesija.datumKraja}
                          min={novaSesija.datumPocetka || minDateString()}
                          max={maxDateString()}
                          onChange={(e) => {
                            setNovaSesija((s) => ({
                              ...s,
                              datumKraja: e.target.value,
                              vremeKraja:
                                s.vremeKraja && s.vremeKraja < s.vremePocetka
                                  ? ""
                                  : s.vremeKraja,
                            }));
                            setSesijaError("");
                          }}
                          placeholder="Krajnji datum"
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
                          min={novaSesija.vremePocetka || undefined}
                          onChange={(e) => {
                            setNovaSesija((s) => ({
                              ...s,
                              vremeKraja: e.target.value,
                            }));
                            setSesijaError("");
                          }}
                          placeholder="Završno vreme"
                        />
                      </div>
                    </div>
                    <div className="datetime-plus">
                      <button
                        type="button"
                        className="plus-btn"
                        tabIndex={-1}
                        onClick={handleAddSesija}
                        aria-label="Dodaj sesiju"
                        title="Dodaj sesiju"
                      >
                        <FiPlusCircle />
                      </button>
                    </div>
                  </div>
                  {sesijaError && (
                    <div className="error-message">{sesijaError}</div>
                  )}
                </div>
              </div>
              <div className="formcard">
                <div className="formcard-title">Lokacija</div>
                <div className="form-roww">
                  <div className="form-col">
                    <label>
                      Gde će se vaš događaj održati{" "}
                      <span className="required">*</span>
                    </label>
                    <select
                      name="lokacija"
                      value={lokacijaLocal}
                      onChange={(e) => {
                        setLokacijaLocal(e.target.value); // lokalno odmah
                        updateField("Lokacija", e.target.value); // i u kontekstu
                      }}
                    >
                      <option value="">Izaberite lokaciju</option>
                      {gradovi.map((grad) => (
                        <option value={grad} key={grad}>
                          {grad}
                        </option>
                      ))}
                    </select>
                    {lokacijaError && (
                      <div className="error-message">{lokacijaError}</div>
                    )}
                  </div>
                </div>
                <div className="map-feature-card">
                  <button
                    type="button"
                    className="map-feature-btn"
                    onClick={otvoriMapu}
                  >
                    <FiMapPin style={{ marginRight: 8, marginBottom: -2 }} />
                    {dogadjaj.Mapa
                      ? "Izmeni mapu događaja"
                      : "Dodaj mapu događaja"}
                  </button>
                  {dogadjaj.Mapa && (
                    <span className="map-saved-status">
                      <FiCheckCircle
                        style={{
                          color: "#27c66d",
                          marginRight: 5,
                          marginBottom: -2,
                        }}
                      />
                      Sačuvano
                    </span>
                  )}
                </div>
              </div>
              <div className="formcard">
                <div className="formcard-title">Dodatne informacije</div>
                <div className="form-roww">
                  <div className="form-col">
                    <label>
                      Opis događaja <span className="required">*</span>
                    </label>
                    <textarea
                      name="opis"
                      value={dogadjaj.Opis || ""}
                      onChange={(e) => updateField("Opis", e.target.value)}
                      placeholder="Ovde ostavljamo detaljan opis događaja"
                      rows={4}
                    />
                    {opisError && (
                      <div className="error-message">{opisError}</div>
                    )}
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
        <IzborKategorijaPopup
          otvoren={popupOtvoren}
          onZatvori={() => setPopupOtvoren(false)}
          kategorije={kategorijeOpcije}
          izabrane={privremeneKategorije}
          setIzabrane={setPrivremeneKategorije}
          onSacuvaj={sacuvajKategorije}
        />
        <Footer />
      </div>
    </div>
  );
}
