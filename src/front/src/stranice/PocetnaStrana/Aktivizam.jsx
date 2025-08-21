import React, { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import KarticaSaDogadjajem from "./KarticaSaDogadjajem";
import "./Aktivizam.css";
import config from "../../config";
export default function Aktivizam() {
  const navigate = useNavigate();

  // Lista svih dostupnih kategorija događaja (ispravljen dupli zarez)
  const kategorije = [
    "Koncerti", "Festivali", "Klubovi", "Klasika",
    "Utakmice", "Turniri", "Trke", "Planinarenje",
    "Kursevi", "Meetupi", "Protesti", "Volontiranje",
    "Konferencije", "Radionice", "Seminari", "Umrežavanje",
    "Žurke", "Kvizovi", "Karaoke", "Standup",
    "Pozorište", "Izložbe", "Film", "Balet",
    "Drugo"
  ];

  const PRESET_INTERESOVANJA = {
    "Muzika": ["Koncerti", "Festivali", "Klubovi", "Klasika"],
    "Sport i rekreacija": ["Utakmice", "Turniri", "Trke", "Planinarenje"],
    "Edukacija i karijera": ["Konferencije", "Radionice", "Seminari", "Umrežavanje"],
    "Umetnost i kultura": ["Pozorište", "Izložbe", "Film", "Balet"],
    "Zabava i noćni život": ["Žurke", "Kvizovi", "Karaoke", "Standup"],
  };

  const [dogadjaji1, setDogadjaji1] = useState([]);
  const [dogadjaji2, setDogadjaji2] = useState([]);
  const [dogadjaji3, setDogadjaji3] = useState([]);

  const [interesovanja, setInteresovanja] = useState(null);
  const [selectedTags, setSelectedTags] = useState([]);

  const handleClick = (dogadjaj) => {
    navigate(`/dogadjaj/${dogadjaj.id}`);
  };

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
      setDogadjaji(Array.isArray(data?.dogadjaji) ? data.dogadjaji : []);
    } catch (err) {
      console.error("Fetch greška:", err);
      setDogadjaji([]); // fallback na prazno
    }
  }, []);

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
  }, []);

  const shuffleArray = (array) => {
    const newArray = [...array];
    for (let i = newArray.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
    }
    return newArray;
  };

  const getRandomUniqueTag = (existingTags) => {
    const availableTags = kategorije.filter((tag) => !existingTags.includes(tag));
    if (availableTags.length === 0) return null;
    const randomIndex = Math.floor(Math.random() * availableTags.length);
    return availableTags[randomIndex];
  };

  useEffect(() => {
    fetchProfil();
  }, [fetchProfil]);

  useEffect(() => {
    if (interesovanja !== null) {
      let currentSelectedTags = [];

      const uniqueUserInterestTags = Array.from(
        new Set(
          interesovanja
            .map((int) => {
              if (int.tagovi && int.tagovi.length > 0) {
                const randomIndex = Math.floor(Math.random() * int.tagovi.length);
                return int.tagovi[randomIndex];
              }
              return null;
            })
            .filter(Boolean)
        )
      );
      const shuffledUserInterestTags = shuffleArray(uniqueUserInterestTags);

      for (let i = 0; i < Math.min(3, shuffledUserInterestTags.length); i++) {
        currentSelectedTags.push(shuffledUserInterestTags[i]);
      }

      while (currentSelectedTags.length < 3) {
        const randomTag = getRandomUniqueTag(currentSelectedTags);
        if (randomTag) currentSelectedTags.push(randomTag);
        else break;
      }

      setSelectedTags(currentSelectedTags);

      if (currentSelectedTags[0]) fetchFiltered(currentSelectedTags[0], setDogadjaji1);
      if (currentSelectedTags[1]) fetchFiltered(currentSelectedTags[1], setDogadjaji2);
      if (currentSelectedTags[2]) fetchFiltered(currentSelectedTags[2], setDogadjaji3);
    }
  }, [interesovanja, fetchFiltered]);

  const renderDogadjaji = (naslov, lista) => (
    <div id="aktivizamdeo">
      <h3>
        Istražite <b>{naslov}</b>
      </h3>
      <div id="kartice">
        <p>‹</p>
        <div id="grid">
          {Array.isArray(lista) && lista.length > 0 ? (
            lista.slice(0, 6).map((dogadjaj, index) => {
              const prvaSesija = dogadjaj.sesija;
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
            })
          ) : (
            <div className="no-results">Nema dogadjaja za datu kategoriju</div>
          )}
        </div>
        <p>›</p>
      </div>
    </div>
  );

  return (
    <div id="aktivizam">
      {renderDogadjaji(selectedTags[0] || "Koncerti", dogadjaji1)}
      {renderDogadjaji(selectedTags[1] || "Protesti", dogadjaji2)}
      {renderDogadjaji(selectedTags[2] || "Drugo", dogadjaji3)}
    </div>
  );
}
