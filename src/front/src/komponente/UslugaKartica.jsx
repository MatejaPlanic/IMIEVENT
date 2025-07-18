import React from 'react';
import './UslugaKartica.css';


const UslugaKartica = ({ usluga }) => {
  const prvaSesija = usluga.nizSesija[0];
            const datum = prvaSesija
                    ? new Date(prvaSesija.datum).toLocaleDateString()
                    : "";
                    console.log(datum)
                    return(
  <div className="usluga-kartica">
    <h2>{usluga.naziv}</h2>
    <p className="datum">{datum}</p>
    <p className="lokacija">{usluga.lokacija}</p>
    <p>{usluga.opis}</p>
  </div>);
};

export default UslugaKartica;
