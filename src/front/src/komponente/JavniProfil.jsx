import React from "react";
import "./JavniProfil.css";

const JavniProfil = ({ korisnik }) => {
  return (
    <div className="profil-javni-container">
      {/* Sekcija za osnovne informacije */}
      <div className="profil-header">
        <img
          src={korisnik.slika || "/default-avatar.png"}
          alt={korisnik.ime}
          className="profil-slika"
        />
        <h2>{korisnik.ime}</h2>
        <p className="profil-opis">{korisnik.opis || "Ovaj korisnik još nema opis."}</p>
      </div>

      {/* Sekcija za javne aktivnosti */}
      <div className="profil-aktivnosti">
        <h3>Javne aktivnosti</h3>
        {korisnik.aktivnosti && korisnik.aktivnosti.length > 0 ? (
          <ul>
            {korisnik.aktivnosti.map((aktivnost, index) => (
              <li key={index}>{aktivnost}</li>
            ))}
          </ul>
        ) : (
          <p>Nema javnih aktivnosti.</p>
        )}
      </div>

      {/* Sekcija za interesovanja */}
      <div className="profil-interesovanja">
        <h3>Interesovanja</h3>
        {korisnik.interesovanja && korisnik.interesovanja.length > 0 ? (
          <div className="tag-container">
            {korisnik.interesovanja.map((tag, index) => (
              <span key={index} className="tag">{tag}</span>
            ))}
          </div>
        ) : (
          <p>Korisnik još nije dodao interesovanja.</p>
        )}
      </div>
    </div>
  );
};

export default JavniProfil;
