import React from 'react';
import './UslugaKartica.css';


const UslugaKartica = ({ usluga }) => (
  <div className="usluga-kartica">
    <h2>{usluga.naziv}</h2>
    <p className="datum">{new Date(usluga.datum).toLocaleDateString()}</p>
    <p className="lokacija">{usluga.lokacija}</p>
    <p>{usluga.opis}</p>
  </div>
);

export default UslugaKartica;
