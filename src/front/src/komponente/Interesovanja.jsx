import React, { useState,useEffect } from 'react';
import HederLogovan from './HederLogovan';
import './Interesovanja.css';
import { FaArrowLeft } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import config from "../config"


const interesovanja = {
   "Kulturni i umetnički": [
      "Koncerti",
      "Predstave",
      "Izložbe",
      "Filmske projekcije",
      "Festival"
    ],
    "Edukativni": [
      "Radionice",
      "Konferencije",
      "Predavanja",
      "Kursevi",
      "Meetupi"
    ],
    "Društveni i aktivistički": [
      "Protesti",
      "Volontiranje",
      "Eko akcije",
      "Humanitarni događaji",
      "Marševi"
    ],
    "Zdravlje i rekreacija": [
      "Joga u parku",
      "Sportski turniri",
      "Planinarenje",
      "Fitness događaji"
    ],
    "Komercijalni i zabavni": [
      "Sajmovi",
      "Žurke",
      "Modne revije",
      "Degustacije"
    ]
};

const Interesovanja = () => {
  const [selektovani, setSelektovani] = useState([]);
  const navigate = useNavigate();
  const toggleTag = (tag) => {
    setSelektovani((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };
  const toggleKategorija = (kategorija) => {
  const tagoviUKategoriji = interesovanja[kategorija];
  const sviSelektovani = tagoviUKategoriji.every(tag => selektovani.includes(tag));

  if (sviSelektovani) {
    // Ako su svi selektovani, skloni sve
    setSelektovani(prev => prev.filter(tag => !tagoviUKategoriji.includes(tag)));
  } else {
    // Dodaj one koji nedostaju
    setSelektovani(prev => [
      ...prev,
      ...tagoviUKategoriji.filter(tag => !prev.includes(tag))
    ]);
  }
};


  const handleSacuvaj = () => {
    const strukturiraniInteresi = Object.entries(interesovanja)
  .map(([kategorija, tagovi]) => {
    const selektovaniTagovi = tagovi.filter(tag => selektovani.includes(tag));
    if (selektovaniTagovi.length > 0) {
      return {
        kategorija: kategorija,
        tagovi: selektovaniTagovi
      };
    }
    return null;
  })
  .filter(item => item !== null);

  const korisnikZaSlanje = {
    interesovanja: strukturiraniInteresi
  };

    fetch(`${config.baseURL}/api/UpdateKorisnika`, {
    method: "PUT",
    headers: {
      "Authorization": `Bearer ${sessionStorage.getItem("token")}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(korisnikZaSlanje)
  }).then(async (res) => {

    if(res.ok)
    {
      navigate(-1);
    }
  })
    
  };
  
  useEffect(() => {
  const fetchInteresovanja = async () => {
    try {
      const res = await fetch(`${config.baseURL}/api/VratiInteresovanje`, {
        method: "GET",
        headers: {
          "Authorization": `Bearer ${sessionStorage.getItem("token")}`,
        },
      });

      if (res.ok) {
        const data = await res.json();

        if (data && Array.isArray(data)) {
          const sviTagovi = data.flatMap((grupa) => grupa.tagovi);
          setSelektovani(sviTagovi);
        }
      }
    } catch (err) {
      console.error("Greška prilikom fetcha interesovanja:", err);
    }
  };

  fetchInteresovanja();
}, []);

  return (
    <>
    <HederLogovan />
    <div className="interesovanja-container">
        
        <div className="zaglavlje-blok">
    <div className="zaglavlje-levo">
        <div className="nazad-strelica" onClick={() => navigate(-1)}>
        <FaArrowLeft className="strelica-ikonica" />
        </div>
    </div>
    <div className="zaglavlje-desno">
        <h2 className="naslov">Podelite vaša interesovanja sa nama</h2>
        <p className="opis">
        Izaberite vaša interesovanja ispod kako bi mogli da vam preporučimo buduće događaje
        </p>
        {Object.entries(interesovanja).map(([kategorija, tagovi]) => (
        <div className="kategorija-blok" key={kategorija}>
          <h3
  className={`kategorija tag-dugme ${interesovanja[kategorija].every(tag => selektovani.includes(tag)) ? 'aktivno' : ''}`}
  onClick={() => toggleKategorija(kategorija)}
>
  {kategorija}
</h3>

          <div className="tagovi">
            {tagovi.map((tag) => (
              <button
                key={tag}
                className={`tag-dugme ${selektovani.includes(tag) ? 'aktivno' : ''}`}
                onClick={() => toggleTag(tag)}
              >
                {tag}
              </button>
            ))}
          </div>
        </div>
      ))}
        
    </div>
    </div>

      <div className="dugme-blok">
        <button className="sacuvaj-dugme" onClick={handleSacuvaj}>
          Sačuvaj
        </button>
      </div>
    </div>
    </>
  );
};

export default Interesovanja;
