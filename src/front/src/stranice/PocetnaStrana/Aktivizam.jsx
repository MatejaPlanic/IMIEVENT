import React, { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import KarticaSaDogadjajem from "./KarticaSaDogadjajem";
import "./Aktivizam.css";
import config from "../../config";
export default function Aktivizam() {
  const navigate = useNavigate();
  // Lista svih dostupnih kategorija događaja
  const kategorije = [
    'Koncerti', 'Festivali', 'Klubovi', 'Klasika',
    'Utakmice', 'Turniri', 'Trke', 'Planinarenje',
    "Kursevi", "Meetupi", "Protesti", "Volontiranje",,
    'Konferencije', 'Radionice', 'Seminari', 'Umrežavanje',
    'Žurke', 'Kvizovi', 'Karaoke', 'Standup',
    'Pozorište', 'Izložbe', 'Film', 'Balet',
    "Drugo"
  ];

  const PRESET_INTERESOVANJA = {
  'Muzika': ['Koncerti', 'Festivali', 'Klubovi', 'Klasika'],
  'Sport i rekreacija': ['Utakmice', 'Turniri', 'Trke', 'Planinarenje'],
  'Edukacija i karijera': ['Konferencije', 'Radionice', 'Seminari', 'Umrežavanje'],
  'Umetnost i kultura': ['Pozorište', 'Izložbe', 'Film', 'Balet'],
  'Zabava i noćni život': ['Žurke', 'Kvizovi', 'Karaoke', 'Standup'],
};
  // Stanje za skladištenje događaja za svaku od tri kategorije
  const [dogadjaji1, setDogadjaji1] = useState([]);
  const [dogadjaji2, setDogadjaji2] = useState([]);
  const [dogadjaji3, setDogadjaji3] = useState([]);
  
  // Stanje za skladištenje interesovanja korisnika, inicijalno null dok se ne dohvati
  const [interesovanja, setInteresovanja] = useState(null);
  // Stanje za skladištenje odabranih tagova koji će se prikazivati
  const [selectedTags, setSelectedTags] = useState([]);

  // Funkcija za navigaciju na stranicu događaja kada se klikne na karticu
  const handleClick = (dogadjaj) => {
    navigate(`/dogadjaj/${dogadjaj.id}`);
  };

  // Funkcija za dohvatanje filtriranih događaja na osnovu interesovanja
  // Koristi useCallback da bi se sprečilo rekreiranje funkcije pri svakom renderu
  const fetchFiltered = useCallback(async (interesovanje, setDogadjaji) => {
    try {
      const res = await fetch(`${config.baseURL}/api/SaljiDogadjaje/filtrirani`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          naziv: "",
          cenaDogadjaja: null,
          lokacija: "",
          datumOd: null,
          datumDo: null,
          interesovanja: [interesovanje],
          strana: 1,
          velicinaStrane: 6,
        }),
      });

      if (!res.ok) throw new Error(`Greška za interesovanje: ${interesovanje}`);
      const data = await res.json();
      setDogadjaji(data.dogadjaji);
    } catch (err) {
      console.error("Fetch greška:", err);
    }
  }, []); // Prazan niz zavisnosti znači da se funkcija kreira samo jednom

  // Funkcija za dohvatanje korisničkog profila i interesovanja
  const fetchProfil = useCallback(async () => {
    try {
      const intRes = await fetch(`${config.baseURL}/api/VratiInteresovanje`, {
        headers: {
          Authorization: `Bearer ${sessionStorage.getItem("token")}`,
        },
      });

      const intText = await intRes.text();
      if (intText) {
        const intData = JSON.parse(intText);
        setInteresovanja(intData);
      } else {
        setInteresovanja([]);
      }
    } catch (err) {
      console.error("Greška pri dohvatanju profila:", err);
      setInteresovanja([]);
    }
  }, []); // Prazan niz zavisnosti znači da se funkcija kreira samo jednom

  // Pomoćna funkcija za mešanje niza (Fisher-Yates algoritam)
  const shuffleArray = (array) => {
    const newArray = [...array];
    for (let i = newArray.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
    }
    return newArray;
  };

  // Funkcija za dobijanje nasumičnog, jedinstvenog taga koji nije već odabran
  const getRandomUniqueTag = (existingTags) => {
    const availableTags = kategorije.filter(tag => !existingTags.includes(tag));
    if (availableTags.length === 0) return null; // Nema više dostupnih tagova
    const randomIndex = Math.floor(Math.random() * availableTags.length);
    return availableTags[randomIndex];
  };

  // Prvi useEffect: Dohvata interesovanja pri montiranju komponente
  useEffect(() => {
    fetchProfil();
  }, [fetchProfil]); // Dodajemo fetchProfil kao zavisnost

  // Drugi useEffect: Pokreće se kada se promeni stanje 'interesovanja'
  // Ova funkcija bira 3 jedinstvena taga za prikaz
  useEffect(() => {
    if (interesovanja !== null) {
      let currentSelectedTags = [];

      // 1. Dohvatite jedinstvene tagove iz korisničkih interesovanja i promešajte ih
      const uniqueUserInterestTags = Array.from(new Set(
        interesovanja.map(int => {
          // Ako interesovanje ima više tagova, nasumično odaberite jedan
          if (int.tagovi && int.tagovi.length > 0) {
            const randomIndex = Math.floor(Math.random() * int.tagovi.length);
            return int.tagovi[randomIndex];
          }
          return null; // Vrati null ako nema tagova
        }).filter(tag => tag) // Filtriraj null vrednosti
      ));
      const shuffledUserInterestTags = shuffleArray(uniqueUserInterestTags);

      // 2. Dodajte do 3 promešana korisnička interesovanja
      for (let i = 0; i < Math.min(3, shuffledUserInterestTags.length); i++) {
        currentSelectedTags.push(shuffledUserInterestTags[i]);
      }

      // 3. Popunite preostala mesta nasumičnim jedinstvenim tagovima iz svih kategorija
      while (currentSelectedTags.length < 3) {
        const randomTag = getRandomUniqueTag(currentSelectedTags);
        if (randomTag) {
          currentSelectedTags.push(randomTag);
        } else {
          // Ako nema više slobodnih tagova u 'kategorije', prekinite petlju
          break;
        }
      }

      // Ažurirajte stanje sa konačnim odabranim tagovima
      setSelectedTags(currentSelectedTags);
      
      // Pozivamo API za svaki izabrani tag
      // Proveravamo da li tag postoji pre poziva API-ja
      if (currentSelectedTags[0]) fetchFiltered(currentSelectedTags[0], setDogadjaji1);
      if (currentSelectedTags[1]) fetchFiltered(currentSelectedTags[1], setDogadjaji2);
      if (currentSelectedTags[2]) fetchFiltered(currentSelectedTags[2], setDogadjaji3);
    }
  }, [interesovanja, fetchFiltered]); // Dodajemo interesovanja i fetchFiltered kao zavisnosti

  // Funkcija za renderovanje sekcije događaja
  const renderDogadjaji = (naslov, lista) => (
    <div id="aktivizamdeo">
      <h3>
        Istražite <b>{naslov}</b>
      </h3>
      <div id="kartice">
        <p>‹</p>
        <div id="grid">
          {lista.slice(0, 6).map((dogadjaj, index) => {
            const prvaSesija = dogadjaj.sesija;
            // Formatiranje datuma za prikaz
            const datumDetalj = prvaSesija
              ? new Date(prvaSesija.datumPocetka).toLocaleDateString("sr-RS", {
                  day: "2-digit",
                  month: "2-digit",
                })
              : "";

            const datum = prvaSesija
              ? new Date(prvaSesija.datumPocetka).toLocaleDateString("sr-RS", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })
              : "";

            const cena = dogadjaj.karta?.cena ?? "Besplatno";
            // Priprema Base64 slike za prikaz
            const imageBase64 = dogadjaj.slika
              ? `data:image/jpeg;base64,${dogadjaj.slika}`
              : undefined;

            return (
              <div className="Aktivizam" key={index}>
                <KarticaSaDogadjajem
                  id={dogadjaj.id}
                  image={imageBase64}
                  title={dogadjaj.naziv || "?????"}
                  date={datum}
                  tip={dogadjaj.tip}
                  lokacija={dogadjaj.lokacija}
                  datumDetalj={datumDetalj}
                  cena={cena}
                  onClickFun={() => handleClick(dogadjaj)}
                />
              </div>
            );
          })}
        </div>
        <p>›</p>
      </div>
    </div>
  );

  // Glavni render komponente Aktivizam
  return (
    <div id="aktivizam">
      {/* Renderovanje tri sekcije događaja sa odabranim tagovima */}
      {renderDogadjaji(selectedTags[0] || "Koncerti", dogadjaji1)}
      {renderDogadjaji(selectedTags[1] || "Protesti", dogadjaji2)}
      {renderDogadjaji(selectedTags[2] || "Drugo", dogadjaji3)}
    </div>
  );
}
