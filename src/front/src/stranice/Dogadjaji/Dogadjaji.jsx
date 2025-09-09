import HederLogovan from "../../komponente/HederLogovan";
import Loader, { CenteredLoader } from "../../komponente/Loader";
import Footer from "../../komponente/Footer";
import SearchBar from "../PocetnaStrana/SearchBar";
import "./Dogadjaji.css";
import EventCard from "../PocetnaStrana/KarticaSaDogadjajem";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useLocation } from "react-router-dom";
import config from "../../config";

function Dogadjaji() {
  const [korisnik, setKorisnik] = useState({
    id: "",
    username: "",
    email: "",
    slika: null,
  });
  const location = useLocation();
  const [prikaziSveKategorije, setPrikaziSveKategorije] = useState(false);
  const [dogadjaji, setDogadjaji] = useState([]);
  const [lokacija, setLokacija] = useState("");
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

  const kategorije = [
    "Koncerti",
    "Festivali",
    "Klubovi",
    "Klasika",
    "Utakmice",
    "Turniri",
    "Trke",
    "Planinarenje",
    "Konferencije",
    "Radionice",
    "Seminari",
    "Umrežavanje",
    "Pozorište",
    "Izložbe",
    "Film",
    "Balet",
    "Žurke",
    "Kvizovi",
    "Karaoke",
    "Standup",
    "Drugo",
  ];
  const [kategorijeFilter, setKategorije] = useState(
    location.state?.selectedCategories || []
  );
  const sortiraneKategorije = [...kategorije].sort((a, b) => {
    const aChecked = kategorijeFilter.includes(a);
    const bChecked = kategorijeFilter.includes(b);
    return aChecked === bChecked ? 0 : aChecked ? -1 : 1;
  });

  const prikazaneKategorije = prikaziSveKategorije
    ? kategorije
    : kategorije.slice(0, 4);

  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("");
  const [cenaFilter, setCenaFilter] = useState("");
  const [datumFilter, setDatumFilter] = useState("");
  const [imaJos, setImaJos] = useState(false);
  const [strana, setStrana] = useState(1);
  const [sortiranje, setSortiranje] = useState("");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [poInteresovanjima, setPoInteresovanjima] = useState(false);
  const activeFiltersCount =
    (cenaFilter ? 1 : 0) +
    (datumFilter ? 1 : 0) +
    (kategorijeFilter?.length || 0) +
    (poInteresovanjima ? 1 : 0);

  useEffect(() => {
    setStrana(1);
  }, [
    searchTerm,
    cenaFilter,
    datumFilter,
    kategorijeFilter,
    sortiranje,
    lokacija,
    poInteresovanjima,
  ]);

  const velicinaStrane = 15;
  const [loading, setLoading] = useState(false);

  // Keep a CSS variable of header height so the search bar can stick under it
  useEffect(() => {
    const header = document.querySelector(".HederLogovan-header");
    if (!header) return;
    const apply = () => {
      document.documentElement.style.setProperty(
        "--header-height",
        `${header.offsetHeight}px`
      );
    };
    apply();
    const ro = new ResizeObserver(apply);
    try {
      ro.observe(header);
    } catch {}
    window.addEventListener("resize", apply);
    return () => {
      try {
        ro.disconnect();
      } catch {}
      window.removeEventListener("resize", apply);
    };
  }, []);

  useEffect(() => {
    const token = localStorage.getItem("token");
    let datumOd = null;
    let datumDo = null;
    const danas = new Date();
    danas.setHours(0, 0, 0, 0);
    setImaJos(false);
    setLoading(true);
    switch (datumFilter) {
      case "Danas":
        datumOd = new Date(danas);
        datumDo = new Date(danas);
        datumDo.setHours(23, 59, 59, 999);
        break;
      case "Sutra":
        datumOd = new Date(danas);
        datumOd.setDate(danas.getDate() + 1);
        datumDo = new Date(datumOd);
        datumDo.setHours(23, 59, 59, 999);
        break;
      case "Ove nedelje":
        const danUNedelji = danas.getDay();
        datumOd = new Date(danas);
        datumOd.setDate(danas.getDate() - danUNedelji + 1);
        datumDo = new Date(datumOd);
        datumDo.setDate(datumDo.getDate() + 6);
        datumDo.setHours(23, 59, 59, 999);
        break;
      case "Ovog meseca":
        datumOd = new Date(danas.getFullYear(), danas.getMonth(), 1);
        datumDo = new Date(danas.getFullYear(), danas.getMonth() + 1, 0);
        datumDo.setHours(23, 59, 59, 999);
        break;
    }

    const fetchFiltered = async () => {
      try {
        const res = await fetch(
          `${config.baseURL}/api/SaljiDogadjaje/filtrirani`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              ...(token ? { Authorization: `Bearer ${token}` } : {}),
            },
            body: JSON.stringify({
              naziv: searchTerm,
              cenaDogadjaja: cenaFilter,
              datumOd: datumOd ? datumOd.toISOString() : null,
              datumDo: datumDo ? datumDo.toISOString() : null,
              interesovanja: kategorijeFilter,
              strana: strana,
              velicinaStrane: velicinaStrane,
              sortiranjepo: sortiranje,
              lokacija: lokacija,
              stikliranoInteresovanje: poInteresovanjima,
            }),
          }
        );

        if (!res.ok) throw new Error("Greška pri fetch-u filtriranih događaja");

        const data = await res.json();
        setDogadjaji(data.dogadjaji);
        setImaJos(data.hasNextPage);
      } catch (err) {
        console.error("Greška:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchFiltered();
  }, [
    searchTerm,
    cenaFilter,
    datumFilter,
    kategorijeFilter,
    strana,
    sortiranje,
    lokacija,
    poInteresovanjima,
  ]);

  useEffect(() => {
    const token = localStorage.getItem("token");
    fetch(`${config.baseURL}/api/DajKorisnikaParcijalno`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
      .then((res) => res.json())
      .then((data) => {
        setKorisnik({
          id: data.id,
          username: data.username,
          email: data.email,
          slika: data.slika,
        });
      })
      .catch((err) => {
        console.error("Greška prilikom dohvatanja korisnika:", err);
      });
  }, []);
  return (
    <div className="app-root dogadjaji-app">
      <HederLogovan />
      <div className="sadrzaj">
        <div id="search-bar">
          <SearchBar
            onChangeSearch={setSearchTerm}
            onLocationChange={setLokacija}
          />
        </div>

        <div className="dogadjaji-layout">
          <div className="filteri-levo">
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
                <p className="filter-naslov">Cena</p>
                <label>
                  <input
                    type="checkbox"
                    checked={cenaFilter === "Besplatno"}
                    onChange={() =>
                      setCenaFilter(
                        cenaFilter === "Besplatno" ? "" : "Besplatno"
                      )
                    }
                  />{" "}
                  Besplatno
                </label>

                <label>
                  <input
                    type="checkbox"
                    checked={cenaFilter === "Sa Cenom"}
                    onChange={() =>
                      setCenaFilter(cenaFilter === "Sa Cenom" ? "" : "Sa Cenom")
                    }
                  />{" "}
                  Sa cenom
                </label>
              </div>

              <div className="filter-grupa">
                <p className="filter-naslov">Kategorija</p>
                {(prikaziSveKategorije
                  ? sortiraneKategorije
                  : sortiraneKategorije.slice(0, 4)
                ).map((kategorija, idx) => (
                  <label key={idx}>
                    <input
                      type="checkbox"
                      checked={kategorijeFilter.includes(kategorija)}
                      onChange={() => {
                        setKategorije((prev) =>
                          prev.includes(kategorija)
                            ? prev.filter((k) => k !== kategorija)
                            : [...prev, kategorija]
                        );
                      }}
                    />{" "}
                    {kategorija}
                  </label>
                ))}

                {kategorije.length > 4 && (
                  <label
                    className="jos"
                    style={{ cursor: "pointer", userSelect: "none" }}
                    onClick={() =>
                      setPrikaziSveKategorije(!prikaziSveKategorije)
                    }
                  >
                    {prikaziSveKategorije ? "Manje" : "Još"}
                  </label>
                )}
              </div>

              <div className="filter-grupa">
                <p className="filter-naslov">Datum</p>
                <label>
                  <input
                    type="checkbox"
                    checked={datumFilter === "Danas"}
                    onChange={() =>
                      setDatumFilter(datumFilter === "Danas" ? "" : "Danas")
                    }
                  />{" "}
                  Danas
                </label>
                <label>
                  <input
                    type="checkbox"
                    checked={datumFilter === "Sutra"}
                    onChange={() =>
                      setDatumFilter(datumFilter === "Sutra" ? "" : "Sutra")
                    }
                  />{" "}
                  Sutra
                </label>
                <label>
                  <input
                    type="checkbox"
                    checked={datumFilter === "Ove nedelje"}
                    onChange={() =>
                      setDatumFilter(
                        datumFilter === "Ove nedelje" ? "" : "Ove nedelje"
                      )
                    }
                  />{" "}
                  Ove nedelje
                </label>
                <label>
                  <input
                    type="checkbox"
                    checked={datumFilter === "Ovog meseca"}
                    onChange={() =>
                      setDatumFilter(
                        datumFilter === "Ovog meseca" ? "" : "Ovog meseca"
                      )
                    }
                  />{" "}
                  Ovog meseca
                </label>
              </div>
              <div className="filter-grupa">
                <p className="filter-naslov">Preporuke</p>
                <label>
                  <input
                    type="checkbox"
                    checked={poInteresovanjima}
                    onChange={() => setPoInteresovanjima((v) => !v)}
                  />{" "}
                  Događaji koji me zanimaju
                </label>
              </div>
            </div>
          </div>

          <div className="dogadjaji-desno">
            <div className="sortiranje">
              <label className="sort-label">Sortiraj po</label>
              <div className="sort-select-wrap">
                <select
                  className="sort-select"
                  value={sortiranje}
                  onChange={(e) => setSortiranje(e.target.value)}
                  aria-label="Sortiraj po"
                >
                  <option value="">Izaberi</option>
                  <option value="cena">Cena</option>
                  <option value="datum">Datum</option>
                </select>
                <span className="sort-caret" aria-hidden="true">
                  ▾
                </span>
              </div>
            </div>

            <div className="dogadjaji-grid">
              {loading ? (
                <CenteredLoader text="Učitavanje događaja…" />
              ) : (
                dogadjaji.map((dogadjaj, i) => {
                  const prvaSesija = dogadjaj.sesija;
                  const datumDetalj = prvaSesija
                    ? new Date(prvaSesija.datumPocetka).toLocaleDateString(
                        "sr-Latn-RS",
                        {
                          day: "2-digit",
                          month: "2-digit",
                        }
                      )
                    : "";

                  const datum = prvaSesija
                    ? new Date(prvaSesija.datumPocetka).toLocaleDateString(
                        "sr-Latn-RS",
                        {
                          day: "numeric",
                          month: "long",
                          year: "numeric",
                        }
                      )
                    : "";
                  const cena = dogadjaj.karta?.cena ?? "Besplatno";

                  const imageBase64 = dogadjaj.slika
                    ? `data:image/jpeg;base64,${dogadjaj.slika}`
                    : undefined;
                  return (
                    <EventCard
                      key={i}
                      id={dogadjaj.id}
                      title={dogadjaj.naziv ? dogadjaj.naziv : "Dogadjaj"}
                      tip={dogadjaj.kategorija}
                      lokacija={dogadjaj.lokacija}
                      date={datum}
                      datumDetalj={datumDetalj}
                      cena={cena}
                      image={imageBase64}
                      onClickFun={
                        korisnik.id == dogadjaj.idKorisnika
                          ? () =>
                              navigate(`/dogadjaj-uredjivanje/${dogadjaj.id}`)
                          : () => navigate(`/dogadjaj/${dogadjaj.id}`)
                      }
                    />
                  );
                })
              )}
            </div>
            <div
              className="pagination-buttons"
              style={{
                marginTop: "20px",
                display: "flex",
                justifyContent: "center",
                gap: "10px",
              }}
            >
              {!loading && strana > 1 && (
                <button onClick={() => setStrana(strana - 1)}>
                  Prethodna strana
                </button>
              )}
              {!loading && imaJos && (
                <button onClick={() => setStrana(strana + 1)}>
                  Sledeća strana
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}

export default Dogadjaji;
