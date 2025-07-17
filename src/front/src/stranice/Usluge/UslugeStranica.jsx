import React, { useState } from 'react';
// import uslugePodaci from './usluge';
import UslugaKartica from '../../komponente/UslugaKartica';
import './UslugeStranica.css';
import HederLogovan from '../../komponente/HederLogovan';

const UslugeStranica = () => {
  const [pretraga, setPretraga] = useState('');
  const [kategorija, setKategorija] = useState('');
  const [lokacija, setLokacija] = useState('');

    const uslugePodaci = [
    {
      id: 1,
      naziv: "Ozvučenje za koncert",
      kategorija: "Tehnička podrška",
      datum: "2025-08-15",
      lokacija: "Novi Sad",
      opis: "Kompletno ozvučenje za događaje do 500 ljudi, uključuje miksete, zvučnike i tehničku podršku."
    },
    {
      id: 2,
      naziv: "Ketering za poslovne događaje",
      kategorija: "Hrana i piće",
      datum: "2025-09-01",
      lokacija: "Beograd",
      opis: "Luksuzni ketering za poslovne sastanke i korporativne skupove sa posluženjem."
    },
    {
        id: 4,
        naziv: "Profesionalni fotograf",
        kategorija: "Foto i video",
        datum: "2025-07-28",
        lokacija: "Kragujevac",
        opis: "Fotografisanje događaja sa profesionalnom opremom i isporukom digitalnih fotografija."
    },
    {
        id: 4,
        naziv: "Profesionalni fotograf",
        kategorija: "Foto i video",
        datum: "2025-07-28",
        lokacija: "Beograd",
        opis: "Fotografisanje događaja sa profesionalnom opremom i isporukom digitalnih fotografija."
    }
    
  ];

  const filtrirane = uslugePodaci.filter(usluga => {
    const nazivMatch = usluga.naziv.toLowerCase().includes(pretraga.toLowerCase());
    const katMatch = kategorija === '' || usluga.kategorija === kategorija;
    const lokMatch = lokacija === '' || usluga.lokacija === lokacija;
    return nazivMatch && katMatch && lokMatch;
  });

  const sveKategorije = [...new Set(uslugePodaci.map(u => u.kategorija))];
  const sveLokacije = [...new Set(uslugePodaci.map(u => u.lokacija))];

  

  return (
    <>
    <HederLogovan/>
    <div className="usluge-stranica">
      {/* Leva strana: filteri */}
      <div className="filteri">
        <h3>Filteri</h3>

        <label>Pretraga:</label>
        <input
          type="text"
          value={pretraga}
          onChange={(e) => setPretraga(e.target.value)}
        />

        <label>Kategorija:</label>
        <select value={kategorija} onChange={(e) => setKategorija(e.target.value)}>
          <option value="">Sve</option>
          {sveKategorije.map((kat, i) => <option key={i} value={kat}>{kat}</option>)}
        </select>

        <label>Lokacija:</label>
        <select value={lokacija} onChange={(e) => setLokacija(e.target.value)}>
          <option value="">Sve</option>
          {sveLokacije.map((lok, i) => <option key={i} value={lok}>{lok}</option>)}
        </select>
      </div>

      {/* Desna strana: kartice */}
      <div className="kartice">
        {filtrirane.map(usluga => (
          <UslugaKartica key={usluga.id} usluga={usluga} />
        ))}
      </div>
    </div>
    </>
    
  );
};

export default UslugeStranica;
