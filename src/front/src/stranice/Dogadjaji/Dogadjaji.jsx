import HederLogovan from "../../komponente/HederLogovan";
import Footer from "../../komponente/Footer";
import SearchBar from "../PocetnaStrana/SearchBar";
import "./Dogadjaji.css";
import EventCard from "../PocetnaStrana/KarticaSaDogadjajem"
import {useState,useEffect} from "react";



function Dogadjaji() {

  const [prikaziSveKategorije, setPrikaziSveKategorije] = useState(false);
  const [dogadjaji, setDogadjaji] = useState([]);
  const kategorije = [
    "Avantura/Putovanje",
    "Provod/Žurka",
    "Letovanje",
    "Zimovanje",
    "Kultura",
    "Sport",
    "Muzika",
    "Tehnologija",
    "Obrazovanje",
    "Društvo",
    "Drugo"
  ];

  const prikazaneKategorije = prikaziSveKategorije ? kategorije : kategorije.slice(0, 4); 


  const [searchTerm, setSearchTerm] = useState("");

    useEffect(() => {
    const timeout = setTimeout(() => {
      const fetchFiltered = async () => {
        try {
          const res = await fetch("http://localhost:5167/api/SaljiDogadjaje/filtrirani", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ naziv: searchTerm }),
          });

          if (!res.ok) throw new Error("Greška pri fetch-u filtriranih događaja");

          const data = await res.json();
          setDogadjaji(data);
        } catch (err) {
          console.error("Greška:", err);
        }
      };

      fetchFiltered();
    }, 500);

    return () => clearTimeout(timeout); 
  }, [searchTerm]);




  useEffect(() => {
    const fetchDogadjaji = async () => {
      try {
        const res = await fetch("http://localhost:5167/api/SaljiDogadjaje/svi");
        if (!res.ok) throw new Error("Neuspešan fetch");
        const data = await res.json();
        setDogadjaji(data);
      } catch (err) {
        console.error("Greška prilikom učitavanja događaja:", err);
      }
    };

    fetchDogadjaji();
  }, []);


  return (
    <div className="app-root">
      <HederLogovan />
      <div className="sadrzaj">
        <div id="search-bar">
          <SearchBar onChangeSearch={setSearchTerm} />
        </div>

        <div className="dogadjaji-layout">
          <div className="filteri-levo">
            <h3>Filteri</h3>

            <div className="filter-grupa">
              <p className="filter-naslov">Cena</p>
              <label><input type="checkbox" /> Besplatno</label>
              <label><input type="checkbox" /> Sa cenom</label>
            </div>

            <div className="filter-grupa">
              <p className="filter-naslov">Kategorija</p>
              {prikazaneKategorije.map((kategorija, idx) => (
                <label key={idx}>
                  <input type="checkbox" /> {kategorija}
                </label>
              ))}

              {kategorije.length > 4 && (
                <label
                  className="jos"
                  style={{ cursor: "pointer", userSelect: "none" }}
                  onClick={() => setPrikaziSveKategorije(!prikaziSveKategorije)}
                >
                  {prikaziSveKategorije ? "Manje" : "Još"}
                </label>
              )}
            </div>

            <div className="filter-grupa">
              <p className="filter-naslov">Datum</p>
              <label><input type="checkbox" /> Danas</label>
              <label><input type="checkbox" /> Sutra</label>
              <label><input type="checkbox" /> Ove nedelje</label>
              <label><input type="checkbox" /> Ovog meseca</label>
            </div>
          </div>

          <div className="dogadjaji-desno">
            <div className="sortiranje">
              <label>Sortiraj po</label>
              <select defaultValue="">
                <option value="">Izaberi</option>
                <option value="cena">Cena</option>
                <option value="datum">Datum</option>
                <option value="naziv">Naziv</option>
              </select>
            </div>

            <div className="dogadjaji-grid">
              {dogadjaji.map((dogadjaj, i) => {
                const prvaSesija = dogadjaj.sesije?.[0];
                const datumDetalj = prvaSesija
                  ? new Date(prvaSesija.datum).toLocaleDateString("sr-RS", {
                      day: "2-digit",
                      month: "2-digit",
                    })
                  : "";

                const datum = prvaSesija
                  ? new Date(prvaSesija.datum).toLocaleDateString("sr-RS", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })
                  : "";
                const cena = dogadjaj.karte?.[0]?.cena ?? "Besplatno";

                const imageBase64 = dogadjaj.slike?.[0]
                  ? `data:image/jpeg;base64,${dogadjaj.slike[0]}`
                  : undefined;

                return (
                  <EventCard
                    key={i}
                    title={dogadjaj.naziv}
                    tip={"Dogadjaj"}
                    lokacija={dogadjaj.lokacija}
                    date={datum}
                    datumDetalj={datumDetalj}
                    cena={cena}
                    image={imageBase64}
                  />
                );
              })}
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}

export default Dogadjaji;
