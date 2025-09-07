import React, { useEffect, useState } from "react";
import UslugaKartica from "../../komponente/UslugaKartica";
import "./UslugeStranica.css";
import HederLogovan from "../../komponente/HederLogovan";
import { useFetcher } from "react-router-dom";
import config from "../../config";
import Loader, { CenteredLoader } from "../../komponente/Loader";
const UslugeStranica = () => {
  const [pretraga, setPretraga] = useState("");
  const [kategorija, setKategorija] = useState("");
  const [lokacija, setLokacija] = useState("");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [strana, setStrana] = useState(1);
  useEffect(() => {
    setStrana(1);
  }, [pretraga, kategorija, lokacija]);
  const [uslugePodaci, setUslugePodaci] = useState([]);
  const [loading, setLoading] = useState(false);
  const velicinaStrane = 12;
  const sveKategorije = [
    "Fotografisanje",
    "Dizajn",
    "Umetničke ",
    "Šminkanje",
    "Frizura",
    "Programiranje",
    "Konsalting",
    "Pisanje",
    "Prevod",
    "Pravno savetovanje",
    "Edukacija i časovi",
    "Čišćenje",
    "Popravke",
    "Selidbe",
    "Vrtlarstvo",
    "Dekoracije",
    "Ketering",
    "DJ",
    "Bend",
    "Iznajmljivanje prostora",
    "Negovatelji",
    "Šetanje pasa",
    "Čuvanje dece",
    "Masaža",
    "Relaksacija",
    "Drugo",
  ];
  const sveLokacije = [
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
  const [imaJos, setImaJos] = useState(false);
  const activeFiltersCount =
    (pretraga ? 1 : 0) + (kategorija ? 1 : 0) + (lokacija ? 1 : 0);

  const fetchFiltered = async () => {
    setImaJos(false);
    try {
      setLoading(true);
      const res = await fetch(`${config.baseURL}/api/VratiParcijalnoUsluge`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          naziv: pretraga,
          lokacija: lokacija,
          opis: "",
          kategorija: kategorija,
          strana: strana,
          velicinastrane: velicinaStrane,
        }),
      });

      const data = await res.json();
      setUslugePodaci(data.usluge);
      setImaJos(data.hasNextPage);
    } catch (err) {
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFiltered();
  }, [pretraga, kategorija, lokacija, strana]);

  return (
    <>
      <HederLogovan />
      <div className="usluge-stranica">
        {/* Leva strana: filteri */}
        <div className="filteri">
          <button
            className="filteri-toggle"
            onClick={() => setFiltersOpen((v) => !v)}
            aria-expanded={filtersOpen}
            aria-controls="filters-content"
          >
            <span>Filteri</span>
            {activeFiltersCount > 0 && (
              <span
                className="filteri-badge"
                aria-label={`Aktivnih filtera: ${activeFiltersCount}`}
              >
                {activeFiltersCount}
              </span>
            )}
            <span
              className={`filteri-caret ${filtersOpen ? "open" : ""}`}
              aria-hidden="true"
            >
              ▾
            </span>
          </button>

          <div
            id="filters-content"
            className={`filteri-sadrzaj ${filtersOpen ? "open" : ""}`}
          >
            <div className="filter-grupa">
              <p className="filter-naslov">Pretraga</p>
              <input
                type="text"
                value={pretraga}
                onChange={(e) => setPretraga(e.target.value)}
                placeholder="Pretraži usluge"
              />
            </div>

            <div className="filter-grupa">
              <p className="filter-naslov">Kategorija</p>
              <select
                value={kategorija}
                onChange={(e) => setKategorija(e.target.value)}
              >
                <option value="">Sve</option>
                {sveKategorije.map((kat, i) => (
                  <option key={i} value={kat}>
                    {kat}
                  </option>
                ))}
              </select>
            </div>

            <div className="filter-grupa">
              <p className="filter-naslov">Lokacija</p>
              <select
                value={lokacija}
                onChange={(e) => setLokacija(e.target.value)}
              >
                <option value="">Sve</option>
                {sveLokacije.map((lok, i) => (
                  <option key={i} value={lok}>
                    {lok}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="kartice">
          {loading ? (
            <CenteredLoader text="Učitavanje usluga…" />
          ) : (
            uslugePodaci.map((usluga) => (
              <UslugaKartica key={usluga.id} usluga={usluga} />
            ))
          )}
        </div>
      </div>
      <div
        className="pagination-buttons-loading"
        style={{
          marginTop: "20px",
          display: "flex",
          justifyContent: "center",
          gap: "10px",
        }}
      >
        {strana > 1 && (
          <button onClick={() => setStrana(strana - 1)}>
            Prethodna strana
          </button>
        )}
        {imaJos && (
          <button onClick={() => setStrana(strana + 1)}>Sledeća strana</button>
        )}
      </div>
    </>
  );
};

export default UslugeStranica;
