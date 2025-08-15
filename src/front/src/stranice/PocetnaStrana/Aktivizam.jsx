import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import KarticaSaDogadjajem from "./KarticaSaDogadjajem";
import "./Aktivizam.css";

export default function Aktivizam() {
  const navigate = useNavigate();
  const kategorije = [
    "Koncerti", "Predstave", "Izložbe", "Filmske projekcije",
    "Festival", "Radionice", "Konferencije", "Predavanja",
    "Kursevi", "Meetupi", "Protesti", "Volontiranje",
    "Eko akcije", "Humanitarni događaji", "Marševi",
    "Joga u parku", "Sportski turniri", "Planinarenje",
    "Fitness događaji", "Sajmovi", "Žurke",
    "Modne revije", "Degustacije", "Drugo"
  ];

  const [dogadjaji1, setDogadjaji1] = useState([]);
  const [dogadjaji2, setDogadjaji2] = useState([]);
  const [dogadjaji3, setDogadjaji3] = useState([]);
  
  const [interesovanja, setInteresovanja] = useState(null);
  const [selectedTags, setSelectedTags] = useState([]);

  const handleClick = (dogadjaj) => {
    navigate(`/dogadjaj/${dogadjaj.id}`);
  };

  const fetchFiltered = async (interesovanje, setDogadjaji) => {
    try {
      const res = await fetch("http://localhost:5167/api/SaljiDogadjaje/filtrirani", {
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
  };

  async function fetchProfil() {
    try {
      const intRes = await fetch(`http://localhost:5167/api/VratiInteresovanje`, {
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
  }

  // Funkcija za dobijanje nasumičnog jedinstvenog taga
  const getRandomUniqueTag = (existingTags) => {
    const availableTags = kategorije.filter(tag => !existingTags.includes(tag));
    if (availableTags.length === 0) return null;
    const randomIndex = Math.floor(Math.random() * availableTags.length);
    return availableTags[randomIndex];
  };

  // Prvi useEffect: Dohvata interesovanja pri montiranju komponente
  useEffect(() => {
    fetchProfil();
  }, []);

  // Drugi useEffect: Pokreće se samo kada se promeni stanje 'interesovanja'
  useEffect(() => {
    if (interesovanja !== null) {
      const newSelectedTags = [];
      const userInterestTags = interesovanja.slice(0, 3).map(int => int.tagovi[0]).filter(tag => tag);

      // Dodajemo korisnička interesovanja
      newSelectedTags.push(...userInterestTags);

      // Dopunjavamo do 3 nasumičnim, jedinstvenim tagovima
      while (newSelectedTags.length < 3) {
        const randomTag = getRandomUniqueTag(newSelectedTags);
        if (randomTag) {
          newSelectedTags.push(randomTag);
        } else {
          // Ako nema više slobodnih tagova, prekidamo
          break;
        }
      }

      // Ažuriramo stanje sa izabranim tagovima
      setSelectedTags(newSelectedTags);
      
      // Pozivamo API za svaki izabrani tag
      if (newSelectedTags[0]) fetchFiltered(newSelectedTags[0], setDogadjaji1);
      if (newSelectedTags[1]) fetchFiltered(newSelectedTags[1], setDogadjaji2);
      if (newSelectedTags[2]) fetchFiltered(newSelectedTags[2], setDogadjaji3);
    }
  }, [interesovanja]);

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
          })}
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