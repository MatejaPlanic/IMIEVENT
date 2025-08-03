import React from 'react';
import './UslugaKartica.css';
import { useNavigate } from 'react-router-dom';


const UslugaKartica = ({ usluga, izgled="",DodajResurs=false}) => {
  const navigate = useNavigate();
  const prvaSesija = usluga.sesija;
  const datum = prvaSesija
                    ? new Date(prvaSesija.datum).toLocaleDateString()
                    : "";
  const skraceniTekst = usluga.opis.length > 30 ? usluga.opis.slice(0, 30) + "..." : usluga.opis;
                    return(
  <div className={izgled ? izgled : "usluga-karticaa"} onClick={DodajResurs ? null : ()=>navigate(`/usluga/${usluga.id}`) }>
    <h2>{usluga.naziv}</h2>
    <p className="datum">{datum}</p>
    <p className="lokacija">{usluga.lokacija}</p>
    <p>{skraceniTekst}</p>
  </div>);
};

export default UslugaKartica;
